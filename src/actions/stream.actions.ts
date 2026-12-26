"use server";

import { nsToMs, StreamClient } from "@stream-io/node-sdk";
import { fetchQuery } from "convex/nextjs";
import { api } from "../../convex/_generated/api";
import { convexToken } from "@/lib/convex-server";

function streamClient() {
  const key = process.env.NEXT_PUBLIC_STREAM_API_KEY;
  const secret = process.env.STREAM_SECRET_KEY;
  if (!key || !secret) throw new Error("Video is not configured.");
  return new StreamClient(key, secret, { timeout: 15_000 });
}

/** Asked for again whenever it expires, so access ends soon after the interview does. */
export async function streamToken(streamCallId: string) {
  const { userId, token } = await convexToken();
  const access = await fetchQuery(api.interviews.callAccess, { streamCallId }, { token });
  if (!access?.open) throw new Error("This call is closed.");
  // Dated a minute back: if our clock is even a second ahead, Stream refuses a token "from the future".
  const iat = Math.floor(Date.now() / 1000) - 60;
  return streamClient().generateUserToken({ user_id: userId, iat, validity_in_seconds: 60 * 60 });
}

/**
 * Lets the caller into the video call. Convex decides whether they take part in the interview;
 * only then are they added as a member, and the "interview" call type admits members only.
 */
export async function enterCall(streamCallId: string) {
  const { userId, token } = await convexToken();
  const access = await fetchQuery(api.interviews.callAccess, { streamCallId }, { token });
  if (!access || !access.open) return null;

  const client = streamClient();
  await client.upsertUsers([{ id: userId, name: access.name, image: access.image, role: "user" }]);
  const call = client.video.call(access.callType, streamCallId);
  const member = { user_id: userId, role: access.seat === "interviewer" ? "host" : "call_member" };
  await call.getOrCreate({
    data: {
      created_by_id: userId,
      starts_at: new Date(access.startTime),
      members: [member],
      custom: { title: access.title },
    },
  });
  await call.updateCallMembers({ update_members: [member] });
  return { type: access.callType, id: streamCallId };
}

const isMissing = (error: unknown) =>
  (error as { metadata?: { responseCode?: number } }).metadata?.responseCode === 404 ||
  /not found|can't find call/i.test(String(error));

/** Disconnects everyone. Runs after the interview has been closed in Convex. */
export async function closeCall(streamCallId: string) {
  const { token } = await convexToken();
  const access = await fetchQuery(api.interviews.callAccess, { streamCallId }, { token });
  if (!access || access.seat !== "interviewer" || access.open) return;
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await streamClient().video.call(access.callType, streamCallId).end();
      return;
    } catch (error) {
      if (isMissing(error)) return; // Nobody ever joined, so there is no call to end.
      if (attempt === 3) console.error("The video call could not be ended", error);
    }
  }
}

export interface Recording {
  url: string;
  title: string;
  streamCallId: string;
  startedAt: number;
  endedAt: number;
}

export interface RecordingResult {
  recordings: Recording[];
  /** How many interviews could not be checked, so the page can say that something is missing. */
  missing: number;
}

const AT_ONCE = 10; // Stream limits how many requests an app can make in a minute.

export async function listRecordings(streamCallId?: string): Promise<RecordingResult> {
  const { token } = await convexToken();
  const interviews = await fetchQuery(api.interviews.listMine, {}, { token });
  const client = streamClient();
  const past = interviews
    .filter((i) => (streamCallId ? i.streamCallId === streamCallId : i.startTime < Date.now()))
    .slice(-60);

  const recordingsOf = async (interview: (typeof past)[number]): Promise<Recording[]> => {
    const access = await fetchQuery(api.interviews.callAccess, { streamCallId: interview.streamCallId }, { token });
    if (!access) return [];
    try {
      const { recordings } = await client.video.call(access.callType, interview.streamCallId).listRecordings();
      return recordings.map((r) => ({
        url: r.url,
        title: interview.title,
        streamCallId: interview.streamCallId,
        // Stream sends nanoseconds. "new Date" cannot hold them and gives an invalid date.
        startedAt: nsToMs(r.start_time),
        endedAt: nsToMs(r.end_time),
      }));
    } catch (error) {
      // A call nobody joined does not exist in Stream. Anything else is a real failure.
      if (isMissing(error)) return [];
      throw error;
    }
  };

  const recordings: Recording[] = [];
  let missing = 0;
  for (let i = 0; i < past.length; i += AT_ONCE) {
    // One interview that fails must not hide the recordings of all the others.
    for (const result of await Promise.allSettled(past.slice(i, i + AT_ONCE).map(recordingsOf))) {
      if (result.status === "fulfilled") recordings.push(...result.value);
      else missing++;
    }
  }
  if (missing > 0 && missing === past.length) throw new Error("The video service did not answer.");
  return { recordings: recordings.sort((a, b) => b.startedAt - a.startedAt), missing };
}
