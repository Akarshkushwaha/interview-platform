"use client";

import Link from "next/link";
import { useAccount } from "@/components/providers/AccountProvider";
import { Button } from "@/components/ui/button";
import { Empty } from "./States";

/** A courtesy for people who follow a stray link. The server enforces the real rule. */
export function InterviewerOnly({ children }: { children: React.ReactNode }) {
  if (useAccount().role === "interviewer") return children;
  return (
    <div className="pt-14">
      <Empty
        title="This page is for interviewers"
        action={
          <Button asChild variant="outline">
            <Link href="/home">Back to home</Link>
          </Button>
        }
      >
        Your account is set up as a candidate, so your interviews and assignments are on the home page.
      </Empty>
    </div>
  );
}
