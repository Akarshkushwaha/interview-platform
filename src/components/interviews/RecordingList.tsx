"use client";

import { format } from "date-fns";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { listRecordings, type RecordingResult } from "@/actions/stream.actions";
import { Empty, Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { clock } from "@/lib/utils";

export function RecordingList({ streamCallId }: { streamCallId?: string }) {
  const [result, setResult] = useState<RecordingResult | null>(null);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    let current = true;
    setFailed(false);
    setResult(null);
    listRecordings(streamCallId)
      .then((answer) => current && setResult(answer))
      .catch(() => current && setFailed(true));
    // Every answer has newly signed links, so a late one would replace a video that is playing.
    return () => {
      current = false;
    };
  }, [streamCallId]);

  useEffect(load, [load]);

  if (failed) {
    return (
      <Empty title="Recordings could not be loaded" action={<Button onClick={load}>Try again</Button>}>
        The video service did not answer.
      </Empty>
    );
  }
  if (!result) return <Loading label="Looking for recordings" />;

  const { recordings, missing } = result;
  if (recordings.length === 0 && missing === 0) {
    return (
      <Empty title="No recordings">
        An interviewer can record from the room. The video shows up here a few minutes after the recording stops.
      </Empty>
    );
  }

  return (
    <>
      {missing > 0 && (
        <div role="status" className="mb-8 flex flex-wrap items-center gap-4 border-l-4 border-marigold pl-4">
          <p>Some recordings could not be loaded.</p>
          <Button variant="outline" size="sm" onClick={load}>
            Try again
          </Button>
        </div>
      )}
      <ul className="grid gap-x-8 gap-y-10 md:grid-cols-2">
        {recordings.map((r) => (
          <li key={r.url}>
            <video controls preload="metadata" src={r.url} className="aspect-video w-full border border-line bg-black" />
            <div className="mt-3 flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">{r.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {format(r.startedAt, "d MMM yyyy, h:mm a")}, <span className="measure">{clock(r.endedAt - r.startedAt)}</span>
                </p>
              </div>
              {!streamCallId && (
                <Button asChild variant="outline" size="sm">
                  <Link href={`/review/${r.streamCallId}`}>Review</Link>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
