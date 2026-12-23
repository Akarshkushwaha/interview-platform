"use client";

import { useMutation } from "convex/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useAccount } from "@/components/providers/AccountProvider";
import { Logo } from "@/components/shell/Logo";
import { Button } from "@/components/ui/button";
import { cn, errorMessage } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";

const ROLES = [
  {
    id: "interviewer",
    title: "I run interviews",
    points: ["Schedule rooms and set assignments", "Choose questions and steer the room", "Keep private notes and decide"],
  },
  {
    id: "candidate",
    title: "I am being interviewed",
    points: ["Join rooms you are invited to", "Code, draw and explain your thinking", "Submit take-home work"],
  },
] as const;

/** Only ever go somewhere inside this app, whatever the address bar says. */
function safeNext(next: string | null) {
  return next && /^\/(home|meeting|invite|assignments|review|schedule|dashboard|recordings)(\/[\w-]*)*$/.test(next)
    ? next
    : "/home";
}

export function RoleChoice() {
  const account = useAccount();
  const chooseRole = useMutation(api.users.chooseRole);
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [role, setRole] = useState<"interviewer" | "candidate" | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (account.role) router.replace(next);
  }, [account.role, next, router]);

  const save = async () => {
    if (!role) return;
    setSaving(true);
    try {
      await chooseRole({ role });
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-4xl flex-col px-6 py-8">
      <Logo />
      <div className="my-auto py-10">
        <h1 className="display text-4xl sm:text-6xl">Which side of the table?</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          This sets up your workspace. You choose once, and it cannot be changed later.
        </p>
        <div role="radiogroup" aria-label="Your role" className="mt-10 grid gap-4 sm:grid-cols-2">
          {ROLES.map(({ id, title, points }) => (
            <button
              key={id}
              role="radio"
              aria-checked={role === id}
              onClick={() => setRole(id)}
              className={cn(
                "border p-6 text-left transition-colors",
                role === id ? "border-primary bg-card outline outline-1 outline-primary" : "border-line hover:bg-card"
              )}
            >
              <span className="display block text-2xl">{title}</span>
              <ul className="mt-4 space-y-2 text-muted-foreground">
                {points.map((point) => (
                  <li key={point} className="border-l border-line pl-3">
                    {point}
                  </li>
                ))}
              </ul>
            </button>
          ))}
        </div>
        <Button size="lg" className="mt-8" disabled={!role || saving} onClick={save}>
          {saving ? "Setting up" : "Continue"}
        </Button>
      </div>
    </main>
  );
}
