"use client";

import { useMutation, useQuery } from "convex/react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { CodeStage, QuestionBrief } from "@/components/room/CodeStage";
import { Picker } from "@/components/room/Picker";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import { CODING_QUESTIONS, LANGUAGE_IDS, type LanguageId } from "@/constants";
import { allPassed } from "@/lib/runner/parse";
import type { RunResult } from "@/lib/runner/types";
import { localDay, streakOf } from "@/lib/streak";
import { errorMessage } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

const LANGUAGE_KEY = "practice-language";

// Storage can be blocked by the browser. Then the choice simply lasts for this page.
function savedLanguage(): LanguageId {
  try {
    const saved = localStorage.getItem(LANGUAGE_KEY) as LanguageId;
    if (LANGUAGE_IDS.includes(saved)) return saved;
  } catch {}
  return "javascript";
}

export function Solve({ questionId }: { questionId: string }) {
  const router = useRouter();
  const progress = useQuery(api.practice.mine);
  const record = useMutation(api.practice.record);
  // Only drawn in the browser, once the account has loaded, so storage is there to read.
  const [language, setLanguage] = useState(savedLanguage);

  const at = CODING_QUESTIONS.findIndex((q) => q.id === questionId);
  const question = CODING_QUESTIONS[at];
  const done = new Set(progress?.questions.filter((q) => q.solved).map((q) => q.id));
  const solved = done.has(questionId);
  // The next unsolved one in the list, going round to the start.
  const next = [...CODING_QUESTIONS.slice(at + 1), ...CODING_QUESTIONS.slice(0, at)].find((q) => !done.has(q.id));

  const onLanguage = (value: LanguageId) => {
    setLanguage(value);
    // The next question should open on code again, not on an empty page.
    if (value === "notepad") return;
    try {
      localStorage.setItem(LANGUAGE_KEY, value);
    } catch {}
  };

  const onPractice = async (result: RunResult) => {
    const today = localDay();
    const passed = allPassed(result);
    try {
      await record({ questionId, language: result.language, solved: passed, day: today });
      if (passed && !solved) {
        const streak = streakOf([...(progress?.days ?? []), today], today);
        toast.success(`Solved. ${streak} day streak.`);
      }
    } catch (error) {
      toast.error(errorMessage(error, "Your progress was not saved. Run it again."));
    }
  };

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-line px-3 py-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/practice">
            <ArrowLeftIcon /> All questions
          </Link>
        </Button>
        <div className="order-last w-full sm:order-none sm:w-auto">
          <Picker
            label="Question"
            note="Your code for each question is kept."
            items={CODING_QUESTIONS.map((q) => ({ ...q, done: done.has(q.id) }))}
            value={questionId}
            onPick={(id) => router.push(`/practice/${id}`)}
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          {solved && (
            <span className="flex items-center gap-1.5 text-sm font-semibold text-moss">
              <CheckIcon className="size-4" strokeWidth={3} /> Solved
            </span>
          )}
          {next && (
            <Button asChild size="sm" variant="outline">
              <Link href={`/practice/${next.id}`}>
                Next <span className="sr-only">question, {next.title}</span> <ArrowRightIcon />
              </Link>
            </Button>
          )}
          <ThemeToggle />
        </div>
      </header>
      <main className="min-h-0 flex-1">
        <h1 className="sr-only">Practice: {question.title}</h1>
        <CodeStage
          docName={`code:${question.id}:${language}`}
          language={language}
          onLanguage={onLanguage}
          editable
          question={question}
          onPractice={onPractice}
          brief={<QuestionBrief question={question} />}
        />
      </main>
    </div>
  );
}
