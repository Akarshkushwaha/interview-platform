"use client";

import { useMutation } from "convex/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { WorkLinks } from "@/components/assignments/AssignmentBrief";
import { CodeStage } from "@/components/room/CodeStage";
import { Board } from "@/components/room/DesignStage";
import { WorkViewer } from "@/components/room/WorkViewer";
import { Confirm } from "@/components/shell/Confirm";
import { Field } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { LanguageId } from "@/constants";
import { type Assignment, cn, errorMessage } from "@/lib/utils";
import { api } from "../../../../../convex/_generated/api";

export function CandidateWork({ assignment }: { assignment: Assignment }) {
  if (assignment.status === "submitted") {
    return (
      <section className="mt-10 space-y-6">
        <div className="border-l-4 border-moss pl-4">
          <p className="text-lg font-semibold">Your work is in</p>
          <p className="text-muted-foreground">
            {assignment.interviewCallId
              ? "Your interview is booked. You will walk through this work live."
              : "It can no longer be changed. Your interviewer will look at it next."}
          </p>
          {assignment.interviewCallId && (
            <Button asChild className="mt-3">
              <Link href={`/meeting/${assignment.interviewCallId}`}>Open the interview</Link>
            </Button>
          )}
        </div>
        <WorkLinks repoUrl={assignment.repoUrl} demoUrl={assignment.demoUrl} />
        {assignment.summary && <p className="max-w-prose whitespace-pre-wrap break-words">{assignment.summary}</p>}
        <WorkViewer scope={{ assignmentId: assignment._id }} emptyText="You submitted links only" />
      </section>
    );
  }
  return <Workbench assignment={assignment} />;
}

function Workbench({ assignment }: { assignment: Assignment }) {
  const save = useMutation(api.assignments.save);
  const submit = useMutation(api.assignments.submit);
  const [work, setWork] = useState({
    repoUrl: assignment.repoUrl ?? "",
    demoUrl: assignment.demoUrl ?? "",
    summary: assignment.summary ?? "",
    language: assignment.language as LanguageId,
  });
  const latest = useRef(work);
  const dirty = useRef(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [view, setView] = useState<"code" | "board">("code");
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    dirty.current = false;
    try {
      await save({ assignmentId: assignment._id, ...latest.current });
      setProblem(null);
    } catch (error) {
      dirty.current = true;
      setProblem(errorMessage(error));
    }
  }, [save, assignment._id]);

  const update = (patch: Partial<typeof work>) => {
    latest.current = { ...latest.current, ...patch };
    dirty.current = true;
    setWork(latest.current);
  };

  // Wait for a pause in typing, so half a link does not raise an error.
  useEffect(() => {
    const id = setTimeout(flush, 1000);
    return () => clearTimeout(id);
  }, [work, flush]);
  useEffect(() => () => void flush(), [flush]);

  const handIn = async () => {
    setSubmitting(true);
    try {
      await submit({ assignmentId: assignment._id, ...latest.current });
      dirty.current = false;
      toast.success("Submitted");
    } catch (error) {
      setProblem(errorMessage(error));
      setSubmitting(false);
    }
  };

  return (
    <>
      <section className="mt-10">
        <div role="tablist" className="flex">
          {(["code", "board"] as const).map((v) => (
            <button
              key={v}
              role="tab"
              aria-selected={view === v}
              onClick={() => setView(v)}
              className={cn(
                "border border-b-0 border-line px-5 py-2.5 font-semibold",
                view === v ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {v === "code" ? "Code editor" : "Design board"}
            </button>
          ))}
        </div>
        <div className="h-[40rem] max-h-[85dvh] border border-line">
          {view === "code" ? (
            <CodeStage
              assignmentId={assignment._id}
              docName={`assignment:${work.language}`}
              language={work.language}
              onLanguage={(language) => update({ language })}
              editable
              brief={
                <div className="space-y-3">
                  <h3 className="font-semibold">How this works</h3>
                  <p>Write code here if the task fits in one file. For bigger projects, use a repository and paste the link below.</p>
                  <p>Everything saves as you type. Each language keeps its own file.</p>
                  <p>Your interviewer cannot see any of it until you submit.</p>
                </div>
              }
            />
          ) : (
            <Board scope={{ assignmentId: assignment._id }} board="assignment" editable />
          )}
        </div>
      </section>

      <section className="mt-10 grid gap-6 lg:grid-cols-2">
        <Field label="Repository link (optional)" htmlFor="repo">
          <Input id="repo" type="url" placeholder="https://github.com/you/project" value={work.repoUrl} onChange={(e) => update({ repoUrl: e.target.value })} />
        </Field>
        <Field label="Live demo link (optional)" htmlFor="demo">
          <Input id="demo" type="url" placeholder="https://" value={work.demoUrl} onChange={(e) => update({ demoUrl: e.target.value })} />
        </Field>
        <div className="lg:col-span-2">
          <Field label="Summary (optional)" htmlFor="summary" hint="What you built, what you left out, and what you would do next.">
            <Textarea id="summary" rows={5} maxLength={5000} value={work.summary} onChange={(e) => update({ summary: e.target.value })} />
          </Field>
        </div>
      </section>
      {problem && (
        <p role="alert" className="mt-5 border-l-4 border-primary pl-3 text-vermilion">
          {problem}
        </p>
      )}
      <Button size="lg" className="mt-7" disabled={submitting} onClick={() => setConfirming(true)}>
        {submitting ? "Submitting" : "Submit work"}
      </Button>
      <Confirm
        open={confirming}
        onOpenChange={setConfirming}
        title="Submit your work?"
        body="Your interviewer will be able to see it, and you will not be able to change it."
        action="Submit work"
        dismiss="Keep working"
        onConfirm={handIn}
      />
    </>
  );
}
