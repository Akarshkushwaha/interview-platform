import { cn } from "@/lib/utils";

/** Two brackets that share one baseline: code on the left, a drawn corner on the right. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("flex w-fit items-center gap-2.5", className)}>
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden fill="none" strokeWidth="3">
        <path d="M11 4 3 14l8 10" stroke="currentColor" />
        <path d="M16 23.5h8.5V5" className="stroke-primary" />
      </svg>
      <span className="display text-lg">CodeSync</span>
    </span>
  );
}
