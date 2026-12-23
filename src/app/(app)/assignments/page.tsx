import type { Metadata } from "next";
import { AssignmentList } from "./AssignmentList";

export const metadata: Metadata = { title: "Assignments" };

export default function AssignmentsPage() {
  return <AssignmentList />;
}
