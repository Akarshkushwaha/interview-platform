"use client";

import { useQuery } from "convex/react";
import { CheckIcon, ChevronDownIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { PracticeKinds } from "./PracticeKinds";
import { Empty, Loading, PageHeader } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CODING_QUESTIONS, type CodeQuestion, TOPICS } from "@/constants";
import { localDay, shiftDay, streakOf } from "@/lib/streak";
import { cn } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

const LEVELS = ["Easy", "Medium", "Hard"] as const;
const DAYS_SHOWN = 30;

const shortDay = (day: string) =>
  new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short" });

export function PracticeList() {
  const progress = useQuery(api.practice.mine);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<string | null>(null);
  const [hideSolved, setHideSolved] = useState(false);
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  if (!progress) return <Loading label="Counting your ticks" />;

  const solved = new Set(progress.questions.filter((q) => q.solved).map((q) => q.id));
  const tried = new Set(progress.questions.map((q) => q.id));
  const left = CODING_QUESTIONS.filter((q) => !solved.has(q.id));
  const unfinished = progress.questions.filter((q) => !q.solved).sort((a, b) => b.ranAt - a.ranAt)[0];
  const next = left.find((q) => q.id === unfinished?.id) ?? left.find((q) => q.difficulty === "Easy") ?? left[0];

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || level !== null;
  const found = CODING_QUESTIONS.filter(
    (q) =>
      (!level || q.difficulty === level) &&
      (!hideSolved || !solved.has(q.id)) &&
      words.every((word) => `${q.title} ${q.aka ?? ""} ${q.topic}`.toLowerCase().includes(word))
  );

  return (
    <>
      <PageHeader
        title="Practice"
        action={
          next && (
            <Button asChild size="lg" className="h-auto min-h-11 max-w-full whitespace-normal py-2.5">
              <Link href={`/practice/${next.id}`}>
                {tried.has(next.id) ? "Carry on with" : "Start with"} {next.title}
              </Link>
            </Button>
          )
        }
      >
        Pick a question and solve it on your own. Your code and progress are only visible to you.
      </PageHeader>

      <PracticeKinds />

      <Streak days={progress.days} solved={solved.size} />

      <section className="mt-12" aria-label="Questions">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or topic"
            aria-label="Search by name or topic"
            className="w-full sm:mr-2 sm:w-72"
          />
          <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
            {[null, ...LEVELS].map((l) => (
              <Button
                key={l ?? "All"}
                size="sm"
                variant={level === l ? "default" : "outline"}
                aria-pressed={level === l}
                onClick={() => setLevel(l)}
              >
                {l ?? "All"}
              </Button>
            ))}
          </div>
          <Button
            size="sm"
            variant={hideSolved ? "default" : "outline"}
            aria-pressed={hideSolved}
            onClick={() => setHideSolved(!hideSolved)}
          >
            Hide solved
          </Button>
          <p role="status" className="text-sm text-muted-foreground sm:ml-auto">
            {found.length} {found.length === 1 ? "question" : "questions"}
          </p>
        </div>

        <div className="mt-5 border-t border-line">
          {TOPICS.map((topic) => {
            const all = CODING_QUESTIONS.filter((q) => q.topic === topic);
            const shown = found.filter((q) => q.topic === topic);
            if (shown.length === 0) return null;
            // A search opens everything it finds. Otherwise topics stay as the person left them.
            const open = filtering || (toggled[topic] ?? topic === next?.topic);
            const done = all.filter((q) => solved.has(q.id)).length;
            return (
              <section key={topic} className="border-b border-line">
                <h2>
                  <button
                    type="button"
                    aria-expanded={open}
                    disabled={filtering}
                    onClick={() => setToggled({ ...toggled, [topic]: !open })}
                    className="grid w-full grid-cols-[1fr_auto_1.25rem] items-center gap-x-4 gap-y-2 py-3.5 text-left enabled:hover:bg-card sm:grid-cols-[15rem_1fr_4.5rem_1.25rem] sm:px-3"
                  >
                    <span className="font-semibold">{topic}</span>
                    <span
                      aria-hidden
                      className="ticks order-last col-span-3 h-2.5 border-b border-line [--gap:8px] sm:order-none sm:col-span-1"
                    >
                      <span
                        className={cn("block h-full", done === all.length ? "bg-moss" : "bg-marigold")}
                        style={{ width: `${(done / all.length) * 100}%` }}
                      />
                    </span>
                    <span className="measure text-right text-muted-foreground">
                      <span className="sr-only">Solved </span>
                      {done}/{all.length}
                    </span>
                    <ChevronDownIcon
                      aria-hidden
                      className={cn("size-4 transition-transform", open && "rotate-180", filtering && "opacity-0")}
                    />
                  </button>
                </h2>
                {open && (
                  <ul className="pb-4">
                    {shown.map((q) => (
                      <QuestionRow key={q.id} question={q} solved={solved.has(q.id)} tried={tried.has(q.id)} />
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
        </div>
        {found.length === 0 && (
          <div className="mt-6">
            <Empty title={left.length === 0 && hideSolved ? "You have solved every question" : "Nothing matches"}>
              {left.length === 0 && hideSolved
                ? "Turn off Hide solved to go through them again."
                : "Try a shorter word, or another difficulty."}
            </Empty>
          </div>
        )}
      </section>
    </>
  );
}

function QuestionRow({ question, solved, tried }: { question: CodeQuestion; solved: boolean; tried: boolean }) {
  return (
    <li>
      <Link
        href={`/practice/${question.id}`}
        className="grid grid-cols-[1.25rem_1fr_auto] items-center gap-x-3 py-2 hover:bg-secondary sm:px-3"
      >
        <span
          aria-hidden
          className={cn("grid size-5 place-items-center border", solved ? "border-moss text-moss" : "border-line")}
        >
          {solved && <CheckIcon className="size-4" strokeWidth={3} />}
        </span>
        <span>
          {question.title}
          {solved && <span className="sr-only">, solved</span>}
          {tried && !solved && <span className="ml-3 text-sm font-semibold text-marigold">Tried</span>}
        </span>
        <span className="text-sm text-muted-foreground">
          {question.difficulty}
          <span className="hidden sm:inline">, {question.minutes} min</span>
        </span>
      </Link>
    </li>
  );
}

function Streak({ days, solved }: { days: string[]; solved: number }) {
  const today = localDay();
  const done = new Set(days);
  const streak = streakOf(days, today);
  const shown = Array.from({ length: DAYS_SHOWN }, (_, i) => shiftDay(today, i - DAYS_SHOWN + 1));
  const active = shown.filter((day) => done.has(day)).length;

  return (
    <section className="grid gap-x-12 gap-y-8 border-y border-line py-7 md:grid-cols-[auto_1fr] md:items-end">
      <div className="flex gap-10">
        <div data-testid="streak">
          <p className="display text-5xl tabular-nums">{streak}</p>
          <p className="mt-2 text-sm font-semibold">day streak</p>
        </div>
        <div data-testid="solved">
          <p className="display text-5xl tabular-nums">{solved}</p>
          <p className="mt-2 text-sm font-semibold">of {CODING_QUESTIONS.length} solved</p>
        </div>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">
          {done.has(today)
            ? "Today is done. Come back tomorrow to add another day."
            : streak > 0
              ? "Solve one today to keep your streak."
              : "Solve one today to start a streak."}
        </p>
        <div
          role="img"
          aria-label={`Solved something on ${active} of the last ${DAYS_SHOWN} days`}
          className="mt-4 flex h-12 items-end gap-[2px] border-b border-line"
        >
          {shown.map((day) => (
            <span
              key={day}
              title={shortDay(day)}
              className={cn("flex-1", done.has(day) ? "h-full bg-primary" : "h-2 border-l border-line")}
            />
          ))}
        </div>
        <p aria-hidden className="measure mt-2 flex justify-between text-muted-foreground">
          <span>{shortDay(shown[0])}</span>
          <span>Today</span>
        </p>
      </div>
    </section>
  );
}
