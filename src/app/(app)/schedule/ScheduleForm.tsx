"use client";

import { useMutation, useQuery } from "convex/react";
import { XIcon } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { InterviewRow } from "@/components/interviews/InterviewRow";
import { defaultWhen, toTime, WhenFields } from "@/components/interviews/WhenFields";
import { Empty, Field, Loading, PageHeader } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useNow } from "@/hooks/useNow";
import { dayLabel, errorMessage, timeLabel } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

export function ScheduleForm() {
  const assignmentParam = useSearchParams().get("assignment");
  const assignment = useQuery(api.assignments.get, assignmentParam ? { assignmentId: assignmentParam } : "skip");
  const interviews = useQuery(api.interviews.listMine);
  const schedule = useMutation(api.interviews.schedule);
  const now = useNow();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [candidateEmail, setCandidateEmail] = useState("");
  const [when, setWhen] = useState(defaultWhen);
  const [colleagues, setColleagues] = useState<string[]>([]);
  const [colleague, setColleague] = useState("");
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  if (assignmentParam && assignment === undefined) return <Loading />;
  const basis = assignment?.isOwner && assignment.status === "submitted" ? assignment : null;
  const shownTitle = title || (basis ? `${basis.title}: walkthrough` : "");

  const addColleague = () => {
    const email = colleague.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setProblem("Enter a full email address for your colleague.");
    setProblem(null);
    setColleagues((list) => (list.includes(email) ? list : [...list, email]));
    setColleague("");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (colleague.trim()) return addColleague();
    setSaving(true);
    setProblem(null);
    const startTime = toTime(when);
    try {
      await schedule({
        title: shownTitle,
        description,
        startTime,
        durationMinutes: when.minutes,
        candidateEmail,
        interviewerEmails: colleagues,
        assignmentId: basis?._id,
      });
      toast.success(`Booked for ${dayLabel(startTime)} at ${timeLabel(startTime)}`);
      setTitle("");
      setDescription("");
      setCandidateEmail("");
      setColleagues([]);
      setWhen(defaultWhen());
      if (basis) window.history.replaceState(null, "", "/schedule");
    } catch (error) {
      setProblem(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const open = interviews?.filter((i) => i.status === "upcoming" && i.seat === "interviewer") ?? [];

  return (
    <>
      <PageHeader title="Schedule an interview">
        The candidate finds it on their home page when they sign in with the email you enter.
      </PageHeader>

      <form onSubmit={submit} className="grid gap-8 border-y border-line py-8 lg:grid-cols-2 lg:gap-12">
        <div className="space-y-6">
          <Field label="Title" htmlFor="title">
            <Input
              id="title"
              required
              maxLength={120}
              placeholder="Frontend engineer, first round"
              value={shownTitle}
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          {basis ? (
            <div className="border-l-4 border-marigold pl-4">
              <p className="font-semibold">Based on “{basis.title}”</p>
              <p className="text-muted-foreground">
                {basis.candidateName} is the candidate. The room opens with a copy of their submission.
              </p>
            </div>
          ) : (
            <Field
              label="Candidate email"
              htmlFor="candidate"
              hint="No account yet? You will also get an invite link to send them."
            >
              <Input
                id="candidate"
                type="email"
                required
                value={candidateEmail}
                onChange={(e) => setCandidateEmail(e.target.value)}
              />
            </Field>
          )}
          <WhenFields value={when} onChange={setWhen} />
        </div>

        <div className="space-y-6">
          <Field label="Notes for the candidate (optional)" htmlFor="description">
            <Textarea
              id="description"
              rows={4}
              maxLength={2000}
              placeholder="What to expect and what to prepare"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field label="Other interviewers (optional)" htmlFor="colleague">
            <div className="flex gap-2">
              <Input
                id="colleague"
                type="email"
                placeholder="colleague@company.com"
                value={colleague}
                onChange={(e) => setColleague(e.target.value)}
              />
              <Button type="button" variant="outline" disabled={!colleague.trim()} onClick={addColleague}>
                Add
              </Button>
            </div>
          </Field>
          {colleagues.length > 0 && (
            <ul className="flex flex-wrap gap-2">
              {colleagues.map((email) => (
                <li key={email} className="flex items-center gap-1 bg-secondary pl-3 text-sm">
                  {email}
                  <button
                    type="button"
                    aria-label={`Remove ${email}`}
                    className="p-2 hover:text-vermilion"
                    onClick={() => setColleagues((list) => list.filter((e) => e !== email))}
                  >
                    <XIcon className="size-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {problem && (
            <p role="alert" className="border-l-4 border-primary pl-3 text-vermilion">
              {problem}
            </p>
          )}
          <Button type="submit" size="lg" disabled={saving}>
            {saving ? "Booking" : "Book interview"}
          </Button>
        </div>
      </form>

      <section className="mt-12">
        <h2 className="display text-2xl">Booked</h2>
        {!interviews ? (
          <Loading />
        ) : open.length === 0 ? (
          <div className="mt-5">
            <Empty title="Nothing booked yet">
              Want to see their work first?{" "}
              <Link href="/assignments/new" className="font-semibold text-foreground underline underline-offset-4">
                Set a take-home assignment
              </Link>
              .
            </Empty>
          </div>
        ) : (
          <ul className="mt-3 border-t border-line">
            {open.map((interview) => (
              <InterviewRow key={interview._id} interview={interview} now={now} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
