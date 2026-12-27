import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/shell/States";
import { DESIGN_PROMPTS, OPEN_BOARD } from "@/constants";
import { PracticeKinds } from "../PracticeKinds";

export const metadata: Metadata = { title: "System design practice" };

export default function DesignPracticePage() {
  const problems = DESIGN_PROMPTS.filter((p) => p.id !== OPEN_BOARD);
  const topics = [...new Set(problems.map((p) => p.topic))];

  return (
    <>
      <PageHeader title="Practice">
        Read the requirements, draw your design and write down your reasoning. It is saved, and only you can see it.
      </PageHeader>

      <PracticeKinds />

      <div className="border-t border-line">
        {topics.map((topic) => (
          <section key={topic} className="border-b border-line py-4">
            <h2 className="font-semibold sm:px-3">{topic}</h2>
            <ul className="mt-2">
              {problems
                .filter((p) => p.topic === topic)
                .map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/practice/design/${p.id}`}
                      className="flex items-baseline justify-between gap-x-4 py-2 hover:bg-secondary sm:px-3"
                    >
                      <span>{p.title}</span>
                      <span className="shrink-0 text-sm text-muted-foreground">
                        {p.difficulty}
                        <span className="hidden sm:inline">, {p.minutes} min</span>
                      </span>
                    </Link>
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <p className="mt-6">
        <Link href={`/practice/design/${OPEN_BOARD}`} className="font-semibold text-vermilion underline-offset-4 hover:underline">
          Or start with a blank sheet
        </Link>
      </p>
    </>
  );
}
