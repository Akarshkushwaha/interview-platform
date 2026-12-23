"use client";

import { useQuery } from "convex/react";
import { format } from "date-fns";
import { ExternalLinkIcon } from "lucide-react";
import { Loading } from "@/components/shell/States";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

/** Shown as the plain address, so nobody is surprised by where a link leads. */
export function WorkLinks({ repoUrl, demoUrl }: { repoUrl?: string; demoUrl?: string }) {
  if (!repoUrl && !demoUrl) return null;
  return (
    <ul className="space-y-1.5">
      {[
        ["Repository", repoUrl],
        ["Demo", demoUrl],
      ].map(
        ([label, url]) =>
          url?.startsWith("https://") && (
            <li key={label} className="min-w-0">
              <span className="text-sm text-muted-foreground">{label}</span>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="flex items-center gap-1.5 font-semibold underline underline-offset-4 hover:text-vermilion"
              >
                <span className="truncate">{url.replace("https://", "")}</span>
                <ExternalLinkIcon className="size-4 shrink-0" />
              </a>
            </li>
          )
      )}
    </ul>
  );
}

export function AssignmentBrief({ interviewId }: { interviewId: Id<"interviews"> }) {
  const assignment = useQuery(api.assignments.forInterview, { interviewId });
  if (assignment === undefined) return <Loading />;
  if (assignment === null) return null;
  return (
    <article className="space-y-6">
      <header>
        <h2 className="display text-2xl">{assignment.title}</h2>
        {assignment.submittedAt && (
          <p className="mt-1.5 text-sm text-muted-foreground">
            Submitted {format(assignment.submittedAt, "d MMM, h:mm a")}
            {assignment.late && ", after the deadline"}
          </p>
        )}
      </header>
      <p className="border-l-2 border-marigold pl-3 text-sm">
        This is a working copy. Changes here do not touch the original submission.
      </p>
      <WorkLinks repoUrl={assignment.repoUrl} demoUrl={assignment.demoUrl} />
      {assignment.summary && (
        <section>
          <h3 className="text-sm font-semibold">Candidate’s summary</h3>
          <p className="mt-1 whitespace-pre-wrap break-words">{assignment.summary}</p>
        </section>
      )}
      <section>
        <h3 className="text-sm font-semibold">The task</h3>
        <p className="mt-1 whitespace-pre-wrap break-words">{assignment.brief}</p>
      </section>
    </article>
  );
}
