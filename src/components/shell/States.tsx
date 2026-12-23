import { cn } from "@/lib/utils";

/** A ruler that draws itself while something loads. */
export function Loading({ label = "Loading", full }: { label?: string; full?: boolean }) {
  return (
    <div role="status" className={cn("grid place-items-center", full ? "min-h-dvh" : "py-20")}>
      <div className="w-52 space-y-3">
        <div className="ticks draw-in h-4 border-b border-line" />
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function Empty({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-dashed border-line px-6 py-10">
      <p className="text-lg font-semibold">{title}</p>
      {children && <p className="mt-1 max-w-prose text-muted-foreground">{children}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function PageHeader({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pb-8 pt-10 sm:pt-14">
      <div className="max-w-2xl">
        <h1 className="display text-3xl sm:text-5xl">{title}</h1>
        {children && <p className="mt-3 text-lg text-muted-foreground">{children}</p>}
      </div>
      {action}
    </header>
  );
}

export function Field({
  label,
  hint,
  htmlFor,
  children,
}: {
  label: string;
  hint?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
    </div>
  );
}
