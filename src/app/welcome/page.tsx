import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountProvider } from "@/components/providers/AccountProvider";
import { RoleChoice } from "./RoleChoice";

export const metadata: Metadata = { title: "Choose your role" };

export default function WelcomePage() {
  return (
    <AccountProvider>
      <Suspense>
        <RoleChoice />
      </Suspense>
    </AccountProvider>
  );
}
