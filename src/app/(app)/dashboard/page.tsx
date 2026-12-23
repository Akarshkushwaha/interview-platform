import type { Metadata } from "next";
import { InterviewerOnly } from "@/components/shell/InterviewerOnly";
import { Decisions } from "./Decisions";

export const metadata: Metadata = { title: "Decisions" };

export default function DashboardPage() {
  return (
    <InterviewerOnly>
      <Decisions />
    </InterviewerOnly>
  );
}
