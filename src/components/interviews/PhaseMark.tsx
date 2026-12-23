import { cn, type Phase } from "@/lib/utils";

const LOOK: Record<Phase, { label: string; className: string; mark: string }> = {
  upcoming: { label: "Upcoming", className: "text-muted-foreground", mark: "border border-line" },
  live: { label: "Live now", className: "text-vermilion", mark: "bg-primary pulse-once" },
  overdue: { label: "Not closed", className: "text-marigold", mark: "bg-marigold" },
  completed: { label: "Done", className: "text-muted-foreground", mark: "bg-line" },
  succeeded: { label: "Passed", className: "text-moss", mark: "bg-moss" },
  failed: { label: "Not passed", className: "text-muted-foreground", mark: "border border-vermilion" },
  cancelled: { label: "Cancelled", className: "text-muted-foreground line-through", mark: "border border-line" },
};

export function PhaseMark({ phase }: { phase: Phase }) {
  const { label, className, mark } = LOOK[phase];
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap text-sm font-semibold", className)}>
      {/* The key restarts the pulse only when the phase really changes. */}
      <span key={phase} aria-hidden className={cn("size-2.5", mark)} />
      {label}
    </span>
  );
}
