"use client";

import { useMutation } from "convex/react";
import { addDays, format } from "date-fns";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, PageHeader } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASSIGNMENT_TEMPLATES } from "@/constants";
import { errorMessage } from "@/lib/utils";
import { api } from "../../../../../convex/_generated/api";

const LOCAL = "yyyy-MM-dd'T'HH:mm";
const dueIn = (days: number) => format(addDays(new Date(), days).setHours(18, 0, 0, 0), LOCAL);

export function NewAssignment() {
  const create = useMutation(api.assignments.create);
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [brief, setBrief] = useState("");
  const [email, setEmail] = useState("");
  const [due, setDue] = useState(() => dueIn(3));
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setProblem(null);
    try {
      const id = await create({ title, brief, candidateEmail: email, dueAt: new Date(due).getTime() });
      router.push(`/assignments/${id}`);
    } catch (error) {
      setProblem(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="Set an assignment">
        They work here in the editor and on the board, or link to a repository. You review it, then interview them on it.
      </PageHeader>
      <div className="grid gap-10 border-t border-line pt-8 lg:grid-cols-[1fr_17rem]">
        <form onSubmit={submit} className="space-y-6">
          <Field label="Title" htmlFor="title">
            <Input id="title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <Field label="The task" htmlFor="brief" hint="Say what must work, what is optional, and what you will talk about.">
            <Textarea id="brief" required rows={14} maxLength={10_000} value={brief} onChange={(e) => setBrief(e.target.value)} />
          </Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Candidate email" htmlFor="email">
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Deadline" htmlFor="due" hint="Later work is accepted, and marked as late.">
              <Input id="due" type="datetime-local" required min={format(Date.now(), LOCAL)} value={due} onChange={(e) => setDue(e.target.value)} />
            </Field>
          </div>
          {problem && (
            <p role="alert" className="border-l-4 border-primary pl-3 text-vermilion">
              {problem}
            </p>
          )}
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Sending" : "Send assignment"}
          </Button>
        </form>
        <aside className="max-lg:order-first">
          <h2 className="font-semibold">Start from a template</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {ASSIGNMENT_TEMPLATES.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className="w-full border border-line p-3 text-left hover:bg-card"
                  onClick={() => {
                    setTitle(t.title);
                    setBrief(t.brief);
                    setDue(dueIn(t.days));
                  }}
                >
                  <span className="block font-semibold">{t.title}</span>
                  <span className="text-sm text-muted-foreground">{t.days} days</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}
