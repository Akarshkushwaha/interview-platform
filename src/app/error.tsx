"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/utils";

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <main className="mx-auto grid min-h-dvh max-w-2xl content-center gap-5 px-6">
      <h1 className="display text-4xl sm:text-5xl">That did not work</h1>
      <p role="alert" className="text-lg text-muted-foreground">
        {errorMessage(error, "Something went wrong while loading this page.")}
      </p>
      <div className="flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button variant="outline" onClick={() => window.location.assign("/home")}>
          Go home
        </Button>
      </div>
    </main>
  );
}
