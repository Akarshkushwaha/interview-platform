"use client";

import { PlusIcon, XIcon } from "lucide-react";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type Block, BLOCKS, PART_GROUPS, type PartShape } from "@/constants/parts";

const SHAPES: { shape: PartShape; label: string }[] = [
  { shape: "rectangle", label: "Box" },
  { shape: "ellipse", label: "Oval" },
  { shape: "diamond", label: "Diamond" },
];

/** Every part and ready-made block, and a way to add one that is not in the list. */
export function PartsPanel({
  onPart,
  onBlock,
  onClose,
}: {
  onPart: (label: string, shape: PartShape) => void;
  onBlock: (block: Block) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [own, setOwn] = useState("");
  const [shape, setShape] = useState<PartShape>("rectangle");

  const words = search.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (...texts: string[]) => words.every((word) => texts.join(" ").toLowerCase().includes(word));
  const blocks = BLOCKS.filter((b) => matches(b.name, b.hint));
  const groups = PART_GROUPS.map((g) => ({ ...g, parts: g.parts.filter((p) => matches(p.label, p.hint, g.name)) })).filter(
    (g) => g.parts.length > 0
  );

  const addOwn = (event: FormEvent) => {
    event.preventDefault();
    const label = own.trim();
    if (!label) return;
    onPart(label, shape);
    setOwn("");
  };

  const row = "flex w-full flex-col px-3 py-1.5 text-left hover:bg-secondary focus-visible:bg-secondary";
  return (
    <aside
      aria-label="All parts"
      className="flex w-72 shrink-0 flex-col border-r border-line bg-background max-md:absolute max-md:inset-0 max-md:z-10 max-md:w-full max-md:border-r-0"
    >
      <div className="flex items-center gap-2 border-b border-line p-3">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search parts"
          aria-label="Search parts"
          className="h-9"
        />
        <Button size="icon" variant="ghost" className="size-9 shrink-0" aria-label="Close parts" onClick={onClose}>
          <XIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto pb-4">
        {blocks.length > 0 && (
          <section aria-label="Ready-made blocks">
            <h3 className="px-3 pb-1 pt-4 text-sm font-semibold text-marigold">Ready-made blocks</h3>
            {blocks.map((block) => (
              <button key={block.name} type="button" className={row} onClick={() => onBlock(block)}>
                <span className="font-semibold">{block.name}</span>
                <span className="text-sm text-muted-foreground">{block.hint}</span>
              </button>
            ))}
          </section>
        )}
        {groups.map((group) => (
          <section key={group.name} aria-label={group.name}>
            <h3 className="px-3 pb-1 pt-4 text-sm font-semibold text-marigold">{group.name}</h3>
            {group.parts.map((part) => (
              <button key={part.label} type="button" className={row} onClick={() => onPart(part.label, part.shape)}>
                <span className="font-semibold">{part.label}</span>
                <span className="text-sm text-muted-foreground">{part.hint}</span>
              </button>
            ))}
          </section>
        ))}
        {blocks.length + groups.length === 0 && (
          <p className="p-3 text-muted-foreground">Nothing by that name. Add it yourself below.</p>
        )}
      </div>
      <form onSubmit={addOwn} className="space-y-2 border-t border-line p-3">
        <label htmlFor="own-part" className="block text-sm font-semibold">
          Add your own part
        </label>
        <div className="flex gap-2">
          <Input
            id="own-part"
            value={own}
            maxLength={40}
            onChange={(e) => setOwn(e.target.value)}
            placeholder="Fraud checker"
            className="h-9"
          />
          <Button type="submit" size="icon" className="size-9 shrink-0" aria-label="Add this part" disabled={!own.trim()}>
            <PlusIcon />
          </Button>
        </div>
        <div role="group" aria-label="Shape" className="flex gap-1.5">
          {SHAPES.map((s) => (
            <Button
              key={s.shape}
              type="button"
              size="sm"
              variant={shape === s.shape ? "secondary" : "ghost"}
              aria-pressed={shape === s.shape}
              onClick={() => setShape(s.shape)}
            >
              {s.label}
            </Button>
          ))}
        </div>
      </form>
    </aside>
  );
}
