"use client";

import { useMutation, useQuery } from "convex/react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { Feedback } from "@/components/interviews/Feedback";
import { InterviewRow } from "@/components/interviews/InterviewRow";
import { Empty, Loading, PageHeader } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useNow } from "@/hooks/useNow";
import { errorMessage, type Interview, phaseOf } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

export function Decisions() {
  const interviews = useQuery(api.interviews.listMine);
  const setStatus = useMutation(api.interviews.setStatus);
  const now = useNow();
  const [feedbackFor, setFeedbackFor] = useState<Interview | null>(null);

  if (!interviews) return <Loading />;

  const mine = interviews.filter((i) => i.seat === "interviewer").reverse();
  const groups = [
    {
      title: "Waiting for a decision",
      items: mine.filter((i) => i.status === "completed"),
      empty: "No decisions waiting. Finished interviews land here.",
    },
    {
      title: "Not closed yet",
      note: "Their time has passed. Mark each one as done to decide on it, or cancel it if it never happened.",
      items: mine.filter((i) => phaseOf(i, now) === "overdue"),
    },
    { title: "Decided", items: mine.filter((i) => i.status === "succeeded" || i.status === "failed") },
  ];

  const decide = async (interview: Interview, status: "succeeded" | "failed") => {
    try {
      await setStatus({ interviewId: interview._id, status });
      toast.success(status === "succeeded" ? "Marked as passed" : "Marked as not passed");
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <>
      <PageHeader
        title="Decisions"
        action={
          <Button asChild size="lg">
            <Link href="/schedule">Schedule an interview</Link>
          </Button>
        }
      >
        Candidates see that an interview is done. They never see the result or your feedback here.
      </PageHeader>

      <div className="space-y-14">
        {groups.map(
          ({ title, note, items, empty }) =>
            (items.length > 0 || empty) && (
              <section key={title}>
                <h2 className="display text-2xl">
                  {title} {items.length > 0 && <span className="text-muted-foreground">{items.length}</span>}
                </h2>
                {note && <p className="mt-1 text-muted-foreground">{note}</p>}
                {items.length === 0 ? (
                  <div className="mt-5">
                    <Empty title={empty!} />
                  </div>
                ) : (
                  <ul className="mt-3 border-t border-line">
                    {items.map((interview) => (
                      <InterviewRow key={interview._id} interview={interview} now={now}>
                        {interview.status !== "upcoming" && (
                          <>
                            {interview.status !== "succeeded" && (
                              <Button variant="secondary" onClick={() => decide(interview, "succeeded")}>
                                Pass
                              </Button>
                            )}
                            {interview.status !== "failed" && (
                              <Button variant="secondary" onClick={() => decide(interview, "failed")}>
                                Do not pass
                              </Button>
                            )}
                            <Button variant="outline" onClick={() => setFeedbackFor(interview)}>
                              Feedback
                            </Button>
                          </>
                        )}
                      </InterviewRow>
                    ))}
                  </ul>
                )}
              </section>
            )
        )}
      </div>

      <Dialog open={!!feedbackFor} onOpenChange={() => setFeedbackFor(null)}>
        <DialogContent className="sm:max-w-xl" aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>Feedback on {feedbackFor?.candidate?.name ?? feedbackFor?.title}</DialogTitle>
          </DialogHeader>
          {feedbackFor && <Feedback interviewId={feedbackFor._id} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
