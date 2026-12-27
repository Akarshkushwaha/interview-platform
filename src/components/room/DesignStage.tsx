"use client";

import { Columns2Icon, FileTextIcon, PresentationIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { Component, type ComponentProps, useState } from "react";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import type { DesignPrompt } from "@/constants";
import useIsMobile from "@/hooks/useIsMobile";
import type { Scope } from "@/hooks/useSharedDoc";
import { cn } from "@/lib/utils";

const SharedEditor = dynamic(() => import("./SharedEditor"), {
  ssr: false,
  loading: () => <Loading label="Opening the notes" />,
});

const BoardCanvas = dynamic(() => import("./Board"), {
  ssr: false,
  loading: () => <Loading label="Unrolling the board" />,
});

/** If the board fails, the rest of the room carries on and the board can be opened again. */
export class Board extends Component<ComponentProps<typeof BoardCanvas>, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return <BoardCanvas {...this.props} />;
    return (
      <div className="p-6">
        <Empty title="The board could not be shown" action={<Button onClick={() => this.setState({ failed: false })}>Open it again</Button>}>
          Your code and the call are not affected.
        </Empty>
      </div>
    );
  }
}

const VIEWS = [
  { id: "text", label: "Text", icon: FileTextIcon },
  { id: "split", label: "Split", icon: Columns2Icon },
  { id: "board", label: "Board", icon: PresentationIcon },
] as const;
type View = (typeof VIEWS)[number]["id"];

/** The problem and shared notes on one side, the drawing on the other. */
export function DesignStage({
  scope,
  prompt,
  editable,
  toolbar,
  probes,
  question,
}: {
  scope: Scope;
  prompt: DesignPrompt;
  editable: boolean;
  toolbar?: React.ReactNode;
  /** Follow-up questions: shown to the interviewer, tucked away for someone alone, or left out. */
  probes: "interviewer" | "self" | "none";
  /** Where the interviewer writes a question of their own. Replaces the prompt's text. */
  question?: React.ReactNode;
}) {
  const isMobile = useIsMobile();
  const [chosen, setView] = useState<View>("split");
  const [tab, setTab] = useState<"problem" | "notes">("problem");
  // A phone has no room for both.
  const view = isMobile && chosen === "split" ? "text" : chosen;

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        {toolbar}
        <div role="group" aria-label="Layout" className="ml-auto flex border border-line">
          {VIEWS.filter((v) => !isMobile || v.id !== "split").map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => setView(id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 text-sm font-semibold",
                view === id ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon aria-hidden className="size-4" /> {label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* Laid over the board rather than replacing it, so the drawing is never reloaded. */}
        <section
          aria-label="Problem and notes"
          className={cn(
            "flex min-h-0 flex-col bg-background",
            view === "board" && "hidden",
            view === "text" && "absolute inset-0 z-10",
            view === "split" && "w-[38%] max-w-xl shrink-0 border-r border-line"
          )}
        >
          <div role="tablist" className="flex shrink-0 border-b border-line">
            {(["problem", "notes"] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={cn("px-4 py-2 text-sm font-semibold", tab === t ? "bg-secondary" : "text-muted-foreground")}
              >
                {t === "problem" ? "Problem" : "Notes"}
              </button>
            ))}
          </div>
          <div className="min-h-0 flex-1">
            {tab === "notes" ? (
              <SharedEditor
                key={prompt.id}
                scope={scope}
                name={`notes:${prompt.id}`}
                language="notepad"
                editable={editable}
                label="Notes"
                placeholder="Estimates, APIs, data model, trade-offs. It saves as you type."
              />
            ) : question ? (
              question
            ) : (
              <Problem key={prompt.id} prompt={prompt} probes={probes} />
            )}
          </div>
        </section>
        <div className="min-w-0 flex-1">
          <Board key={prompt.id} scope={scope} board={`design:${prompt.id}`} editable={editable} />
        </div>
      </div>
    </div>
  );
}

function Problem({ prompt, probes }: { prompt: DesignPrompt; probes: "interviewer" | "self" | "none" }) {
  const list = (title: string, items: string[]) =>
    items.length > 0 && (
      <div>
        <h3 className="text-sm font-semibold">{title}</h3>
        <ul className="mt-2 list-disc space-y-1.5 pl-5">
          {items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    );
  const followUps = prompt.probes.length > 0 && (
    <ul className="mt-2 space-y-1.5 text-muted-foreground">
      {prompt.probes.map((p) => (
        <li key={p}>{p}</li>
      ))}
    </ul>
  );

  return (
    <article className="h-full space-y-6 overflow-y-auto p-5">
      <header>
        <h2 className="display text-2xl">
          {prompt.difficulty ? `Design: ${prompt.title}` : prompt.title}
        </h2>
        {prompt.difficulty && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            {prompt.difficulty}, about {prompt.minutes} minutes
          </p>
        )}
      </header>
      <p>{prompt.brief}</p>
      {list("Functional requirements", prompt.features)}
      {list("Non-functional requirements", prompt.requirements)}
      {followUps && probes === "interviewer" && (
        <div className="border-l-2 border-marigold pl-3">
          <p className="text-sm font-semibold">Follow-ups, only you see these</p>
          {followUps}
        </div>
      )}
      {followUps && probes === "self" && (
        <details>
          <summary className="cursor-pointer text-sm font-semibold">Follow-up questions, for when you have a design</summary>
          {followUps}
        </details>
      )}
    </article>
  );
}
