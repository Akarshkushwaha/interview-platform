"use client";

import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DesignStage } from "@/components/room/DesignStage";
import { Picker } from "@/components/room/Picker";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import { DESIGN_PROMPTS, OPEN_BOARD } from "@/constants";

// The room calls the blank sheet "Your own question", which makes no sense to someone alone.
const PROBLEMS = DESIGN_PROMPTS.map((p) => (p.id === OPEN_BOARD ? { ...p, title: "Blank sheet", topic: "Blank" } : p));

export function DesignSolve({ promptId }: { promptId: string }) {
  const router = useRouter();
  const prompt = PROBLEMS.find((p) => p.id === promptId) ?? PROBLEMS[0];

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex shrink-0 items-center gap-x-3 border-b border-line px-3 py-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/practice/design">
            <ArrowLeftIcon /> All problems
          </Link>
        </Button>
        <div className="ml-auto">
          <ThemeToggle />
        </div>
      </header>
      <main className="min-h-0 flex-1">
        <h1 className="sr-only">Practice: {prompt.title}</h1>
        {/* Keyed so that nothing from one problem's board carries into the next. */}
        <DesignStage
          key={prompt.id}
          scope={{ practice: true }}
          prompt={prompt}
          editable
          probes="self"
          toolbar={
            <Picker
              label="Design problem"
              note="Your drawing and notes for each problem are kept."
              items={PROBLEMS}
              value={prompt.id}
              onPick={(id) => router.push(`/practice/design/${id}`)}
            />
          }
        />
      </main>
    </div>
  );
}
