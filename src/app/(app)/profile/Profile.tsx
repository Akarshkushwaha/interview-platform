"use client";

import { useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { GithubIcon, GlobeIcon, LinkedinIcon, MapPinIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/components/providers/AccountProvider";
import { Empty, Loading } from "@/components/shell/States";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { CODING_QUESTIONS } from "@/constants";
import { localDay, longestStreak, solvesByDay, streakOf } from "@/lib/streak";
import { initials } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";
import { EditProfile } from "./EditProfile";
import { HeatMap } from "./HeatMap";

export type About = FunctionReturnType<typeof api.profile.mine>["about"];

const LEVELS = ["Easy", "Medium", "Hard"] as const;
const LINKS = [
  { key: "linkedin", label: "LinkedIn", icon: LinkedinIcon },
  { key: "github", label: "GitHub", icon: GithubIcon },
  { key: "website", label: "Portfolio", icon: GlobeIcon },
] as const;

export function Profile() {
  const account = useAccount();
  const profile = useQuery(api.profile.mine);
  const [editing, setEditing] = useState(false);

  if (!profile) return <Loading label="Opening your profile" />;

  const { about } = profile;
  const blank = Object.values(about).every((value) => !value);
  const today = localDay();
  const days = profile.days.map((d) => d.day);
  const solved = new Map(profile.solved.map((s) => [s.id, s.at]));
  const recent = [...profile.solved]
    .sort((a, b) => b.at - a.at)
    .flatMap(({ id, at }) => {
      const question = CODING_QUESTIONS.find((q) => q.id === id);
      return question ? [{ question, at }] : [];
    });

  return (
    <>
      <header className="flex flex-wrap items-start gap-x-8 gap-y-6 pb-10 pt-10 sm:pt-14">
        <Avatar className="size-20 sm:size-28">
          <AvatarImage src={account.image} alt="" />
          <AvatarFallback className="text-2xl font-bold">{initials(account.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1 basis-72">
          <h1 className="display break-words text-3xl sm:text-5xl">{account.name}</h1>
          {about.headline && <p className="mt-3 break-words text-lg">{about.headline}</p>}
          {about.location && (
            <p className="mt-1 flex items-center gap-1.5 text-muted-foreground">
              <MapPinIcon aria-hidden className="size-4 shrink-0" /> {about.location}
            </p>
          )}
          {about.bio && <p className="mt-4 max-w-prose whitespace-pre-line break-words">{about.bio}</p>}
          {blank && (
            <p className="mt-3 max-w-prose text-lg text-muted-foreground">
              Add a short bio and your LinkedIn, GitHub or portfolio link.
            </p>
          )}
          <ul className="mt-5 flex flex-wrap gap-2 empty:hidden">
            {LINKS.map(({ key, label, icon: Icon }) => {
              const href = about[key];
              return (
                href && (
                  <li key={key}>
                    <Button asChild size="sm" variant="outline">
                      <a href={href} target="_blank" rel="noopener noreferrer">
                        <Icon aria-hidden /> {label}
                      </a>
                    </Button>
                  </li>
                )
              );
            })}
          </ul>
          <p className="mt-5 text-sm text-muted-foreground">Only you can see this page.</p>
        </div>
        <Button variant={blank ? "default" : "outline"} onClick={() => setEditing(true)}>
          Edit profile
        </Button>
      </header>
      <EditProfile open={editing} onOpenChange={setEditing} about={about} />

      <section
        aria-label="Totals"
        className="grid grid-cols-2 gap-x-6 gap-y-7 border-y border-line py-7 sm:grid-cols-4"
      >
        <Total id="total-solved" value={recent.length} label={`of ${CODING_QUESTIONS.length} solved`} />
        <Total id="total-streak" value={streakOf(days, today)} label="day streak" />
        <Total id="total-longest" value={longestStreak(days)} label="longest streak" />
        <Total id="total-days" value={days.length} label={days.length === 1 ? "active day" : "active days"} />
      </section>

      <HeatMap today={today} solves={solvesByDay(profile.days, profile.solved)} />

      <div className="mt-12 grid gap-x-12 gap-y-10 md:grid-cols-2">
        <section aria-labelledby="by-difficulty">
          <h2 id="by-difficulty" className="text-xl font-semibold">
            By difficulty
          </h2>
          <ul className="mt-4 border-t border-line">
            {LEVELS.map((level) => {
              const all = CODING_QUESTIONS.filter((q) => q.difficulty === level);
              const done = all.filter((q) => solved.has(q.id)).length;
              return (
                <li key={level} className="grid grid-cols-[4.5rem_1fr_4.5rem] items-center gap-x-4 border-b border-line py-3.5">
                  <span className="font-semibold">{level}</span>
                  <span aria-hidden className="ticks h-2.5 border-b border-line [--gap:8px]">
                    <span className="block h-full bg-marigold" style={{ width: `${(done / all.length) * 100}%` }} />
                  </span>
                  <span className="measure text-right text-muted-foreground">
                    <span className="sr-only">Solved </span>
                    {done}/{all.length}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
        <section aria-labelledby="recent">
          <h2 id="recent" className="text-xl font-semibold">
            Solved recently
          </h2>
          {recent.length === 0 ? (
            <div className="mt-4">
              <Empty
                title="Nothing solved yet"
                action={
                  <Button asChild>
                    <Link href="/practice">Go to practice</Link>
                  </Button>
                }
              >
                Pass every test on a practice question and it shows up here and on your heat map.
              </Empty>
            </div>
          ) : (
            <ul className="mt-4 border-t border-line">
              {recent.slice(0, 6).map(({ question, at }) => (
                <li key={question.id} className="border-b border-line">
                  <Link
                    href={`/practice/${question.id}`}
                    className="flex items-baseline justify-between gap-x-4 py-2.5 hover:bg-secondary"
                  >
                    <span>{question.title}</span>
                    <span className="shrink-0 text-sm text-muted-foreground">
                      {new Date(at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

function Total({ id, value, label }: { id: string; value: number; label: string }) {
  return (
    <div data-testid={id}>
      <p className="display text-4xl tabular-nums sm:text-5xl">{value}</p>
      <p className="mt-2 text-sm font-semibold">{label}</p>
    </div>
  );
}
