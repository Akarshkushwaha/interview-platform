import { type Call, StreamVideoClient } from "@stream-io/video-react-sdk";
import { useCallback, useEffect, useState } from "react";
import { enterCall, streamToken } from "@/actions/stream.actions";
import { useAccount } from "@/components/providers/AccountProvider";

export type Connection =
  | { state: "connecting" }
  | { state: "ready"; client: StreamVideoClient; call: Call }
  | { state: "failed" };

/** Connects to video for this interview. The server decides whether the caller may enter. */
export function useCallConnection(streamCallId: string, enabled: boolean) {
  const { clerkId, name, image } = useAccount();
  const [connection, setConnection] = useState<Connection>({ state: "connecting" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    let stale = false;
    let client: StreamVideoClient | undefined;
    let call: Call | undefined;
    setConnection({ state: "connecting" });

    (async () => {
      const entry = await enterCall(streamCallId);
      if (!entry || stale) throw new Error("not admitted");
      client = new StreamVideoClient({
        apiKey: process.env.NEXT_PUBLIC_STREAM_API_KEY!,
        user: { id: clerkId, name, image },
        tokenProvider: () => streamToken(streamCallId),
        options: { logLevel: "error" },
      });
      call = client.call(entry.type, entry.id);
      await call.get();
      if (stale) return;
      setConnection({ state: "ready", client, call });
    })().catch((error) => {
      if (stale) return;
      console.error("Video connection failed", error);
      setConnection({ state: "failed" });
    });

    return () => {
      stale = true;
      const leaving = call;
      const closing = client;
      void (async () => {
        await leaving?.camera.disable().catch(() => {});
        await leaving?.microphone.disable().catch(() => {});
        await leaving?.leave().catch(() => {});
        await closing?.disconnectUser().catch(() => {});
      })();
    };
    // Name and photo changes should not drop a live call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [streamCallId, enabled, clerkId, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  return { connection, retry };
}
