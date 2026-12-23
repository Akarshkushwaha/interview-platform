// Usage: npm run setup:stream              add or update the members-only "interview" call type
//        npm run setup:stream -- --lock-default   also stop non-members joining old "default" calls
//
// Run the second form only after this version is deployed. Earlier versions rely on open calls.
import { StreamClient } from "@stream-io/node-sdk";

const { NEXT_PUBLIC_STREAM_API_KEY: key, STREAM_SECRET_KEY: secret } = process.env;
if (!key || !secret) {
  console.error("Set NEXT_PUBLIC_STREAM_API_KEY and STREAM_SECRET_KEY first.");
  process.exit(1);
}
const { video } = new StreamClient(key, secret, { timeout: 15_000 });

const member = [
  "read-call",
  "join-call",
  "send-audio",
  "send-video",
  "screenshare",
  "create-call-reaction",
];
const host = [...member, "start-recording", "stop-recording", "list-recordings", "end-call", "mute-users"];

const grants = { host, call_member: member, user: [], guest: [], anonymous: [], admin: host, moderator: host };
const settings = {
  audio: { default_device: "speaker", mic_default_on: true },
  recording: { mode: "available", quality: "720p" },
  screensharing: { enabled: true, access_request_enabled: false },
};

const { call_types: types } = await video.listCallTypes();
if (types.interview) await video.updateCallType({ name: "interview", grants, settings });
else await video.createCallType({ name: "interview", grants, settings });
console.log(`${types.interview ? "Updated" : "Created"} the "interview" call type.`);

if (process.argv.includes("--lock-default")) {
  const open = types.default.grants;
  // Members keep their own grants under the call_member role.
  const closed = Object.fromEntries(
    ["user", "guest", "anonymous"].map((role) => [role, (open[role] ?? []).filter((g) => g === "create-call")])
  );
  await video.updateCallType({ name: "default", grants: { ...open, ...closed } });
  console.log('Locked the "default" call type to members.');
}
