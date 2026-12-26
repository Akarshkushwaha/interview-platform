"use client";

import dynamic from "next/dynamic";
import { Component, type ComponentProps } from "react";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import type { DesignPrompt } from "@/constants";
import type { Scope } from "@/hooks/useSharedDoc";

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

export function DesignStage({
  scope,
  prompt,
  editable,
  toolbar,
  showProbes,
  question,
}: {
  scope: Scope;
  prompt: DesignPrompt;
  editable: boolean;
  toolbar?: React.ReactNode;
  showProbes: boolean;
  /** Where the interviewer writes a question of their own. Replaces the prompt's text. */
  question?: React.ReactNode;
}) {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-line px-3 py-2">
        {toolbar}
        {/* Keyed so the brief opens again when the prompt changes. */}
        {question ? (
          <details key={prompt.id} className="mt-1" open>
            <summary className="cursor-pointer py-1 font-semibold">Question</summary>
            <div className="mb-1 h-32 border border-line">{question}</div>
          </details>
        ) : (
          <details key={prompt.id} className="group mt-1" open>
            <summary className="cursor-pointer py-1 font-semibold">{prompt.title}</summary>
            <div className="grid gap-x-10 gap-y-2 pb-2 text-sm lg:grid-cols-[1.2fr_1fr_1fr]">
              <p>{prompt.brief}</p>
              {prompt.requirements.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-4">
                  {prompt.requirements.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              )}
              {showProbes && prompt.probes.length > 0 && (
                <div className="border-l-2 border-marigold pl-3">
                  <p className="font-semibold">Follow-ups, only you see these</p>
                  <ul className="space-y-0.5 text-muted-foreground">
                    {prompt.probes.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </details>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <Board key={prompt.id} scope={scope} board={`design:${prompt.id}`} editable={editable} />
      </div>
    </div>
  );
}
