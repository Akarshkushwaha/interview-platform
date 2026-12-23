"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { InterviewRow } from "@/components/interviews/InterviewRow";
import { WeekRuler } from "@/components/interviews/WeekRuler";
import { useAccount } from "@/components/providers/AccountProvider";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNow } from "@/hooks/useNow";
import { dayLabel, errorMessage, type Interview, isJoinable, parseRoomLink, phaseOf, relative } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

function byDay(interviews: Interview[]) {
  const days = new Map<string, Interview[]>();
  for (const interview of interviews) {
    const label = dayLabel(interview.startTime);
    days.set(label, [...(days.get(label) ?? []), interview]);
  }
  return [...days];
}

export default function HomePage() {
  const { role, name } = useAccount();
  const interviews = useQuery(api.interviews.listMine);
  const assignments = useQuery(api.assignments.listMine);
  const startInstant = useMutation(api.interviews.startInstant);
  const now = useNow();
  const router = useRouter();
  const [starting, setStarting] = useState(false);
  const [link, setLink] = useState("");
  const [linkProblem, setLinkProblem] = useState(false);

  if (!interviews || !assignments) return <Loading label="Laying out your week" />;

  const open = interviews.filter((i) => i.status === "upcoming");
  const past = interviews.filter((i) => i.status !== "upcoming").reverse();
  const next = open.find((i) => phaseOf(i, now) === "live") ?? open.find((i) => i.startTime > now) ?? open.at(-1);
  const due = assignments.filter((a) => !a.isOwner && a.status === "assigned");
  const toReview = assignments.filter((a) => a.isOwner && a.status === "submitted" && !a.interviewCallId);

  const start = async () => {
    setStarting(true);
    try {
      router.push(`/meeting/${await startInstant({})}`);
    } catch (error) {
      toast.error(errorMessage(error));
      setStarting(false);
    }
  };

  const join = (event: React.FormEvent) => {
    event.preventDefault();
    const path = parseRoomLink(link);
    if (path) router.push(path);
    else setLinkProblem(true);
  };

  return (
    <>
      <section className="grid gap-8 pb-10 pt-10 sm:pt-14 lg:grid-cols-[1fr_20rem] lg:items-end">
        <div>
          {next ? (
            <>
              <p className="text-lg text-muted-foreground">
                {isJoinable(phaseOf(next, now)) ? "Your room is open" : `Next up, ${relative(next.startTime, now)}`}
              </p>
              <h1 className="display mt-2 text-4xl sm:text-6xl">{next.title}</h1>
            </>
          ) : (
            <>
              <h1 className="display text-4xl sm:text-6xl">Nothing booked, {name.split(" ")[0]}</h1>
              <p className="mt-3 text-lg text-muted-foreground">
                {role === "interviewer"
                  ? "Schedule an interview, or open a room right now."
                  : "Interviews appear here as soon as someone invites you."}
              </p>
            </>
          )}
          <div className="mt-7 flex flex-wrap gap-3">
            {next && (
              <Button asChild size="lg">
                <Link href={`/meeting/${next.streamCallId}`}>
                  {isJoinable(phaseOf(next, now)) ? "Join the room" : "Open the lobby"}
                </Link>
              </Button>
            )}
            {role === "interviewer" && (
              <>
                <Button size="lg" variant={next ? "outline" : "default"} onClick={start} disabled={starting}>
                  {starting ? "Opening" : "Start a room now"}
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/schedule">Schedule</Link>
                </Button>
              </>
            )}
          </div>
        </div>

        <form onSubmit={join} className="space-y-1.5">
          <label htmlFor="room-link" className="block text-sm font-semibold">
            Have a link?
          </label>
          <div className="flex gap-2">
            <Input
              id="room-link"
              value={link}
              placeholder="Paste a room or invite link"
              aria-invalid={linkProblem}
              aria-describedby={linkProblem ? "link-problem" : undefined}
              onChange={(e) => {
                setLink(e.target.value);
                setLinkProblem(false);
              }}
            />
            <Button type="submit" variant="outline" disabled={!link.trim()}>
              Join
            </Button>
          </div>
          {linkProblem && (
            <p id="link-problem" role="alert" className="text-sm text-vermilion">
              That does not look like a CodeSync link.
            </p>
          )}
        </form>
      </section>

      <WeekRuler interviews={interviews} now={now} />

      {(due.length > 0 || toReview.length > 0) && (
        <section className="mt-10 border-l-4 border-marigold bg-card p-5">
          <h2 className="text-lg font-semibold">
            {due.length > 0 ? "Take-home work to finish" : "Submitted work to review"}
          </h2>
          <ul className="mt-2">
            {[...due, ...toReview].map((a) => (
              <li key={a._id}>
                <Link
                  href={`/assignments/${a._id}`}
                  className="flex flex-wrap justify-between gap-x-6 py-1.5 underline-offset-4 hover:underline"
                >
                  <span>{a.title}</span>
                  <span className="text-muted-foreground">
                    {a.isOwner ? `from ${a.candidateName}` : `due ${relative(a.dueAt, now)}`}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-12">
        <h2 className="display text-2xl">Coming up</h2>
        {open.length === 0 ? (
          <div className="mt-5">
            <Empty title="No interviews ahead" />
          </div>
        ) : (
          byDay(open).map(([day, items]) => (
            <div key={day} className="mt-6">
              <h3 className="border-b border-line pb-2 text-sm font-semibold text-muted-foreground">{day}</h3>
              <ul>
                {items.map((i) => (
                  <InterviewRow key={i._id} interview={i} now={now} />
                ))}
              </ul>
            </div>
          ))
        )}
      </section>

      {past.length > 0 && (
        <section className="mt-14">
          <h2 className="display text-2xl">Earlier</h2>
          {byDay(past.slice(0, 10)).map(([day, items]) => (
            <div key={day} className="mt-6">
              <h3 className="border-b border-line pb-2 text-sm font-semibold text-muted-foreground">{day}</h3>
              <ul>
                {items.map((i) => (
                  <InterviewRow key={i._id} interview={i} now={now} />
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
