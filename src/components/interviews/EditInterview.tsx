"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Field } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage, type Interview } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import { toTime, WhenFields, whenFrom } from "./WhenFields";

export function EditInterview({ interview, onClose }: { interview: Interview; onClose: () => void }) {
  const reschedule = useMutation(api.interviews.reschedule);
  const original = whenFrom(interview.startTime, interview.durationMinutes);
  const [title, setTitle] = useState(interview.title);
  const [description, setDescription] = useState(interview.description ?? "");
  const [when, setWhen] = useState(original);
  const [saving, setSaving] = useState(false);

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    try {
      const moved = when.date !== original.date || when.time !== original.time;
      await reschedule({
        interviewId: interview._id,
        title,
        description,
        startTime: moved ? toTime(when) : interview.startTime,
        durationMinutes: when.minutes,
      });
      toast.success("Interview updated");
      onClose();
    } catch (error) {
      toast.error(errorMessage(error));
      setSaving(false);
    }
  };

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl" aria-describedby={undefined}>
        <DialogHeader>
          <DialogTitle>Edit interview</DialogTitle>
        </DialogHeader>
        <form onSubmit={save} className="space-y-5">
          <Field label="Title" htmlFor="edit-title">
            <Input id="edit-title" required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <WhenFields value={when} onChange={setWhen} />
          <Field label="Notes for the candidate" htmlFor="edit-description">
            <Textarea
              id="edit-description"
              maxLength={2000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Discard changes
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving" : "Save changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
