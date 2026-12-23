"use client";

import { useMutation } from "convex/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/providers/AccountProvider";
import { Logo } from "@/components/shell/Logo";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/utils";
import { api } from "../../../../convex/_generated/api";

export function AcceptInvite({ token }: { token: string }) {
  const { name } = useAccount();
  const accept = useMutation(api.interviews.acceptInvite);
  const router = useRouter();
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onAccept = async () => {
    setBusy(true);
    try {
      const { kind, id } = await accept({ token });
      router.replace(kind === "interview" ? `/meeting/${id}` : `/assignments/${id}`);
    } catch (error) {
      setProblem(errorMessage(error));
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col px-6 py-8">
      <Logo />
      <div className="my-auto space-y-5 py-10">
        <h1 className="display text-4xl sm:text-5xl">You have been invited</h1>
        {problem ? (
          <>
            <p role="alert" className="border-l-4 border-primary pl-4 text-lg">
              {problem}
            </p>
            <Button asChild variant="outline">
              <Link href="/home">Go to your home page</Link>
            </Button>
          </>
        ) : (
          <>
            <p className="text-lg text-muted-foreground">
              Accept as {name}. The link works once, so make sure this is the account you want to use.
            </p>
            <Button size="lg" onClick={onAccept} disabled={busy}>
              {busy ? "Accepting" : "Accept invitation"}
            </Button>
          </>
        )}
      </div>
    </main>
  );
}
