"use client";

import { useEffect } from "react";
import { Empty } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/utils";

/** Shown in place of a page that failed. It sits inside the layout, so the navigation stays. */
export default function PageError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div role="alert" className="pt-14">
      <Empty title="That did not work" action={<Button onClick={reset}>Try again</Button>}>
        {errorMessage(error, "Something went wrong while loading this page.")}
      </Empty>
    </div>
  );
}
