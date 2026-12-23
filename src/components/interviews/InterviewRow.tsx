"use client";

import { useMutation } from "convex/react";
import { LinkIcon, MoreHorizontalIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { closeCall } from "@/actions/stream.actions";
import { Confirm } from "@/components/shell/Confirm";
import { Person } from "@/components/shell/Person";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { copyText } from "@/lib/browser";
import { errorMessage, type Interview, isJoinable, phaseOf, relative, timeLabel } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import { EditInterview } from "./EditInterview";
import { PhaseMark } from "./PhaseMark";

export function InterviewRow({
  interview,
  now,
  children,
}: {
  interview: Interview;
  now: number;
  children?: React.ReactNode;
}) {
  const setStatus = useMutation(api.interviews.setStatus);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState<"completed" | "cancelled" | null>(null);

  const phase = phaseOf(interview, now);
  const open = interview.status === "upcoming";
  const host = interview.seat === "interviewer";
  const others = host ? [interview.candidate].filter((p) => !!p) : interview.interviewers;

  const close = async (status: "completed" | "cancelled") => {
    try {
      await setStatus({ interviewId: interview._id, status });
      toast.success(status === "completed" ? "Interview closed" : "Interview cancelled");
      await closeCall(interview.streamCallId);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  return (
    <li className="grid gap-x-6 gap-y-3 border-b border-border py-5 sm:grid-cols-[6.5rem_1fr_auto] sm:items-center">
      <div>
        <p className="measure text-sm">{timeLabel(interview.startTime)}</p>
        <p className="text-sm text-muted-foreground">
          {open ? relative(interview.startTime, now) : `${interview.durationMinutes} min`}
        </p>
      </div>
      <div className="min-w-0 space-y-1.5">
        <h3 className="truncate text-lg font-semibold">{interview.title}</h3>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm">
          <PhaseMark phase={phase} />
          {others.length > 0 ? (
            others.map((p, i) => <Person key={p.id ?? i} name={p.name} image={p.image} />)
          ) : (
            <span className="text-muted-foreground">No candidate yet</span>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {open && (
          <Button asChild variant={isJoinable(phase) ? "default" : "outline"}>
            <Link href={`/meeting/${interview.streamCallId}`}>{isJoinable(phase) ? "Join" : "Open lobby"}</Link>
          </Button>
        )}
        {!open && interview.status !== "cancelled" && (
          <Button asChild variant="outline">
            <Link href={`/review/${interview.streamCallId}`}>Review</Link>
          </Button>
        )}
        {open && host && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={`More for ${interview.title}`}>
                <MoreHorizontalIcon />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {interview.inviteToken && (
                <DropdownMenuItem onSelect={() => copyText(`${window.location.origin}/invite/${interview.inviteToken}`, "Invite link copied")}>
                  <LinkIcon /> Copy invite link
                </DropdownMenuItem>
              )}
              <DropdownMenuItem onSelect={() => setEditing(true)}>Edit or reschedule</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirming("completed")}>Mark as done</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setConfirming("cancelled")} className="text-vermilion">
                Cancel interview
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {editing && <EditInterview interview={interview} onClose={() => setEditing(false)} />}
      <Confirm
        open={confirming !== null}
        onOpenChange={() => setConfirming(null)}
        title={confirming === "cancelled" ? "Cancel this interview?" : "Mark this interview as done?"}
        body={
          confirming === "cancelled"
            ? "Nobody will be able to join, and this cannot be undone."
            : "The room closes for everyone, and the code and board become read-only."
        }
        action={confirming === "cancelled" ? "Cancel interview" : "Mark as done"}
        dismiss={confirming === "cancelled" ? "Keep it" : "Not yet"}
        onConfirm={() => confirming && close(confirming)}
      />
    </li>
  );
}
