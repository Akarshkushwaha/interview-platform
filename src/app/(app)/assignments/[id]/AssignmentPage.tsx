"use client";

import { useMutation, useQuery } from "convex/react";
import { format } from "date-fns";
import Link from "next/link";
import { useEffect } from "react";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/useNow";
import { relative } from "@/lib/utils";
import { api } from "../../../../../convex/_generated/api";
import { CandidateWork } from "./CandidateWork";
import { OwnerReview } from "./OwnerReview";

export function AssignmentPage({ id }: { id: string }) {
  const assignment = useQuery(api.assignments.get, { assignmentId: id });
  const markOpened = useMutation(api.assignments.markOpened);
  const now = useNow();
  const assignmentId = assignment?._id;

  useEffect(() => {
    if (assignmentId) markOpened({ assignmentId }).catch(() => {});
  }, [assignmentId, markOpened]);

  if (assignment === undefined) return <Loading />;
  if (assignment === null) {
    return (
      <div className="pt-14">
        <Empty
          title="This assignment is not available"
          action={
            <Button asChild variant="outline">
              <Link href="/assignments">All assignments</Link>
            </Button>
          }
        >
          It may have been withdrawn, or it was given to a different account.
        </Empty>
      </div>
    );
  }

  const { title, brief, isOwner, status, dueAt, submittedAt, late } = assignment;
  return (
    <>
      <header className="space-y-3 pb-8 pt-10 sm:pt-14">
        <h1 className="display text-3xl sm:text-5xl">{title}</h1>
        <p className="text-lg text-muted-foreground">
          {isOwner ? `For ${assignment.candidateName}` : `From ${assignment.ownerName}`}.{" "}
          {status === "submitted"
            ? `Submitted ${format(submittedAt!, "d MMM, h:mm a")}${late ? ", after the deadline" : ""}.`
            : status === "cancelled"
              ? "Withdrawn."
              : `Due ${format(dueAt, "EEE d MMM, h:mm a")}, ${relative(dueAt, now)}.`}
        </p>
      </header>
      <section className="border-y border-line py-6">
        <h2 className="font-semibold">The task</h2>
        <p className="mt-2 max-w-prose whitespace-pre-wrap break-words">{brief}</p>
      </section>
      {isOwner ? <OwnerReview assignment={assignment} /> : <CandidateWork assignment={assignment} />}
    </>
  );
}
