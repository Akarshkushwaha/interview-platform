"use client";

import { useQuery } from "convex/react";
import { format } from "date-fns";
import Link from "next/link";
import { useAccount } from "@/components/providers/AccountProvider";
import { Empty, Loading, PageHeader } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/useNow";
import { type Assignment, cn, relative } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

function status(a: Assignment, now: number) {
  if (a.status === "cancelled") return { label: "Withdrawn", tone: "text-muted-foreground line-through" };
  if (a.status === "submitted") {
    return a.interviewCallId
      ? { label: "Interview booked", tone: "text-moss" }
      : { label: a.late ? "Submitted late" : "Submitted", tone: "text-moss" };
  }
  if (a.dueAt < now) return { label: `Overdue, was due ${relative(a.dueAt, now)}`, tone: "text-vermilion" };
  return { label: `Due ${relative(a.dueAt, now)}`, tone: "text-marigold" };
}

export function AssignmentList() {
  const { role } = useAccount();
  const assignments = useQuery(api.assignments.listMine);
  const now = useNow();
  const interviewer = role === "interviewer";
  if (!assignments) return <Loading />;

  const create = (
    <Button asChild size="lg">
      <Link href="/assignments/new">Set an assignment</Link>
    </Button>
  );

  return (
    <>
      <PageHeader title="Assignments" action={interviewer && assignments.length > 0 && create}>
        {interviewer
          ? "Give someone a task to do in their own time, then interview them on what they built."
          : "Take-home tasks you have been given. Your work stays private until you submit it."}
      </PageHeader>
      {assignments.length === 0 ? (
        <Empty title={interviewer ? "No assignments yet" : "Nothing to work on"} action={interviewer && create}>
          {interviewer
            ? "Start from a template or write your own."
            : "When an interviewer gives you a task, it shows up here."}
        </Empty>
      ) : (
        <ul className="border-t border-line">
          {assignments.map((a) => {
            const { label, tone } = status(a, now);
            return (
              <li key={a._id} className="border-b border-border">
                <Link
                  href={`/assignments/${a._id}`}
                  className="grid gap-x-6 gap-y-1 py-5 transition-colors hover:bg-card sm:grid-cols-[1fr_auto] sm:items-center sm:px-3"
                >
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-semibold">{a.title}</h2>
                    <p className="text-muted-foreground">
                      {a.isOwner ? `For ${a.candidateName}` : `From ${a.ownerName}`}, due {format(a.dueAt, "d MMM, h:mm a")}
                    </p>
                  </div>
                  <p className={cn("font-semibold", tone)}>{label}</p>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
