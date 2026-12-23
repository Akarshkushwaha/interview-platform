import type { Metadata } from "next";
import { AccountProvider } from "@/components/providers/AccountProvider";
import { Meeting } from "./Meeting";
import "@stream-io/video-react-sdk/dist/css/styles.css";

export const metadata: Metadata = { title: "Interview room" };

export default async function MeetingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <AccountProvider>
      <Meeting streamCallId={id} />
    </AccountProvider>
  );
}
