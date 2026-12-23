import type { Metadata } from "next";
import { InterviewerOnly } from "@/components/shell/InterviewerOnly";
import { NewAssignment } from "./NewAssignment";

export const metadata: Metadata = { title: "Set an assignment" };

export default function NewAssignmentPage() {
  return (
    <InterviewerOnly>
      <NewAssignment />
    </InterviewerOnly>
  );
}
