"use client";

import { useQuery } from "convex/react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { Empty, Loading } from "@/components/shell/States";
import { CODING_QUESTIONS, DESIGN_PROMPTS, LANGUAGES, OWN_QUESTIONS, type LanguageId } from "@/constants";
import type { Scope } from "@/hooks/useSharedDoc";
import { cn } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import { Board } from "./DesignStage";
import { parseResult } from "@/lib/runner/parse";
import { RunPanel } from "./RunPanel";

const SharedEditor = dynamic(() => import("./SharedEditor"), { ssr: false, loading: () => <Loading /> });

const languageName = (id: string) => LANGUAGES.find((l) => l.id === id)?.name ?? id;

function describe(kind: "doc" | "board", name: string) {
  if (kind === "board") {
    return name === "assignment"
      ? "Assignment board"
      : `Board: ${DESIGN_PROMPTS.find((p) => `design:${p.id}` === name)?.title ?? "Design"}`;
  }
  const parts = name.split(":");
  const own = OWN_QUESTIONS.find((q) => q.id === parts[1]);
  if (parts[0] === "notes") return `Notes: ${DESIGN_PROMPTS.find((p) => p.id === parts[1])?.title ?? "Design"}`;
  if (parts[0] === "question") return `Question: ${own?.title ?? "Design board"}`;
  if (parts[0] === "assignment") return `Assignment, ${languageName(parts[1])}`;
  return `${(own ?? CODING_QUESTIONS.find((q) => q.id === parts[1]))?.title ?? "Code"}, ${languageName(parts[2])}`;
}

/** Read-only view of everything written or drawn. */
export function WorkViewer({ scope, emptyText }: { scope: Scope; emptyText: string }) {
  const contents = useQuery(api.workspace.contents, { scope });
  const [picked, setPicked] = useState<string | null>(null);

  if (!contents) return <Loading />;
  const items = [
    ...contents.docs.map((name) => ({ kind: "doc" as const, name })),
    ...contents.boards.map((name) => ({ kind: "board" as const, name })),
  ];
  if (items.length === 0) return <Empty title={emptyText} />;

  const current = items.find((i) => `${i.kind}/${i.name}` === picked) ?? items[0];
  return (
    <div className="border border-line">
      <div role="tablist" className="no-scrollbar flex overflow-x-auto border-b border-line">
        {items.map((item) => (
          <button
            key={`${item.kind}/${item.name}`}
            role="tab"
            aria-selected={item === current}
            onClick={() => setPicked(`${item.kind}/${item.name}`)}
            className={cn(
              "whitespace-nowrap px-4 py-2.5 text-sm font-semibold",
              item === current ? "bg-secondary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {describe(item.kind, item.name)}
          </button>
        ))}
      </div>
      <div className="h-[32rem]">
        {current.kind === "doc" ? (
          <SharedEditor
            key={current.name}
            scope={scope}
            name={current.name}
            language={/^(question|notes):/.test(current.name) ? "notepad" : (current.name.split(":").at(-1) as LanguageId)}
            editable={false}
          />
        ) : (
          <Board key={current.name} scope={scope} board={current.name} editable={false} />
        )}
      </div>
      {current.kind === "doc" && "interviewId" in scope && <LastRun interviewId={scope.interviewId} doc={current.name} />}
    </div>
  );
}

function LastRun({ interviewId, doc }: { interviewId: Extract<Scope, { interviewId: unknown }>["interviewId"]; doc: string }) {
  const run = useQuery(api.rooms.lastRun, { interviewId, doc });
  const result = parseResult(run?.result);
  if (!run || !result) return null;
  return (
    <details className="border-t border-line">
      <summary className="cursor-pointer px-4 py-3 font-semibold">Last run</summary>
      <RunPanel result={result} by={run.by} />
    </details>
  );
}
