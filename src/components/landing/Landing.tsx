"use client";

import { useAuth } from "@clerk/nextjs";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/shell/Logo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { BoardSketch, PairSnippet, TaskRuler } from "./Exhibits";
import { Sim } from "./sim";
import { Stage, type StageMode } from "./Stage";
import type { Grade } from "./StageScene";
import { Toy } from "./Toy";

const STORY = [
  {
    title: "One file, two cursors",
    body: "You and the candidate type in the same editor. Run JavaScript, TypeScript or Python against real test cases, and both of you see what passed.",
    exhibit: <PairSnippet />,
    grade: "red",
  },
  {
    title: "Then draw the system behind it",
    body: "Move the whole room to a shared board. Drop in a load balancer, a queue or a database, connect them, and ask what breaks first.",
    exhibit: <BoardSketch />,
    grade: "amber",
  },
  {
    title: "Or start from work they did at home",
    body: "Set a task with a deadline. When it comes in, the interview room opens with a copy already loaded, so they can explain it and change it live.",
    exhibit: <TaskRuler />,
    grade: "teal",
  },
];

/** Follows the page: 0 at the top, then 1, 2, 3… as each section reaches the middle of the screen. */
function usePlace(main: React.RefObject<HTMLElement | null>) {
  const place = useRef(0);
  useEffect(() => {
    const root = main.current;
    if (!root) return;
    let anchors: number[] = [0];
    const read = () => {
      const y = window.scrollY;
      let i = 0;
      while (i < anchors.length - 2 && y > anchors[i + 1]) i++;
      const t = Math.min(1, Math.max(0, (y - anchors[i]) / Math.max(1, anchors[i + 1] - anchors[i])));
      // Rest at each stop, and arrive before the next words do, so nothing passes behind them.
      place.current = i + Math.min(1, Math.max(0, (t - 0.16) / 0.48));
    };
    const measure = () => {
      const limit = document.documentElement.scrollHeight - window.innerHeight;
      anchors = [...root.querySelectorAll<HTMLElement>("[data-stop]")].map((el, i) => {
        if (i === 0) return 0;
        const panel = el.querySelector("[data-panel]");
        const box = (panel ?? el).getBoundingClientRect();
        // Narrow screens hold the text low, with the model above it.
        const offset = panel && window.innerWidth < 1024 ? window.innerHeight * 0.42 : (window.innerHeight - box.height) / 2;
        return Math.min(limit, box.top + window.scrollY - offset);
      });
      read();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", measure);
    };
  }, [main]);
  return place;
}

