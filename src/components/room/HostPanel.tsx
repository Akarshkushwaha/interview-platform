"use client";

import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Feedback } from "@/components/interviews/Feedback";
import { Loading } from "@/components/shell/States";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

export function PrivateNotes({ interviewId }: { interviewId: Id<"interviews"> }) {
  const stored = useQuery(api.rooms.myNotes, { interviewId });
  if (stored === undefined) return <Loading />;
  return <NotesEditor interviewId={interviewId} initial={stored} />;
}

function NotesEditor({ interviewId, initial }: { interviewId: Id<"interviews">; initial: string }) {
  const save = useMutation(api.rooms.saveNotes);
  const [value, setValue] = useState(initial);
  const [state, setState] = useState<"saved" | "saving" | "failed">("saved");
  const latest = useRef(initial);
  const stored = useRef(initial);

  const flush = useCallback(async () => {
    const content = latest.current;
    if (content === stored.current) return;
    try {
      await save({ interviewId, content });
      stored.current = content;
      if (latest.current === content) setState("saved");
    } catch {
      setState("failed");
    }
  }, [save, interviewId]);

  useEffect(() => {
    if (value === stored.current) return;
    const id = setTimeout(flush, 600);
    return () => clearTimeout(id);
  }, [value, flush]);

  // Closing the panel right after typing must not lose the last words.
  useEffect(() => () => void flush(), [flush]);

  return (
    <div className="space-y-2">
      <Textarea
        aria-label="Private notes"
        rows={14}
        maxLength={20_000}
        placeholder="Only you can read these"
        value={value}
        onChange={(e) => {
          latest.current = e.target.value;
          setValue(e.target.value);
          setState("saving");
        }}
      />
      <p role="status" className={cn("text-sm", state === "failed" ? "text-vermilion" : "text-muted-foreground")}>
        {state === "failed" ? "Not saved. Keep typing to try again." : state === "saving" ? "Saving" : "Saved, only you can read these"}
      </p>
    </div>
  );
}

export function HostPanel({ interviewId }: { interviewId: Id<"interviews"> }) {
  const [tab, setTab] = useState<"notes" | "score">("notes");
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" className="grid shrink-0 grid-cols-2 border-b border-line">
        {(["notes", "score"] as const).map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={cn("py-2.5 text-sm font-semibold", tab === t ? "bg-secondary" : "text-muted-foreground hover:text-foreground")}
          >
            {t === "notes" ? "My notes" : "Feedback"}
          </button>
        ))}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {tab === "notes" ? <PrivateNotes interviewId={interviewId} /> : <Feedback interviewId={interviewId} />}
      </div>
    </div>
  );
}
