import { SignUp } from "@clerk/nextjs";
import type { Metadata } from "next";
import { AuthFrame } from "@/components/shell/AuthFrame";

export const metadata: Metadata = { title: "Create an account" };

export default function Page() {
  return (
    <AuthFrame>
      <SignUp />
    </AuthFrame>
  );
}
