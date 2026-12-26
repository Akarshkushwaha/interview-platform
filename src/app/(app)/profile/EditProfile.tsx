"use client";

import { useMutation } from "convex/react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Field } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { errorMessage } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";
import type { About } from "./Profile";

const LINES = [
  { key: "headline", label: "Headline", placeholder: "Final-year student, backend developer", max: 100 },
  { key: "location", label: "Location", placeholder: "Bareilly, India", max: 80 },
] as const;
const LINKS = [
  { key: "linkedin", label: "LinkedIn", placeholder: "linkedin.com/in/your-name" },
  { key: "github", label: "GitHub", placeholder: "github.com/your-name" },
  { key: "website", label: "Portfolio", placeholder: "your-site.com" },
] as const;

export function EditProfile(props: { open: boolean; onOpenChange: (open: boolean) => void; about: About }) {
  return (
    <Dialog open={props.open} onOpenChange={props.onOpenChange}>
      {/* The form mounts with the dialog, so it always starts from what is saved. */}
      <DialogContent>
        <Form about={props.about} onDone={() => props.onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function Form({ about, onDone }: { about: About; onDone: () => void }) {
  const save = useMutation(api.profile.save);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    headline: about.headline ?? "",
    location: about.location ?? "",
    bio: about.bio ?? "",
    linkedin: about.linkedin ?? "",
    github: about.github ?? "",
    website: about.website ?? "",
  });

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await save(form);
      toast.success("Profile saved.");
      onDone();
    } catch (e) {
      setError(errorMessage(e, "Your profile was not saved. Please try again."));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <DialogHeader>
        <DialogTitle>Edit profile</DialogTitle>
        <DialogDescription>Everything is optional. Your name and photo come from your account.</DialogDescription>
      </DialogHeader>
      {LINES.map(({ key, label, placeholder, max }) => (
        <Field key={key} label={label} htmlFor={key}>
          <Input
            id={key}
            value={form[key]}
            maxLength={max}
            placeholder={placeholder}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </Field>
      ))}
      <Field label="Bio" htmlFor="bio" hint={`${form.bio.length} of 600`}>
        <Textarea
          id="bio"
          rows={4}
          maxLength={600}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
        />
      </Field>
      {LINKS.map(({ key, label, placeholder }) => (
        <Field key={key} label={label} htmlFor={key}>
          <Input
            id={key}
            inputMode="url"
            autoCapitalize="none"
            value={form[key]}
            maxLength={500}
            placeholder={placeholder}
            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
          />
        </Field>
      ))}
      {error && (
        <p role="alert" className="font-semibold text-vermilion">
          {error}
        </p>
      )}
      <DialogFooter className="gap-2">
        <Button type="button" variant="outline" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? "Saving" : "Save"}
        </Button>
      </DialogFooter>
    </form>
  );
}
