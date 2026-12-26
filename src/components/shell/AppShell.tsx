"use client";

import { UserButton } from "@clerk/nextjs";
import { motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAccount } from "@/components/providers/AccountProvider";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [
  { href: "/home", label: "Home" },
  { href: "/schedule", label: "Schedule", interviewer: true },
  { href: "/dashboard", label: "Decisions", interviewer: true },
  { href: "/practice", label: "Practice" },
  { href: "/assignments", label: "Assignments" },
  { href: "/recordings", label: "Recordings" },
  { href: "/profile", label: "Profile" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { role } = useAccount();
  const links = LINKS.filter((link) => !link.interviewer || role === "interviewer");

  return (
    <div className="min-h-dvh pb-24">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-primary focus:p-3 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-background">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 pt-3 sm:px-6">
          <Link href="/home" aria-label="CodeSync home">
            <Logo />
          </Link>
          <div className="ml-auto flex items-center gap-2 lg:order-3">
            <ThemeToggle />
            <UserButton />
          </div>
          {/* The nav is a ruler; the pointer slides to where you are. */}
          <nav aria-label="Main" className="no-scrollbar order-last w-full overflow-x-auto lg:order-2 lg:w-auto">
            <ul className="ticks flex bg-[length:50px_8px,10px_4px]">
              {links.map(({ href, label }) => {
                const active = pathname.startsWith(href);
                return (
                  <li key={href} className="relative flex-auto text-center">
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block px-1 pb-5 pt-3 text-[0.8125rem] font-semibold transition-colors sm:px-4 sm:text-sm",
                        active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {label}
                    </Link>
                    {active && (
                      <motion.span
                        layoutId="nav-pointer"
                        aria-hidden
                        transition={{ type: "spring", stiffness: 420, damping: 36 }}
                        className="absolute inset-x-0 bottom-0 mx-auto size-0 border-x-[7px] border-b-[10px] border-x-transparent border-b-primary"
                      />
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>
      <main id="main" className="mx-auto max-w-6xl px-4 sm:px-6">
        {children}
      </main>
    </div>
  );
}
