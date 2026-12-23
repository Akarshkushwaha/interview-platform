import type { Metadata } from "next";
import { Suspense } from "react";
import { InterviewerOnly } from "@/components/shell/InterviewerOnly";
import { ScheduleForm } from "./ScheduleForm";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return (
    <InterviewerOnly>
      <Suspense>
        <ScheduleForm />
      </Suspense>
    </InterviewerOnly>
  );
}
