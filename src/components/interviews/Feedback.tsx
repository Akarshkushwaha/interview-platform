"use client";

import { useMutation, useQuery } from "convex/react";
import { format } from "date-fns";
import { useState } from "react";
import toast from "react-hot-toast";
import { Person } from "@/components/shell/Person";
import { Field, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn, errorMessage } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

const RATING_WORDS = ["", "Strong no", "No", "Unsure", "Yes", "Strong yes"];

export function RatingScale({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <div role="radiogroup" aria-label="Rating" className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          onClick={() => onChange(n)}
          className={cn(
            "-ml-px flex-1 border border-line px-1 py-2 first:ml-0",
            value === n ? "bg-marigold text-background" : "hover:bg-accent"
          )}
        >
          <span className="measure block text-base font-semibold">{n}</span>
          <span className="block text-xs">{RATING_WORDS[n]}</span>
        </button>
      ))}
    </div>
  );
}

export function RatingMark({ value }: { value: number }) {
  return (
    <span className="inline-flex items-end gap-1 text-marigold" title={RATING_WORDS[value]}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          aria-hidden
          className={cn("w-1.5", n <= value ? "bg-marigold" : "bg-border")}
          style={{ height: 6 + n * 2 }}
        />
      ))}
      <span className="ml-1 text-sm font-semibold">
        {value} of 5
      </span>
    </span>
  );
}

/** Shared between interviewers. Candidates are refused by the server. */
export function Feedback({ interviewId }: { interviewId: Id<"interviews"> }) {
  const comments = useQuery(api.comments.list, { interviewId });
  const add = useMutation(api.comments.add);
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(0);
  const [saving, setSaving] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!rating) return toast.error("Choose a rating first");
    setSaving(true);
    try {
      await add({ interviewId, content, rating });
      setContent("");
      setRating(0);
      toast.success("Feedback saved");
    } catch (error) {
      toast.error(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-4">
        <RatingScale value={rating} onChange={setRating} />
        <Field label="Feedback" htmlFor={`feedback-${interviewId}`} hint="Only the interviewers can read this.">
          <Textarea
            id={`feedback-${interviewId}`}
            required
            rows={4}
            maxLength={4000}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </Field>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving" : "Save feedback"}
        </Button>
      </form>
      {comments === undefined ? (
        <Loading />
      ) : (
        comments.length > 0 && (
          <ul className="space-y-5 border-t border-line pt-5">
            {comments.map((c) => (
              <li key={c._id} className="space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <Person name={c.author.name} image={c.author.image} />
                  <RatingMark value={c.rating} />
                </div>
                <p className="whitespace-pre-wrap break-words">{c.content}</p>
                <p className="text-sm text-muted-foreground">{format(c.createdAt, "d MMM yyyy, h:mm a")}</p>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
