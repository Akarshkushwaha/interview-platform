import type { Metadata } from "next";
import { RecordingList } from "@/components/interviews/RecordingList";
import { PageHeader } from "@/components/shell/States";

export const metadata: Metadata = { title: "Recordings" };

export default function RecordingsPage() {
  return (
    <>
      <PageHeader title="Recordings">Only the people who took part in an interview can watch it.</PageHeader>
      <RecordingList />
    </>
  );
}
