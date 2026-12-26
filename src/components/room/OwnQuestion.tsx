"use client";

import dynamic from "next/dynamic";
import { Loading } from "@/components/shell/States";
import type { Id } from "../../../convex/_generated/dataModel";

const SharedEditor = dynamic(() => import("./SharedEditor"), { ssr: false, loading: () => <Loading label="Opening the question" /> });

/** A question the interviewer writes during the interview. The candidate reads it as it is typed. */
export function OwnQuestion({
  interviewId,
  id,
  host,
  bare,
}: {
  interviewId: Id<"interviews">;
  id: string;
  host: boolean;
  /** Without a heading, for a place that has one. */
  bare?: boolean;
}) {
  return (
    <section aria-label="Question" className="flex h-full flex-col">
      {!bare && (
        <h2 className="border-b border-line px-3 py-2 text-sm font-semibold">
          {host ? "Your question" : "The question"}
          {host && <span className="ml-2 font-normal text-muted-foreground">The candidate sees this as you type</span>}
        </h2>
      )}
      <div className="min-h-0 flex-1">
        <SharedEditor
          key={id}
          scope={{ interviewId }}
          name={`question:${id}`}
          language="notepad"
          editable={host}
          label="Question"
          placeholder={host ? "Write or paste your question here." : "Your interviewer is writing the question."}
        />
      </div>
    </section>
  );
}
