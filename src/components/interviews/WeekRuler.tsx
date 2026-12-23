"use client";

import { addDays, format, startOfDay } from "date-fns";
import Link from "next/link";
import { cn, type Interview, isJoinable, phaseOf, timeLabel } from "@/lib/utils";

const DAYS = 7;
const FROM = 7;
const HOURS = 14; // 7 am to 9 pm is where interviews happen
const HOUR_MS = 3_600_000;

/** Position within the ruler, 0 to 100. Times outside working hours sit on the edge of their day. */
function position(time: number, first: Date) {
  const day = Math.round((startOfDay(time).getTime() - first.getTime()) / (24 * HOUR_MS));
  const date = new Date(time);
  const hour = date.getHours() + date.getMinutes() / 60 - FROM;
  return ((day + Math.min(1, Math.max(0, hour / HOURS))) / DAYS) * 100;
}

const LANES = 3;
const LABEL_WIDTH = 16.5; // percent of the ruler, the same as max-w-[16cqw] below plus a gap

/** Gives each label the first line where it does not cover the one before it. */
function withLanes(interviews: Interview[], first: Date) {
  const ends: number[] = Array(LANES).fill(-Infinity);
  return interviews
    .map((interview) => ({ interview, at: position(interview.startTime, first) }))
    .sort((a, b) => a.at - b.at)
    .map((item) => {
      // Near the right edge a label hangs to the left of its mark.
      const flip = item.at > 100 - LABEL_WIDTH;
      const start = flip ? item.at - LABEL_WIDTH : item.at;
      const lane = ends.findIndex((end) => end <= start);
      if (lane >= 0) ends[lane] = start + LABEL_WIDTH;
      return { ...item, lane, flip };
    });
}

export function WeekRuler({ interviews, now }: { interviews: Interview[]; now: number }) {
  const first = startOfDay(now);
  const end = addDays(first, DAYS).getTime();
  const week = interviews.filter(
    (i) => i.startTime >= first.getTime() && i.startTime < end && i.status !== "cancelled"
  );

  return (
    <div className="no-scrollbar overflow-x-auto border-y border-line">
      <div className="relative min-w-[800px] [container-type:inline-size]">
        <ol className="grid grid-cols-7">
          {Array.from({ length: DAYS }, (_, i) => {
            const day = addDays(first, i);
            return (
              <li key={i} className={cn("border-l border-line first:border-l-0", i === 0 && "bg-card")}>
                <p className="whitespace-nowrap px-3 pt-3 text-sm">
                  <span className="font-semibold">{i === 0 ? "Today" : format(day, "EEE")}</span>{" "}
                  <span className="text-muted-foreground">{format(day, "d MMM")}</span>
                </p>
                <div className="h-20" />
                <div className="draw-in ticks h-4" style={{ "--gap": `calc(100% / ${HOURS})` } as React.CSSProperties} />
              </li>
            );
          })}
        </ol>

        {withLanes(week, first).map(({ interview, at, lane, flip }) => {
          const phase = phaseOf(interview, now);
          return (
            <Link
              key={interview._id}
              href={
                interview.status === "upcoming" ? `/meeting/${interview.streamCallId}` : `/review/${interview.streamCallId}`
              }
              title={`${interview.title}, ${timeLabel(interview.startTime)}`}
              className="group absolute bottom-0 top-10 w-px hover:z-20 focus-visible:z-20"
              style={{ left: `${at}%` }}
            >
              <span
                className={cn("absolute bottom-0 left-0 w-0.5", isJoinable(phase) ? "bg-primary" : "bg-foreground")}
                style={{ top: Math.max(0, lane) * 25 }}
              />
              <span
                className={cn(
                  // Above the marks, so a later one never cuts through an earlier label.
                  "absolute z-10 max-w-[16cqw] truncate px-1.5 py-0.5 text-xs font-semibold group-hover:max-w-none",
                  flip ? "right-0" : "left-0",
                  // A very full stretch shows marks only; the label appears when you point at one.
                  lane < 0 && "hidden group-hover:block group-focus-visible:block",
                  isJoinable(phase) ? "bg-primary text-primary-foreground" : "bg-foreground text-background"
                )}
                style={{ top: Math.max(0, lane) * 25 }}
              >
                {timeLabel(interview.startTime)} {interview.title}
              </span>
            </Link>
          );
        })}

        <span
          aria-hidden
          className="absolute bottom-0 size-0 -translate-x-1/2 border-x-[6px] border-b-[9px] border-x-transparent border-b-primary"
          style={{ left: `${position(now, first)}%` }}
        />
      </div>
    </div>
  );
}
