"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Feedback } from "@/components/interviews/Feedback";
import { PhaseMark } from "@/components/interviews/PhaseMark";
import { RecordingList } from "@/components/interviews/RecordingList";
import { PrivateNotes } from "@/components/room/HostPanel";
import { WorkViewer } from "@/components/room/WorkViewer";
import { Person } from "@/components/shell/Person";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { useNow } from "@/hooks/useNow";
import { dayLabel, errorMessage, phaseOf, timeLabel } from "@/lib/utils";
import { api } from "../../../../../convex/_generated/api";

export function Review({ streamCallId }: { streamCallId: string }) {
  const interview = useQuery(api.interviews.getByCallId, { streamCallId });
  const setStatus = useMutation(api.interviews.setStatus);
  const now = useNow();

  if (interview === undefined) return <Loading />;
  if (interview === null || interview.status === "cancelled") {
    return (
      <div className="pt-14">
        <Empty
          title={interview ? "This interview was cancelled" : "You are not on this interview"}
          action={
            <Button asChild variant="outline">
              <Link href="/home">Back to home</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const host = interview.seat === "interviewer";
  const people = host ? [interview.candidate].filter((p) => !!p) : interview.interviewers;
  const decide = (status: "succeeded" | "failed") =>
    setStatus({ interviewId: interview._id, status })
      .then(() => toast.success(status === "succeeded" ? "Marked as passed" : "Marked as not passed"))
      .catch((e) => toast.error(errorMessage(e)));

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-6 pb-8 pt-10 sm:pt-14">
        <div className="space-y-3">
          <PhaseMark phase={phaseOf(interview, now)} />
          <h1 className="display text-3xl sm:text-5xl">{interview.title}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground">
            <span>
              {dayLabel(interview.startTime)} at {timeLabel(interview.startTime)}
            </span>
            {people.map((p, i) => (
              <Person key={p.id ?? i} name={p.name} image={p.image} />
            ))}
          </div>
        </div>
        {interview.status === "upcoming" ? (
          <Button asChild size="lg">
            <Link href={`/meeting/${streamCallId}`}>Go to the room</Link>
          </Button>
        ) : (
          host && (
            <div className="flex gap-2">
              {interview.status !== "succeeded" && <Button onClick={() => decide("succeeded")}>Pass</Button>}
              {interview.status !== "failed" && (
                <Button variant="outline" onClick={() => decide("failed")}>
                  Do not pass
                </Button>
              )}
            </div>
          )
        )}
      </header>

      <section>
        <h2 className="display mb-4 text-2xl">Code and boards</h2>
        <WorkViewer scope={{ interviewId: interview._id }} emptyText="Nothing was written or drawn" />
      </section>

      {host && (
        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          <section>
            <h2 className="display mb-4 text-2xl">Feedback</h2>
            <Feedback interviewId={interview._id} />
          </section>
          <section>
            <h2 className="display mb-4 text-2xl">My notes</h2>
            <PrivateNotes interviewId={interview._id} />
          </section>
        </div>
      )}

      <section className="mt-14">
        <h2 className="display mb-4 text-2xl">Recording</h2>
        <RecordingList streamCallId={streamCallId} />
      </section>
    </>
  );
}
