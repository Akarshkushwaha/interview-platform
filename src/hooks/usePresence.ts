import { useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";

const BEAT_MS = 10_000;
const ONLINE_MS = 30_000;
const CURSOR_MS = 150;

const COLORS = ["#F2B134", "#FF8368", "#7FC8A0", "#8FC7E8", "#E3A6D8", "#C9D36A"];

export function colorFor(userId: string) {
  let hash = 0;
  for (const char of userId) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return COLORS[Math.abs(hash) % COLORS.length];
}

export interface Peer {
  session: string;
  userId: string;
  name: string;
  doc?: string;
  awareness?: ArrayBuffer;
}

/** Who is in the room, plus a channel for their text cursors. */
export function usePresence(interviewId: Id<"interviews">) {
  const [session] = useState(() => crypto.randomUUID());
  const beat = useMutation(api.rooms.beat);
  const leave = useMutation(api.rooms.leave);
  const rows = useQuery(api.rooms.present, { interviewId });
  const latest = useRef<{ doc?: string; awareness?: ArrayBuffer }>({});
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const send = useCallback(() => {
    timer.current = undefined;
    // A missed beat is harmless; the next one catches up.
    beat({ interviewId, session, ...latest.current }).catch(() => {});
  }, [beat, interviewId, session]);

  const publish = useCallback(
    (doc: string | undefined, awareness?: Uint8Array) => {
      latest.current = { doc, awareness: awareness && (awareness.slice().buffer as ArrayBuffer) };
      timer.current ??= setTimeout(send, CURSOR_MS);
    },
    [send]
  );

  useEffect(() => {
    send();
    const id = setInterval(send, BEAT_MS);
    const bye = () => void leave({ interviewId, session }).catch(() => {});
    window.addEventListener("pagehide", bye);
    return () => {
      clearInterval(id);
      clearTimeout(timer.current);
      timer.current = undefined;
      window.removeEventListener("pagehide", bye);
      bye();
    };
  }, [send, leave, interviewId, session]);

  const peers = useMemo<Peer[]>(() => {
    if (!rows) return [];
    // Compare server times with each other, so a wrong clock on this computer does not matter.
    const newest = Math.max(0, ...rows.map((r) => r.seenAt));
    return rows.filter((r) => r.session !== session && r.seenAt > newest - ONLINE_MS);
  }, [rows, session]);

  return { peers, publish };
}