export function Landing() {
  const { isSignedIn } = useAuth();
  const main = useRef<HTMLElement>(null);
  const place = usePlace(main);
  const [sim] = useState(() => new Sim());
  const [mode, setMode] = useState<StageMode>("pending");
  const [grade, setGrade] = useState<Grade>("theme");
  const knock = useCallback((service: number) => sim.knock(service), [sim]);
  const burst = useCallback(() => sim.burst(), [sim]);

  // Without the moving scene there is nothing to leave room for.
  const plain = mode === "still" || mode === "drawing";

  const cta = (
    <Button asChild size="lg" className="h-14 px-8 text-lg">
      <Link href={isSignedIn ? "/home" : "/sign-up"}>{isSignedIn ? "Open your workspace" : "Open a room"}</Link>
    </Button>
  );

  return (
    <>
      <header data-grade={plain ? "theme" : grade} className="stage-bar sticky top-0 z-40 h-16 border-b border-line bg-background text-foreground">
        <div className="flex h-full items-center justify-between px-4 sm:px-8">
          <Link href="/" aria-label="CodeSync">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild variant="outline">
              <Link href={isSignedIn ? "/home" : "/sign-in"}>{isSignedIn ? "Workspace" : "Sign in"}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main ref={main} className="relative overflow-x-clip">
        {/* Pinned while the page moves over it. A still picture stays with the headline instead. */}
        <div
          className={cn(
            "top-16 z-0 h-[calc(100lvh-4rem)]",
            plain ? "absolute inset-x-0 top-0" : "sticky -mb-[calc(100lvh-4rem)]"
          )}
        >
          <Stage sim={sim} place={place} mode={mode} setMode={setMode} grade={grade} onGrade={setGrade} onKnock={knock} onBurst={burst} />
        </div>

        <div className="pointer-events-none relative z-10">
          <section data-stop data-grade="theme" className="flex h-[calc(100svh-4rem)] min-h-[35rem] flex-col px-4 pb-4 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
            <h1 className="hero-title">
              <span>
                <span>Think</span> <span>out loud.</span>
              </span>{" "}
              <span>
                <span>Build</span> <span>it live.</span>
              </span>
            </h1>
            <div className="mt-auto flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="pointer-events-auto max-lg:order-2 max-sm:flex max-sm:flex-col-reverse max-sm:gap-3 sm:w-[25rem] sm:border sm:border-line sm:bg-background">
                <p className="bg-background font-medium sm:p-5 sm:text-xl">
                  One room for technical interviews: code together, sketch the system, and talk face to face.
                </p>
                <div className="[&>a]:w-full">{cta}</div>
              </div>
              {(mode === "live" || mode === "pending") && (
                <div className={cn("motion-reduce:hidden max-lg:order-1", mode === "pending" && "invisible")}>
                  <Toy sim={sim} onKnock={knock} onBurst={burst} />
                </div>
              )}
            </div>
          </section>

          {STORY.map(({ title, body, exhibit, grade }, i) => (
            <section
              key={title}
              data-stop
              data-grade={grade}
              className={cn(
                "flex px-4 text-foreground sm:px-8",
                // Tall enough that the colour can change while no words are on screen.
                plain
                  ? "bg-background py-12 lg:py-20"
                  : "min-h-[190svh] items-end pb-[6svh] lg:items-center lg:pb-0",
                !plain && i === 0 && "mt-[40svh]",
                !plain && i === STORY.length - 1 && "mb-[45svh]",
                i % 2 ? "lg:justify-start" : "lg:justify-end"
              )}
            >
              <div data-panel className="bg-background max-lg:-mx-4 max-lg:px-4 max-lg:pt-4 sm:max-w-xl lg:w-[47vw] lg:max-w-none lg:bg-transparent">
                {/* The same colour as the page, so the words stay clear of whatever is behind them. */}
                <div className="lg:-ml-4 lg:w-fit lg:bg-background lg:p-4 lg:pt-3">
                  <h2 className="chapter-title">{title}</h2>
                  <p className="mt-3 max-w-[34rem] font-medium sm:mt-5 sm:text-xl sm:leading-snug">{body}</p>
                </div>
                <div className="pointer-events-auto mt-5 sm:mt-8 lg:mt-4">{exhibit}</div>
              </div>
            </section>
          ))}

          <section data-stop className={cn("flex flex-col justify-end", plain ? "pt-8" : "min-h-[calc(100svh-4rem)] pt-[56svh]")}>
            <div data-grade="theme" className="pointer-events-auto border-t border-line bg-background px-4 py-8 sm:px-8 lg:py-10">
              <h2 className="display text-[clamp(2rem,5.1vw,6rem)] leading-[0.95]">Private to the people in the room</h2>
              <div className="mt-6 grid gap-5 sm:text-lg md:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto] lg:gap-8">
                <p>Only the people on an interview can open it, join the call, or watch the recording.</p>
                <p>Notes stay with the interviewer who wrote them. Candidates never see feedback or decisions here.</p>
                <p>Candidate code runs in a sealed sandbox, away from your account.</p>
                <div>{cta}</div>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer data-grade="theme" className="relative z-10 border-t border-line bg-background">
        <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-8">
          <Logo />
          <a
            href="https://github.com/Akarshkushwaha/interview-platform"
            className="font-semibold underline underline-offset-4 hover:text-vermilion"
          >
            Source on GitHub
          </a>
        </div>
      </footer>
    </>
  );
}
