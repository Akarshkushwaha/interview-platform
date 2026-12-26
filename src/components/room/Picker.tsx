"use client";

import { ChevronDownIcon } from "lucide-react";
import { type KeyboardEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface PickerItem {
  id: string;
  title: string;
  aka?: string;
  topic: string;
  minutes: number;
  difficulty?: string;
  done?: boolean;
}

const LEVELS = ["Easy", "Medium", "Hard"];

/** A searchable list. A plain dropdown is too long to scroll through while someone is waiting. */
export function Picker({
  label,
  items,
  value,
  onPick,
  note = "Everyone in the room sees the one you choose.",
}: {
  /** What is being picked, e.g. "Question". */
  label: string;
  items: PickerItem[];
  value: string;
  onPick: (id: string) => void;
  /** Read out to people using a screen reader. */
  note?: string;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [level, setLevel] = useState<string | null>(null);
  const list = useRef<HTMLDivElement>(null);

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const found = items.filter(
    (item) =>
      (!level || item.difficulty === level) &&
      words.every((word) => `${item.title} ${item.aka ?? ""} ${item.topic}`.toLowerCase().includes(word))
  );
  const topics = [...new Set(found.map((item) => item.topic))];

  const pick = (id: string) => {
    setOpen(false);
    if (id !== value) onPick(id);
  };

  const onOpenChange = (next: boolean) => {
    setOpen(next);
    if (next) {
      setSearch("");
      setLevel(null);
    }
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const buttons = [...(list.current?.querySelectorAll("button") ?? [])];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = buttons[at + (event.key === "ArrowDown" ? 1 : -1)];
    if (!next) return;
    event.preventDefault();
    next.focus();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 w-64 max-w-full justify-between" aria-label={label}>
          <span className="truncate">{items.find((item) => item.id === value)?.title}</span>
          <ChevronDownIcon className="opacity-60" />
        </Button>
      </DialogTrigger>
      <DialogContent
        className="flex h-[min(44rem,90dvh)] max-w-xl flex-col gap-3 overflow-hidden p-0"
        onKeyDown={onKeyDown}
      >
        <div className="space-y-3 border-b border-line p-5 pb-4">
          <DialogTitle>Choose a {label.toLowerCase()}</DialogTitle>
          <DialogDescription className="sr-only">{note}</DialogDescription>
          <Input
            autoFocus
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && words.length > 0 && found[0]) pick(found[0].id);
            }}
            placeholder="Search by name or topic"
            aria-label="Search by name or topic"
          />
          {items.some((item) => item.difficulty) && (
            <div className="flex flex-wrap gap-2" role="group" aria-label="Difficulty">
              {[null, ...LEVELS].map((l) => (
                <Button
                  key={l ?? "All"}
                  size="sm"
                  variant={level === l ? "default" : "outline"}
                  aria-pressed={level === l}
                  onClick={() => setLevel(l)}
                >
                  {l ?? "All"}
                </Button>
              ))}
            </div>
          )}
        </div>
        <div ref={list} className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
          <p role="status" className="px-2 text-sm text-muted-foreground">
            {found.length === 0 ? "Nothing matches. Try a shorter word." : `${found.length} to choose from`}
          </p>
          {topics.map((topic) => (
            <section key={topic} aria-label={topic} className="mt-4">
              <h3 className="px-2 pb-1 text-sm font-semibold text-muted-foreground">{topic}</h3>
              <ul>
                {found
                  .filter((item) => item.topic === topic)
                  .map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        aria-current={item.id === value || undefined}
                        onClick={() => pick(item.id)}
                        className={cn(
                          "flex w-full items-baseline justify-between gap-4 px-2 py-2 text-left hover:bg-secondary focus-visible:bg-secondary",
                          item.id === value && "border-l-2 border-vermilion bg-secondary"
                        )}
                      >
                        <span>
                          {item.title}
                          {item.done && <span className="ml-3 text-sm font-semibold text-moss">Solved</span>}
                        </span>
                        <span className="shrink-0 text-sm text-muted-foreground">
                          {item.difficulty ? `${item.difficulty}, ` : ""}
                          {item.minutes} min
                        </span>
                      </button>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
