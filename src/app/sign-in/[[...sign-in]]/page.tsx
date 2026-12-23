import { SignIn } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthFrame } from "@/components/shell/AuthFrame";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return (
    <AuthFrame>
      <SignIn />
    </AuthFrame>
  );
}
