import Link from "next/link";
import { Logo } from "@/components/shell/Logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-6 py-8">
      <Logo />
      <div className="my-auto space-y-5">
        <h1 className="display text-4xl sm:text-6xl">Nothing drawn here</h1>
        <p className="text-lg text-muted-foreground">
          This page does not exist, or it belongs to someone else.
        </p>
        <Button asChild>
          <Link href="/home">Go to your home page</Link>
        </Button>
      </div>
    </main>
  );
}
