import type { Metadata } from "next";
import { AccountProvider } from "@/components/providers/AccountProvider";
import { AcceptInvite } from "./AcceptInvite";

// Keep the single-use token out of the Referer header.
export const metadata: Metadata = { title: "Invitation", referrer: "no-referrer" };

export default async function InvitePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <AccountProvider>
      <AcceptInvite token={token} />
    </AccountProvider>
  );
}
