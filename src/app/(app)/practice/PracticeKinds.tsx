"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const KINDS = [
  { href: "/practice", label: "Coding" },
  { href: "/practice/design", label: "System design" },
];

export function PracticeKinds() {
  const pathname = usePathname();
  return (
    <nav aria-label="Kind of practice" className="mb-6 flex w-fit border border-line">
      {KINDS.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={cn(
            "px-4 py-2 text-sm font-semibold",
            pathname === href ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
