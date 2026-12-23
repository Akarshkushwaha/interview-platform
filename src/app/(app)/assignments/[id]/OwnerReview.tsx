"use client";

import { useMutation, useQuery } from "convex/react";
import { format } from "date-fns";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { WorkLinks } from "@/components/assignments/AssignmentBrief";
import { RatingScale } from "@/components/interviews/Feedback";
import { WorkViewer } from "@/components/room/WorkViewer";
import { Confirm } from "@/components/shell/Confirm";
import { Field, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { copyText } from "@/lib/browser";
import { type Assignment, errorMessage } from "@/lib/utils";
import { api } from "../../../../../convex/_generated/api";

const LOCAL = "yyyy-MM-dd'T'HH:mm";

export function OwnerReview({ assignment }: { assignment: Assignment }) {
  if (assignment.status === "cancelled") return null;
  if (assignment.status === "assigned") return <Waiting assignment={assignment} />;
  return (
    <>
      <section className="mt-10 space-y-6">
        <WorkLinks repoUrl={assignment.repoUrl} demoUrl={assignment.demoUrl} />
        {assignment.summary && (
          <div>
            <h2 className="font-semibold">Their summary</h2>
            <p className="mt-1 max-w-prose whitespace-pre-wrap break-words">{assignment.summary}</p>
          </div>
        )}
        <WorkViewer scope={{ assignmentId: assignment._id }} emptyText="Nothing was written in the editor or on the board" />
      </section>
      <section className="mt-12 grid gap-10 lg:grid-cols-[1.4fr_1fr]">
        <ReviewForm assignment={assignment} />
        <div className="h-fit border-l-4 border-marigold bg-card p-6">
          <h2 className="display text-2xl">{assignment.interviewCallId ? "Interview booked" : "Talk it through"}</h2>
          <p className="mt-2 text-muted-foreground">
            The room opens with a copy of this submission, so they can explain it and change it live.
          </p>
          <Button asChild size="lg" className="mt-5">
            {assignment.interviewCallId ? (
              <Link href={`/meeting/${assignment.interviewCallId}`}>Open the interview</Link>
            ) : (
              <Link href={`/schedule?assignment=${assignment._id}`}>Schedule interview on this</Link>
            )}
          </Button>
        </div>
      </section>
    </>
  );
}

function Waiting({ assignment }: { assignment: Assignment }) {
  const cancel = useMutation(api.assignments.cancel);
  const extend = useMutation(api.assignments.extend);
  const [due, setDue] = useState(() => format(assignment.dueAt, LOCAL));
  const [confirming, setConfirming] = useState(false);

  const act = (promise: Promise<unknown>, done: string) =>
    promise.then(() => toast.success(done)).catch((e) => toast.error(errorMessage(e)));

  return (
    <section className="mt-10 max-w-xl space-y-8">
      <div>
        <h2 className="text-lg font-semibold">Waiting for {assignment.candidateName}</h2>
        <p className="text-muted-foreground">Their work appears here once they submit it.</p>
        {assignment.inviteToken && (
          <>
            <p className="mt-4">They do not have an account yet. Send them this link to get started.</p>
            <Button
              className="mt-3"
              onClick={() => copyText(`${window.location.origin}/invite/${assignment.inviteToken}`, "Invite link copied")}
            >
              Copy invite link
            </Button>
          </>
        )}
      </div>
      <form
        className="flex items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          act(extend({ assignmentId: assignment._id, dueAt: new Date(due).getTime() }), "Deadline changed");
        }}
      >
        <Field label="Change the deadline" htmlFor="due">
          <Input id="due" type="datetime-local" required value={due} onChange={(e) => setDue(e.target.value)} />
        </Field>
        <Button type="submit" variant="outline" disabled={due === format(assignment.dueAt, LOCAL)}>
          Save
        </Button>
      </form>
      <Button variant="destructive" onClick={() => setConfirming(true)}>
        Withdraw assignment
      </Button>
      <Confirm
        open={confirming}
        onOpenChange={setConfirming}
        title="Withdraw this assignment?"
        body="The candidate loses access to it, including anything they have started. This cannot be undone."
        action="Withdraw assignment"
        dismiss="Keep it"
        onConfirm={() => act(cancel({ assignmentId: assignment._id }), "Assignment withdrawn")}
      />
    </section>
  );
}

function ReviewForm({ assignment }: { assignment: Assignment }) {
  const review = useQuery(api.assignments.getReview, { assignmentId: assignment._id });
  if (review === undefined) return <Loading />;
  return <ReviewFields assignment={assignment} score={review?.score ?? 0} notes={review?.notes ?? ""} />;
}

function ReviewFields({ assignment, score: s, notes: n }: { assignment: Assignment; score: number; notes: string }) {
  const save = useMutation(api.assignments.saveReview);
  const [score, setScore] = useState(s);
  const [notes, setNotes] = useState(n);

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (!score) return toast.error("Choose a score first");
        save({ assignmentId: assignment._id, score, notes })
          .then(() => toast.success("Review saved"))
          .catch((error) => toast.error(errorMessage(error)));
      }}
    >
      <h2 className="display text-2xl">Your review</h2>
      <RatingScale value={score} onChange={setScore} />
      <Field label="Notes" htmlFor="notes" hint="Only you can read this. The candidate never sees it.">
        <Textarea id="notes" rows={6} maxLength={10_000} value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      <Button type="submit">Save review</Button>
    </form>
  );
}
