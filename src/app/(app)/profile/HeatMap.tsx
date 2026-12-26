"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { CODING_QUESTIONS } from "@/constants";
import { shiftDay, weeksBetween } from "@/lib/streak";
import { cn } from "@/lib/utils";

const SHADES = ["bg-secondary", "bg-primary/35", "bg-primary/60", "bg-primary/80", "bg-primary"];
const shade = (count: number) => SHADES[count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 5 ? 3 : 4];

const at = (day: string) => new Date(`${day}T12:00:00`);
const month = (day: string) => at(day).toLocaleDateString(undefined, { month: "short" });
const fullDay = (day: string) =>
  at(day).toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long", year: "numeric" });

const STEPS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };

/** A square per day, darker for more questions. Picking a day lists what was solved. */
export function HeatMap({ today, solves }: { today: string; solves: Map<string, string[]> }) {
  const [year, setYear] = useState<string | null>(null);
  const [picked, setPicked] = useState(today);
  const scroller = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);

  const first = year ? `${year}-01-01` : shiftDay(today, -364);
  const last = year ? `${year}-12-31` : today;
  const years = [...new Set([...solves.keys(), today].map((day) => day.slice(0, 4)))].sort().reverse();
  const weeks = weeksBetween(first, last);
  const active = [...solves.keys()].filter((day) => day >= first && day <= last);
  // An active day from before questions were kept still counts as one.
  const countOf = (day: string) => (solves.has(day) ? Math.max(1, solves.get(day)!.length) : 0);
  const total = active.reduce((sum, day) => sum + countOf(day), 0);

  // On a phone the year is wider than the screen. Start where the person is now.
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = year ? 0 : scroller.current.scrollWidth;
  }, [year]);

  const show = (value: string | null) => {
    setYear(value);
    const days = [...solves.keys()].filter((day) => value && day.startsWith(value)).sort();
    setPicked(value && !today.startsWith(value) ? (days.at(-1) ?? `${value}-12-31`) : today);
  };

  // One stop for the Tab key, then arrows, instead of 365 stops.
  const onKeyDown = (event: React.KeyboardEvent) => {
    const step = STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const day = shiftDay(picked, step);
    if (day < first || day > last || day > today) return;
    setPicked(day);
    grid.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  };

  const ids = solves.get(picked);
  const questions = CODING_QUESTIONS.filter((q) => ids?.includes(q.id));

  return (
    <section className="mt-12" aria-labelledby="heat-map">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h2 id="heat-map" className="text-xl font-semibold" data-testid="heat-total">
          {total} solved on {active.length} {active.length === 1 ? "day" : "days"}{" "}
          {year ? `in ${year}` : "in the last year"}
        </h2>
        <div role="group" aria-label="Year" className="flex flex-wrap gap-2">
          {[null, ...years].map((value) => (
            <Button
              key={value ?? "last"}
              size="sm"
              variant={year === value ? "default" : "outline"}
              aria-pressed={year === value}
              onClick={() => show(value)}
            >
              {value ?? "Last 12 months"}
            </Button>
          ))}
        </div>
      </div>

      <div ref={scroller} className="mt-5 overflow-x-auto border-y border-line py-5">
        <div className="flex min-w-[52rem] gap-2">
          <div aria-hidden className="measure grid w-8 shrink-0 grid-rows-7 gap-[3px] pt-5 text-muted-foreground">
            {["", "Mon", "", "Wed", "", "Fri", ""].map((name, i) => (
              <span key={i} className="flex items-center leading-none">
                {name}
              </span>
            ))}
          </div>
          <div ref={grid} role="group" aria-label="Days" onKeyDown={onKeyDown} className="flex flex-1 gap-[3px] pr-1">
            {weeks.map((week, w) => {
              const start = week.find((day) => day?.endsWith("-01")) ?? (w === 0 ? week.find(Boolean) : null);
              // The first, cut-off month gives way when the next one begins right after it.
              const crowded = w === 0 && weeks.slice(1, 3).some((next) => next.some((day) => day?.endsWith("-01")));
              return (
                <div key={w} className="min-w-0 flex-1">
                  <p aria-hidden className="measure h-5 w-0 whitespace-nowrap leading-none text-muted-foreground">
                    {start && !crowded && month(start)}
                  </p>
                  <div className="grid grid-rows-7 gap-[3px]">
                    {week.map((day, d) =>
                      day && day <= today ? (
                        <button
                          key={day}
                          type="button"
                          data-day={day}
                          data-count={countOf(day)}
                          tabIndex={day === picked ? 0 : -1}
                          aria-pressed={day === picked}
                          aria-label={`${fullDay(day)}, ${countOf(day)} solved`}
                          title={`${fullDay(day)}: ${countOf(day)} solved`}
                          onClick={() => setPicked(day)}
                          className={cn(
                            "aspect-square w-full hover:ring-1 hover:ring-foreground",
                            shade(countOf(day)),
                            day === picked && "ring-2 ring-foreground"
                          )}
                        />
                      ) : (
                        <span key={d} aria-hidden className={cn("aspect-square w-full", day && "border border-border")} />
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-x-8 gap-y-4">
        <div aria-live="polite" data-testid="heat-day">
          <p className="font-semibold">{fullDay(picked)}</p>
          {questions.length > 0 ? (
            <ul className="mt-1 flex flex-wrap gap-x-5 gap-y-1">
              {questions.map((q) => (
                <li key={q.id}>
                  <Link href={`/practice/${q.id}`} className="text-vermilion underline-offset-4 hover:underline">
                    {q.title}
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted-foreground">
              {ids ? "You solved something this day. Which question was not kept back then." : "Nothing solved this day."}
            </p>
          )}
        </div>
        <p aria-hidden className="flex items-center gap-1.5 text-sm text-muted-foreground">
          Less
          {SHADES.map((s) => (
            <span key={s} className={cn("size-3", s)} />
          ))}
          More
        </p>
      </div>
    </section>
  );
}
