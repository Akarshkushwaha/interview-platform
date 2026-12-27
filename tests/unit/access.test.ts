import { convexTest, type TestConvex } from "convex-test";
import { Webhook } from "svix";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as Y from "yjs";
import { api, internal } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import schema from "../../convex/schema";

const modules = import.meta.glob("../../convex/**/*.ts");
const HOUR = 3_600_000;

type T = TestConvex<typeof schema>;
type Actor = ReturnType<T["withIdentity"]>;

const identity = (id: string, emailVerified = true) => ({
  subject: id,
  name: `${id} name`,
  email: `${id}@example.com`,
  emailVerified,
});

async function account(t: T, id: string, role: "candidate" | "interviewer") {
  const as = t.withIdentity(identity(id));
  await as.mutation(api.users.syncMe, {});
  await as.mutation(api.users.chooseRole, { role });
  return as;
}

/** What opening any page does: attaches work addressed to this person. */
const visit = (as: Actor) => as.mutation(api.users.syncMe, {});

const drawing = (over: object = {}) => {
  const shape = { id: "a", type: "rectangle", x: 0, y: 0, width: 10, height: 10, version: 1, versionNonce: 1, ...over };
  return { id: shape.id, version: shape.version, versionNonce: shape.versionNonce, data: JSON.stringify(shape) };
};
const okRun = (over: object = {}) => JSON.stringify({ status: "ok", language: "python", output: "", tests: [], ms: 1, ...over });

function textUpdate(value: string) {
  const doc = new Y.Doc();
  doc.getText("text").insert(0, value);
  return Y.encodeStateAsUpdate(doc).slice().buffer as ArrayBuffer;
}

function readDoc(pulled: { snapshot: ArrayBuffer; updates: ArrayBuffer[] } | null) {
  const doc = new Y.Doc();
  Y.applyUpdate(doc, new Uint8Array(pulled!.snapshot));
  for (const u of pulled!.updates) Y.applyUpdate(doc, new Uint8Array(u));
  return doc.getText("text").toString();
}

let t: T;
let host: Actor, candidate: Actor, stranger: Actor, rival: Actor;
let interviewId: Id<"interviews">;
let assignmentId: Id<"assignments">;
let callId: string;

const booking = (over: object = {}) => ({
  title: "Backend round",
  description: "",
  startTime: Date.now() + HOUR,
  durationMinutes: 60,
  candidateEmail: "candidate@example.com",
  interviewerEmails: [],
  ...over,
});

const emptyWork = { repoUrl: "", demoUrl: "", summary: "", language: "javascript" };

beforeEach(async () => {
  t = convexTest(schema, modules);
  host = await account(t, "host", "interviewer");
  candidate = await account(t, "candidate", "candidate");
  stranger = await account(t, "stranger", "candidate");
  rival = await account(t, "rival", "interviewer");
  interviewId = await host.mutation(api.interviews.schedule, booking());
  callId = (await host.query(api.interviews.listMine, {}))[0].streamCallId;
  assignmentId = await host.mutation(api.assignments.create, {
    title: "Kanban",
    brief: "Build it",
    candidateEmail: "candidate@example.com",
    dueAt: Date.now() + HOUR,
  });
  await visit(candidate);
});

/** Every call that targets one interview or assignment. */
function targeted(): Record<string, (as: Actor | T) => Promise<unknown>> {
  const scope = { interviewId };
  const work = { assignmentId };
  const change = { ...booking(), interviewId };
  const { candidateEmail: _c, interviewerEmails: _i, ...reschedule } = change;
  return {
    "interviews.reschedule": (as) => as.mutation(api.interviews.reschedule, reschedule),
    "interviews.setStatus": (as) => as.mutation(api.interviews.setStatus, { interviewId, status: "completed" }),
    "interviews.markOpened": (as) => as.mutation(api.interviews.markOpened, { interviewId }),
    "comments.add": (as) => as.mutation(api.comments.add, { interviewId, content: "x", rating: 3 }),
    "comments.list": (as) => as.query(api.comments.list, { interviewId }),
    "rooms.get": (as) => as.query(api.rooms.get, { interviewId }),
    "rooms.update": (as) => as.mutation(api.rooms.update, { interviewId, language: "python" }),
    "rooms.timer": (as) => as.mutation(api.rooms.timer, { interviewId, action: "start" }),
    "rooms.beat": (as) => as.mutation(api.rooms.beat, { interviewId, session: "s" }),
    "rooms.leave": (as) => as.mutation(api.rooms.leave, { interviewId, session: "s" }),
    "rooms.present": (as) => as.query(api.rooms.present, { interviewId }),
    "rooms.shareRun": (as) =>
      as.mutation(api.rooms.shareRun, { interviewId, doc: "code:two-sum:python", result: okRun() }),
    "rooms.lastRun": (as) => as.query(api.rooms.lastRun, { interviewId, doc: "code:two-sum:python" }),
    "rooms.myNotes": (as) => as.query(api.rooms.myNotes, { interviewId }),
    "rooms.saveNotes": (as) => as.mutation(api.rooms.saveNotes, { interviewId, content: "x" }),
    "workspace.openDoc": (as) => as.mutation(api.workspace.openDoc, { scope, name: "code:two-sum:python" }),
    "workspace.pullDoc": (as) => as.query(api.workspace.pullDoc, { scope, name: "code:two-sum:python" }),
    "workspace.pushDoc": (as) =>
      as.mutation(api.workspace.pushDoc, { scope, name: "code:two-sum:python", update: textUpdate("x") }),
    "workspace.contents": (as) => as.query(api.workspace.contents, { scope }),
    "workspace.pullBoard": (as) => as.query(api.workspace.pullBoard, { scope, board: "design:chat" }),
    "workspace.pushBoard": (as) =>
      as.mutation(api.workspace.pushBoard, { scope, board: "design:chat", elements: [] }),
    "workspace.pullDoc (assignment)": (as) =>
      as.query(api.workspace.pullDoc, { scope: work, name: "assignment:python" }),
    "workspace.pushBoard (assignment)": (as) =>
      as.mutation(api.workspace.pushBoard, { scope: work, board: "assignment", elements: [] }),
    "assignments.forInterview": (as) => as.query(api.assignments.forInterview, { interviewId }),
    "assignments.markOpened": (as) => as.mutation(api.assignments.markOpened, work),
    "assignments.save": (as) => as.mutation(api.assignments.save, { ...work, ...emptyWork }),
    "assignments.submit": (as) => as.mutation(api.assignments.submit, { ...work, ...emptyWork }),
    "assignments.cancel": (as) => as.mutation(api.assignments.cancel, work),
    "assignments.extend": (as) => as.mutation(api.assignments.extend, { ...work, dueAt: Date.now() + 2 * HOUR }),
    "assignments.getReview": (as) => as.query(api.assignments.getReview, work),
    "assignments.saveReview": (as) => as.mutation(api.assignments.saveReview, { ...work, score: 3, notes: "" }),
  };
}

describe("outsiders", () => {
  it("covers every public function that takes an id", () => {
    const covered = new Set(Object.keys(targeted()).map((k) => k.split(" ")[0]));
    // Checked separately below, because they answer for the caller or return null.
    for (const name of [
      "users.syncMe", "users.me", "users.chooseRole",
      "interviews.listMine", "interviews.getByCallId", "interviews.callAccess",
      "interviews.schedule", "interviews.startInstant", "interviews.acceptInvite",
      "assignments.listMine", "assignments.get", "assignments.create",
      "practice.mine", "practice.record", "profile.mine", "profile.save",
    ]) covered.add(name);

    const sources = import.meta.glob("../../convex/*.ts", { eager: true, query: "?raw", import: "default" });
    const found: string[] = [];
    for (const [path, source] of Object.entries(sources)) {
      const file = path.split("/").pop()!.replace(".ts", "");
      for (const m of (source as string).matchAll(/export const (\w+) = (?:query|mutation|action)\(/g)) {
        found.push(`${file}.${m[1]}`);
      }
    }
    expect(found.length).toBeGreaterThan(30);
    expect(found.filter((name) => !covered.has(name))).toEqual([]);
  });

  it("refuses signed-out callers everywhere", async () => {
    for (const [name, call] of Object.entries(targeted())) {
      await expect(call(t), name).rejects.toThrow(/sign in/i);
    }
    await expect(t.query(api.interviews.listMine, {})).rejects.toThrow(/sign in/i);
    await expect(t.query(api.interviews.getByCallId, { streamCallId: callId })).rejects.toThrow(/sign in/i);
    await expect(t.query(api.interviews.callAccess, { streamCallId: callId })).rejects.toThrow(/sign in/i);
    await expect(t.query(api.assignments.listMine, {})).rejects.toThrow(/sign in/i);
    await expect(t.query(api.assignments.get, { assignmentId })).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.interviews.schedule, booking())).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.interviews.startInstant, {})).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.interviews.acceptInvite, { token: "x".repeat(64) })).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.users.syncMe, {})).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.users.chooseRole, { role: "interviewer" })).rejects.toThrow(/sign in/i);
    expect(await t.query(api.users.me, {})).toBeNull();
  });

  it("refuses unrelated candidates and unrelated interviewers everywhere", async () => {
    for (const actor of [stranger, rival]) {
      for (const [name, call] of Object.entries(targeted())) {
        await expect(call(actor), name).rejects.toThrow(/do not have access/i);
      }
      expect(await actor.query(api.interviews.listMine, {})).toEqual([]);
      expect(await actor.query(api.assignments.listMine, {})).toEqual([]);
      expect(await actor.query(api.interviews.getByCallId, { streamCallId: callId })).toBeNull();
      expect(await actor.query(api.interviews.callAccess, { streamCallId: callId })).toBeNull();
      expect(await actor.query(api.assignments.get, { assignmentId })).toBeNull();
    }
  });
});

describe("candidate limits", () => {
  it("blocks interviewer-only actions on their own interview", async () => {
    const calls = targeted();
    for (const name of [
      "interviews.reschedule", "interviews.setStatus", "comments.add", "comments.list",
      "rooms.timer", "rooms.myNotes", "rooms.saveNotes",
      "assignments.cancel", "assignments.extend", "assignments.getReview", "assignments.saveReview",
    ]) {
      await expect(calls[name](candidate), name).rejects.toThrow();
    }
    await expect(
      candidate.mutation(api.rooms.update, { interviewId, stage: "design" })
    ).rejects.toThrow(/only an interviewer/i);
    await expect(candidate.mutation(api.interviews.schedule, booking())).rejects.toThrow(/only interviewers/i);
    await expect(candidate.mutation(api.interviews.startInstant, {})).rejects.toThrow(/only interviewers/i);
  });

  it("hides the decision, the invite and the emails", async () => {
    await host.mutation(api.interviews.setStatus, { interviewId, status: "completed" });
    await host.mutation(api.interviews.setStatus, { interviewId, status: "failed" });
    const [mine] = await candidate.query(api.interviews.listMine, {});
    expect(mine.status).toBe("completed");
    expect(mine.inviteToken).toBeUndefined();
    expect(JSON.stringify(mine)).not.toContain("@example.com");
    expect((await host.query(api.interviews.listMine, {}))[0].status).toBe("failed");
  });
});

describe("accounts", () => {
  it("locks the role after the first choice", async () => {
    await expect(candidate.mutation(api.users.chooseRole, { role: "interviewer" })).rejects.toThrow(/already set/i);
  });

  it("does not let an unverified email claim someone's interview", async () => {
    await host.mutation(api.interviews.schedule, booking({ candidateEmail: "late@example.com" }));
    const fake = t.withIdentity({ ...identity("fake", false), email: "late@example.com" });
    await fake.mutation(api.users.syncMe, {});
    expect(await fake.query(api.interviews.listMine, {})).toEqual([]);

    const real = t.withIdentity({ ...identity("late"), email: "Late@Example.com" });
    await real.mutation(api.users.syncMe, {});
    expect(await real.query(api.interviews.listMine, {})).toHaveLength(1);
  });

  it("does not reveal a name for a typed email until that person opens the interview", async () => {
    const before = (await host.query(api.interviews.listMine, {}))[0];
    expect(before.candidate?.name).toBe("candidate@example.com");
    await candidate.mutation(api.interviews.markOpened, { interviewId });
    const after = (await host.query(api.interviews.listMine, {}))[0];
    expect(after.candidate?.name).toBe("candidate name");
  });

  it("claims an interviewer seat by email", async () => {
    await host.mutation(api.interviews.schedule, booking({ interviewerEmails: ["rival@example.com", "new@example.com"] }));
    await visit(rival);
    expect(await rival.query(api.interviews.listMine, {})).toHaveLength(1);
    const late = t.withIdentity(identity("new"));
    await late.mutation(api.users.syncMe, {});
    expect((await late.query(api.interviews.listMine, {}))[0].seat).toBe("interviewer");
  });
});

describe("interviews", () => {
  it("validates scheduling", async () => {
    const bad: [object, RegExp][] = [
      [{ title: "   " }, /title is required/i],
      [{ startTime: Date.now() - HOUR }, /future/i],
      [{ startTime: NaN }, /future/i],
      [{ durationMinutes: 5 }, /15 minutes/i],
      [{ candidateEmail: "nope" }, /valid email/i],
      [{ candidateEmail: "host@example.com" }, /yourself/i],
      [{ interviewerEmails: ["candidate@example.com"] }, /cannot also be/i],
    ];
    for (const [over, message] of bad) {
      await expect(host.mutation(api.interviews.schedule, booking(over))).rejects.toThrow(message);
    }
  });

  it("only allows sensible status changes", async () => {
    const set = (status: "completed" | "cancelled" | "succeeded" | "failed") =>
      host.mutation(api.interviews.setStatus, { interviewId, status });
    await expect(set("succeeded")).rejects.toThrow(/cannot become/i);
    await set("completed");
    await expect(set("cancelled")).rejects.toThrow(/cannot become/i);
    await set("succeeded");
    await set("failed");
  });

  it("uses an invite link once", async () => {
    const id = await host.mutation(api.interviews.startInstant, {});
    const token = (await host.query(api.interviews.getByCallId, { streamCallId: id }))!.inviteToken!;
    expect(token.length).toBe(64);
    await expect(host.mutation(api.interviews.acceptInvite, { token })).rejects.toThrow(/you are an interviewer/i);
    await stranger.mutation(api.interviews.acceptInvite, { token });
    expect((await stranger.query(api.interviews.callAccess, { streamCallId: id }))?.seat).toBe("candidate");
    await expect(candidate.mutation(api.interviews.acceptInvite, { token })).rejects.toThrow(/not valid/i);
  });

  it("rejects out-of-range ratings", async () => {
    for (const rating of [0, 6, 2.5]) {
      await expect(host.mutation(api.comments.add, { interviewId, content: "ok", rating })).rejects.toThrow(/1 to 5/);
    }
  });

  it("keeps notes private between co-interviewers", async () => {
    const id = await host.mutation(api.interviews.schedule, booking({ interviewerEmails: ["rival@example.com"] }));
    await visit(rival);
    await host.mutation(api.rooms.saveNotes, { interviewId: id, content: "mine" });
    expect(await rival.query(api.rooms.myNotes, { interviewId: id })).toBe("");
  });

  it("finds first-release interviews after the backfill", async () => {
    await t.run((ctx) =>
      ctx.db.insert("interviews", {
        title: "Old", startTime: 1, status: "completed", streamCallId: "old",
        candidateId: "candidate", interviewerIds: ["rival"],
      })
    );
    expect(await rival.query(api.interviews.listMine, {})).toHaveLength(0);
    await t.mutation(internal.interviews.backfillInterviewers, {});
    await t.mutation(internal.interviews.backfillInterviewers, {});
    expect(await rival.query(api.interviews.listMine, {})).toHaveLength(1);
  });
});

describe("an interviewer's own question", () => {
  const name = "question:own-1";
  const write = (as: Actor, value: string) =>
    as.mutation(api.workspace.pushDoc, { scope: { interviewId }, name, update: textUpdate(value) });

  it("is written by the interviewer and only read by the candidate", async () => {
    const scope = { interviewId };
    await expect(candidate.mutation(api.workspace.openDoc, { scope, name })).rejects.toThrow(/access/i);
    await host.mutation(api.workspace.openDoc, { scope, name });
    await write(host, "Reverse a sentence");
    expect(readDoc(await candidate.query(api.workspace.pullDoc, { scope, name }))).toBe("Reverse a sentence");
    await expect(write(candidate, "Something easier")).rejects.toThrow(/access/i);
    for (const other of [stranger, rival]) {
      await expect(other.query(api.workspace.pullDoc, { scope, name })).rejects.toThrow(/access/i);
      await expect(write(other, "x")).rejects.toThrow(/access/i);
    }
    // Both write the answer.
    await candidate.mutation(api.workspace.openDoc, { scope, name: "code:own-1:cpp" });
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope, name: "code:own-1:cpp" }))).toContain("#include");
  });

  it("can be chosen by the interviewer only, and exists only in interviews", async () => {
    await host.mutation(api.rooms.update, { interviewId, questionId: "own-1" });
    expect((await candidate.query(api.rooms.get, { interviewId })).questionId).toBe("own-1");
    await expect(candidate.mutation(api.rooms.update, { interviewId, questionId: "own-2" })).rejects.toThrow(/interviewer/i);
    await expect(host.mutation(api.rooms.update, { interviewId, questionId: "own-99" })).rejects.toThrow(/unknown/i);
    for (const bad of ["question:own-99", "question:two-sum", "code:own-1:toString", "question:own-1:x"]) {
      await expect(host.mutation(api.workspace.openDoc, { scope: { interviewId }, name: bad })).rejects.toThrow(/access/i);
    }
    await expect(host.mutation(api.workspace.openDoc, { scope: { practice: true }, name })).rejects.toThrow(/access/i);
    await expect(candidate.mutation(api.workspace.openDoc, { scope: { assignmentId }, name })).rejects.toThrow(/access/i);
  });
});

describe("shared documents", () => {
  const name = "code:two-sum:javascript";

  it("starts from the starter code and merges both people's edits", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name });
    await candidate.mutation(api.workspace.openDoc, { scope, name });
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope, name }))).toContain("function twoSum");

    await candidate.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("// from candidate\n") });
    await host.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("// from host\n") });
    const text = readDoc(await host.query(api.workspace.pullDoc, { scope, name }));
    expect(text).toContain("from candidate");
    expect(text).toContain("from host");
  });

  it("loses nothing when history is compacted", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name });
    const doc = new Y.Doc();
    for (let i = 0; i < 95; i++) {
      const before = Y.encodeStateVector(doc);
      doc.getText("text").insert(doc.getText("text").length, `${i},`);
      const update = Y.encodeStateAsUpdate(doc, before).slice().buffer as ArrayBuffer;
      await host.mutation(api.workspace.pushDoc, { scope, name, update });
    }
    const pulled = await candidate.query(api.workspace.pullDoc, { scope, name });
    expect(pulled!.updates.length).toBeLessThan(40);
    expect(readDoc(pulled)).toContain(Array.from({ length: 95 }, (_, i) => `${i},`).join(""));
  });

  it("rejects unknown names, corrupt updates, and edits after the end", async () => {
    const scope = { interviewId };
    await expect(host.mutation(api.workspace.openDoc, { scope, name: "code:nope:javascript" })).rejects.toThrow();
    await host.mutation(api.workspace.openDoc, { scope, name });
    const junk = new Uint8Array([255, 255, 255, 1, 2]).buffer as ArrayBuffer;
    await expect(host.mutation(api.workspace.pushDoc, { scope, name, update: junk })).rejects.toThrow();
    await host.mutation(api.interviews.setStatus, { interviewId, status: "completed" });
    await expect(
      candidate.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("late") })
    ).rejects.toThrow(/read-only/i);
    expect(readDoc(await candidate.query(api.workspace.pullDoc, { scope, name }))).toContain("twoSum");
  });

  it("keeps the newest version of a shape", async () => {
    const scope = { interviewId };
    const push = (version: number, versionNonce: number) =>
      host.mutation(api.workspace.pushBoard, { scope, board: "design:chat", elements: [drawing({ version, versionNonce })] });
    const stored = async () => {
      const [row] = await candidate.query(api.workspace.pullBoard, { scope, board: "design:chat" });
      const { version, versionNonce } = JSON.parse(row);
      return [version, versionNonce];
    };
    await push(2, 5);
    await push(1, 1);
    expect(await stored()).toEqual([2, 5]);
    await push(2, 1);
    expect(await stored()).toEqual([2, 1]);
  });
});

describe("assignments", () => {
  const scope = () => ({ assignmentId });
  const name = "assignment:javascript";

  it("hides work in progress, freezes it on submit, and seeds the interview with a copy", async () => {
    await candidate.mutation(api.workspace.openDoc, { scope: scope(), name });
    await candidate.mutation(api.workspace.pushDoc, { scope: scope(), name, update: textUpdate("solution") });
    await candidate.mutation(api.assignments.save, { assignmentId, ...emptyWork, summary: "draft" });

    expect((await host.query(api.assignments.get, { assignmentId }))!.summary).toBeUndefined();
    await expect(host.query(api.workspace.pullDoc, { scope: scope(), name })).rejects.toThrow(/access/i);

    await candidate.mutation(api.assignments.submit, { assignmentId, ...emptyWork, summary: "done" });
    expect((await host.query(api.assignments.get, { assignmentId }))!.summary).toBe("done");
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope: scope(), name }))).toBe("solution");
    await expect(
      candidate.mutation(api.workspace.pushDoc, { scope: scope(), name, update: textUpdate("late") })
    ).rejects.toThrow(/read-only/i);

    const id = await host.mutation(api.interviews.schedule, booking({ assignmentId, candidateEmail: "" }));
    const room = { interviewId: id };
    expect((await candidate.query(api.rooms.get, room)).stage).toBe("assignment");
    await candidate.mutation(api.workspace.pushDoc, { scope: room, name, update: textUpdate("live ") });
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope: room, name }))).toContain("live ");
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope: scope(), name }))).toBe("solution");
  });

  it("cannot be used by another interviewer to schedule", async () => {
    await candidate.mutation(api.assignments.submit, { assignmentId, ...emptyWork });
    await expect(rival.mutation(api.interviews.schedule, booking({ assignmentId }))).rejects.toThrow(/access/i);
  });

  it("only accepts https links", async () => {
    for (const repoUrl of ["javascript:alert(1)", "http://example.com", "data:text/html,x", "github.com/x"]) {
      await expect(
        candidate.mutation(api.assignments.save, { assignmentId, ...emptyWork, repoUrl })
      ).rejects.toThrow(/https/i);
    }
    await candidate.mutation(api.assignments.save, { assignmentId, ...emptyWork, repoUrl: "https://github.com/x/y" });
  });

  it("never shows the candidate their review", async () => {
    await candidate.mutation(api.assignments.submit, { assignmentId, ...emptyWork });
    await host.mutation(api.assignments.saveReview, { assignmentId, score: 2, notes: "secret notes" });
    await expect(candidate.query(api.assignments.getReview, { assignmentId })).rejects.toThrow(/access/i);
    expect(JSON.stringify(await candidate.query(api.assignments.listMine, {}))).not.toContain("secret notes");
  });

  it("marks late work", async () => {
    await t.run((ctx) => ctx.db.patch(assignmentId, { dueAt: Date.now() - 1000 }));
    await candidate.mutation(api.assignments.submit, { assignmentId, ...emptyWork });
    expect((await host.query(api.assignments.get, { assignmentId }))!.late).toBe(true);
  });
});

describe("limits and guards", () => {
  const doc = "code:two-sum:javascript";
  const board = "design:chat";
  const submit = () => candidate.mutation(api.assignments.submit, { assignmentId, ...emptyWork });
  const statusTo = (status: "completed" | "cancelled") => host.mutation(api.interviews.setStatus, { interviewId, status });

  it("needs a chosen role before acting as an interviewer", async () => {
    await t.run((ctx) => ctx.db.insert("users", { clerkId: "legacy", name: "L", email: "legacy@example.com", role: "interviewer" }));
    await expect(t.withIdentity(identity("legacy")).mutation(api.interviews.startInstant, {})).rejects.toThrow(/only interviewers/i);
  });

  it("closes a withdrawn assignment to the candidate", async () => {
    const scope = { assignmentId };
    await candidate.mutation(api.workspace.openDoc, { scope, name: "assignment:python" });
    await host.mutation(api.assignments.cancel, { assignmentId });
    await expect(candidate.query(api.workspace.pullDoc, { scope, name: "assignment:python" })).rejects.toThrow(/access/i);
    expect(await candidate.query(api.assignments.get, { assignmentId })).toBeNull();
    expect(await candidate.query(api.assignments.listMine, {})).toEqual([]);
  });

  it("closes a cancelled interview's code and board", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name: doc });
    await statusTo("cancelled");
    await expect(candidate.query(api.workspace.pullDoc, { scope, name: doc })).rejects.toThrow(/access/i);
    await expect(candidate.query(api.workspace.pullBoard, { scope, board })).rejects.toThrow(/access/i);
    await expect(candidate.query(api.rooms.lastRun, { interviewId, doc })).rejects.toThrow(/access/i);
    expect((await candidate.query(api.interviews.callAccess, { streamCallId: callId }))!.open).toBe(false);
  });

  it("never lets the reviewer edit submitted work", async () => {
    const scope = { assignmentId };
    await candidate.mutation(api.workspace.openDoc, { scope, name: "assignment:python" });
    await submit();
    await expect(
      host.mutation(api.workspace.pushDoc, { scope, name: "assignment:python", update: textUpdate("x") })
    ).rejects.toThrow(/access/i);
    await expect(host.mutation(api.workspace.pushBoard, { scope, board: "assignment", elements: [drawing()] })).rejects.toThrow(/access/i);
  });

  it("does not attach a booking to an account with an unverified address", async () => {
    const fake = t.withIdentity({ ...identity("fake", false), email: "someone@example.com" });
    await fake.mutation(api.users.syncMe, {});
    await host.mutation(api.interviews.schedule, booking({ candidateEmail: "someone@example.com" }));
    expect(await fake.query(api.interviews.listMine, {})).toEqual([]);
  });

  it("never moves a taken seat to someone who later proves the address", async () => {
    const id = await host.mutation(api.interviews.schedule, booking({ candidateEmail: "late@example.com", interviewerEmails: ["co@example.com"] }));
    const task = await host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "late@example.com", dueAt: Date.now() + HOUR });
    const token = (await host.query(api.interviews.listMine, {})).find((i) => i._id === id)!.inviteToken!;
    await stranger.mutation(api.interviews.acceptInvite, { token });
    await stranger.mutation(api.interviews.acceptInvite, { token: (await host.query(api.assignments.get, { assignmentId: task }))!.inviteToken! });
    await t.withIdentity(identity("co")).mutation(api.users.syncMe, {});

    const late = t.withIdentity(identity("late"));
    await late.mutation(api.users.syncMe, {});
    expect(await late.query(api.interviews.listMine, {})).toEqual([]);
    expect(await late.query(api.assignments.listMine, {})).toEqual([]);
    const second = t.withIdentity({ ...identity("co2"), email: "co@example.com" });
    await second.mutation(api.users.syncMe, {});
    expect(await second.query(api.interviews.listMine, {})).toEqual([]);
  });

  it("tells an interviewer nothing about whether an address has an account", async () => {
    const view = async (address: string) => {
      const id = await host.mutation(api.interviews.schedule, booking({ candidateEmail: address, interviewerEmails: [`co-${address}`] }));
      const task = await host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: address, dueAt: Date.now() + HOUR });
      await visit(stranger);
      await visit(rival);
      const { candidate: person, interviewers, inviteToken } = (await host.query(api.interviews.listMine, {})).find((i) => i._id === id)!;
      const work = (await host.query(api.assignments.get, { assignmentId: task }))!;
      return JSON.stringify([person, interviewers.length, interviewers.map((p) => p.id), !!inviteToken, work.candidateName, !!work.inviteToken]).replaceAll(address, "*");
    };
    expect(await view("stranger@example.com")).toBe(await view("nobody@example.com"));
  });

  it("stops the invite link once the candidate opens the work", async () => {
    await candidate.mutation(api.interviews.markOpened, { interviewId });
    await candidate.mutation(api.assignments.markOpened, { assignmentId });
    const row = await t.run(async (ctx) => [await ctx.db.get(interviewId), await ctx.db.get(assignmentId)]);
    expect(row.map((r) => r!.inviteToken)).toEqual([undefined, undefined]);
  });

  it("does not let a webhook claim work, because its address may be out of date", async () => {
    await host.mutation(api.interviews.schedule, booking({ candidateEmail: "moved@example.com" }));
    await t.mutation(internal.users.syncFromWebhook, { clerkId: "moved", name: "M", email: "moved@example.com", emailVerified: true });
    expect(await t.withIdentity(identity("moved")).query(api.interviews.listMine, {})).toEqual([]);
  });

  it("ignores harmful and malformed shapes but keeps the good ones", async () => {
    const scope = { interviewId };
    const bad = [
      drawing({ id: "b1", type: "iframe", customData: { generationData: { status: "done", html: "<script>1</script>" } } }),
      drawing({ id: "b2", type: "embeddable", link: "https://example.com" }),
      drawing({ id: "b3", type: "line", points: null }),
      drawing({ id: "b4", type: "text" }),
      drawing({ id: "b5", version: 1e308 }),
      drawing({ id: "b6", version: 200_000 }),
      drawing({ id: "b7", x: "0" }),
      { ...drawing({ id: "b8" }), version: 2 },
      { ...drawing({ id: "b9" }), data: "not json" },
      { ...drawing({ id: "b10" }), id: "other" },
    ];
    const good = drawing({ id: "good", customData: { anything: 1 } });
    await candidate.mutation(api.workspace.pushBoard, { scope, board, elements: [...bad, good] });
    const rows = (await host.query(api.workspace.pullBoard, { scope, board })).map((r) => JSON.parse(r));
    expect(rows.map((r) => r.id)).toEqual(["good"]);
    expect(rows[0].customData).toBeUndefined();
  });

  it("refuses edits that would break a shared file, and still takes good ones", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name: doc });
    const push = (make: (d: Y.Doc) => void) => {
      const d = new Y.Doc();
      make(d);
      return candidate.mutation(api.workspace.pushDoc, { scope, name: doc, update: Y.encodeStateAsUpdate(d).slice().buffer as ArrayBuffer });
    };
    await expect(push((d) => d.getMap("text").set("a", 1))).rejects.toThrow(/could not be read/i);
    await expect(push((d) => d.getText("text").insertEmbed(0, { a: 1 }))).rejects.toThrow(/could not be read/i);
    await expect(push((d) => d.getText("other").insert(0, "x"))).rejects.toThrow(/could not be read/i);

    // An edit that builds on one the server never received.
    const d = new Y.Doc();
    d.getText("text").insert(0, "a");
    const before = Y.encodeStateVector(d);
    d.getText("text").insert(1, "b");
    const gap = Y.encodeStateAsUpdate(d, before).slice().buffer as ArrayBuffer;
    await expect(candidate.mutation(api.workspace.pushDoc, { scope, name: doc, update: gap })).rejects.toThrow(/could not be read/i);

    await push((d) => d.getText("text").insert(0, "// fine\n"));
    expect(readDoc(await host.query(api.workspace.pullDoc, { scope, name: doc }))).toContain("// fine");
  });

  it("refuses run results that would break the page", async () => {
    const test = { pass: true, input: "1", expected: "1", actual: "1" };
    const share = (result: string) => candidate.mutation(api.rooms.shareRun, { interviewId, doc, result });
    for (const result of ["{}", "null", okRun({ error: { a: 1 } }), okRun({ tests: [{ ...test, actual: { a: 1 } }] }), okRun({ tests: [null] })]) {
      await expect(share(result), result).rejects.toThrow(/could not be read/i);
    }
    await share(okRun({ tests: [test] }));
  });

  it("keeps at most five tabs per person and rejects made-up file names", async () => {
    for (let i = 0; i < 8; i++) await candidate.mutation(api.rooms.beat, { interviewId, session: `s${i}` });
    await host.mutation(api.rooms.beat, { interviewId, session: "h" });
    const here = await host.query(api.rooms.present, { interviewId });
    expect(here.filter((p) => p.userId === "candidate")).toHaveLength(5);
    expect(here.filter((p) => p.userId === "host")).toHaveLength(1);
    await expect(
      candidate.mutation(api.workspace.openDoc, { scope: { interviewId }, name: `${doc}:extra` })
    ).rejects.toThrow(/access/i);
    await expect(candidate.query(api.workspace.pullBoard, { scope: { interviewId }, board: `${board}:extra` })).rejects.toThrow(/access/i);
  });

  it("limits how much of someone's list one interviewer can fill", async () => {
    await t.run(async (ctx) => {
      for (let i = 0; i < 50; i++) {
        await ctx.db.insert("interviews", {
          title: "x", startTime: 1, status: "upcoming", streamCallId: `x${i}`, createdBy: "host",
          candidateEmail: "busy@example.com", interviewerIds: ["host"],
        });
      }
    });
    await expect(host.mutation(api.interviews.schedule, booking({ candidateEmail: "busy@example.com" }))).rejects.toThrow(/too many open/i);
    await rival.mutation(api.interviews.schedule, booking({ candidateEmail: "busy@example.com" }));
  });

  it("never gives one person two sides of the same work", async () => {
    // The host and setter later proves the candidate's address; the candidate proves an interviewer's.
    await host.mutation(api.interviews.schedule, booking({ candidateEmail: "alias@example.com" }));
    await host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "alias@example.com", dueAt: Date.now() + HOUR });
    await t.withIdentity({ ...identity("host"), email: "alias@example.com" }).mutation(api.users.syncMe, {});
    expect((await host.query(api.interviews.listMine, {})).every((i) => i.seat === "interviewer")).toBe(true);
    expect((await host.query(api.assignments.listMine, {})).every((a) => a.isOwner)).toBe(true);
    expect(await t.run(async (ctx) => (await ctx.db.query("assignments").collect()).filter((a) => a.candidateId === "host"))).toEqual([]);
    expect(await t.run(async (ctx) => (await ctx.db.query("interviews").collect()).filter((i) => i.candidateId === "host"))).toEqual([]);

    const id = await host.mutation(api.interviews.schedule, booking({ interviewerEmails: ["pending@example.com"] }));
    await visit(candidate);
    await t.withIdentity({ ...identity("candidate"), email: "pending@example.com" }).mutation(api.users.syncMe, {});
    await expect(candidate.query(api.comments.list, { interviewId: id })).rejects.toThrow(/access/i);
  });

  it("never shows the candidate addresses or invites, at any stage", async () => {
    await host.mutation(api.interviews.schedule, booking({ interviewerEmails: ["pending@example.com", "rival@example.com"] }));
    await visit(candidate);
    await visit(rival);
    await t.run(async (ctx) => {
      for (const i of await ctx.db.query("interviews").collect()) await ctx.db.patch(i._id, { inviteToken: "secret-token" });
      await ctx.db.patch(assignmentId, { inviteToken: "secret-token" });
    });
    const seen = JSON.stringify([await candidate.query(api.interviews.listMine, {}), await candidate.query(api.assignments.listMine, {})]);
    expect(seen).not.toContain("@example.com");
    expect(seen).not.toContain("secret-token");
  });

  it("drops interviews from the list once the seat is gone", async () => {
    const id = await host.mutation(api.interviews.schedule, booking({ interviewerEmails: ["rival@example.com"] }));
    await visit(rival);
    expect(await rival.query(api.interviews.listMine, {})).toHaveLength(1);
    await t.run((ctx) => ctx.db.patch(id, { interviewerIds: ["host"] }));
    expect(await rival.query(api.interviews.listMine, {})).toEqual([]);
  });

  it("does not accept an invite that is taken, closed, or your own", async () => {
    const id = await host.mutation(api.interviews.schedule, booking({ candidateEmail: "late@example.com" }));
    const token = "t".repeat(64);
    await t.run((ctx) => ctx.db.patch(id, { inviteToken: token, candidateId: "candidate" }));
    await expect(stranger.mutation(api.interviews.acceptInvite, { token })).rejects.toThrow(/already been used/i);
    await t.run((ctx) => ctx.db.patch(id, { candidateId: undefined, status: "cancelled" }));
    await expect(stranger.mutation(api.interviews.acceptInvite, { token })).rejects.toThrow(/already been used/i);

    const other = "u".repeat(64);
    await t.run((ctx) => ctx.db.patch(assignmentId, { inviteToken: other }));
    await expect(host.mutation(api.interviews.acceptInvite, { token: other })).rejects.toThrow(/you set this/i);
    await expect(stranger.mutation(api.interviews.acceptInvite, { token: other })).rejects.toThrow(/already been used/i);
    await t.run((ctx) => ctx.db.patch(assignmentId, { candidateId: undefined, status: "cancelled" }));
    await expect(stranger.mutation(api.interviews.acceptInvite, { token: other })).rejects.toThrow(/already been used/i);
    await expect(stranger.mutation(api.interviews.acceptInvite, { token: "short" })).rejects.toThrow(/not valid/i);
  });

  it("clears invite links when they are used or the work is closed", async () => {
    const id = await host.mutation(api.interviews.schedule, booking({ candidateEmail: "late@example.com" }));
    const task = await host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "late@example.com", dueAt: Date.now() + HOUR });
    const task2 = await host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "late2@example.com", dueAt: Date.now() + HOUR });
    await host.mutation(api.interviews.setStatus, { interviewId: id, status: "cancelled" });
    await host.mutation(api.assignments.cancel, { assignmentId: task });
    await stranger.mutation(api.interviews.acceptInvite, { token: (await host.query(api.assignments.get, { assignmentId: task2 }))!.inviteToken! });
    const rows = await t.run((ctx) => Promise.all([ctx.db.get(id), ctx.db.get(task), ctx.db.get(task2)]));
    expect(rows.map((r) => r!.inviteToken)).toEqual([undefined, undefined, undefined]);
  });

  it("freezes the room when the interview ends", async () => {
    await statusTo("completed");
    const closed = /ended|closed/i;
    await expect(host.mutation(api.rooms.update, { interviewId, stage: "design" })).rejects.toThrow(closed);
    await expect(host.mutation(api.rooms.timer, { interviewId, action: "start" })).rejects.toThrow(closed);
    await expect(candidate.mutation(api.rooms.shareRun, { interviewId, doc, result: okRun() })).rejects.toThrow(closed);
    await candidate.mutation(api.rooms.beat, { interviewId, session: "late" });
    expect(await host.query(api.rooms.present, { interviewId })).toEqual([]);
    const { candidateEmail: _c, interviewerEmails: _i, ...change } = booking();
    await expect(host.mutation(api.interviews.reschedule, { ...change, interviewId })).rejects.toThrow(closed);
    await expect(candidate.mutation(api.workspace.pushBoard, { scope: { interviewId }, board, elements: [drawing()] })).rejects.toThrow(/read-only/i);
    await expect(candidate.mutation(api.workspace.openDoc, { scope: { interviewId }, name: doc })).rejects.toThrow(/read-only/i);
    expect((await candidate.query(api.interviews.callAccess, { streamCallId: callId }))!.open).toBe(false);
  });

  it("lets the candidate change nothing in the room but the language", async () => {
    for (const change of [{ stage: "design" as const }, { questionId: "valid-parentheses" }, { designPromptId: "chat" }]) {
      await expect(candidate.mutation(api.rooms.update, { interviewId, ...change }), JSON.stringify(change)).rejects.toThrow(/only an interviewer/i);
    }
    await candidate.mutation(api.rooms.update, { interviewId, language: "python" });
  });

  it("rejects unknown room settings", async () => {
    const set = (change: object) => host.mutation(api.rooms.update, { interviewId, ...change });
    await expect(set({ stage: "assignment" })).rejects.toThrow(/no assignment/i);
    await expect(set({ questionId: "nope" })).rejects.toThrow(/unknown/i);
    await expect(set({ designPromptId: "nope" })).rejects.toThrow(/unknown/i);
    await expect(set({ language: "nope" })).rejects.toThrow(/unknown/i);
    for (const minutes of [0, 241, 1.5]) {
      await expect(host.mutation(api.rooms.timer, { interviewId, action: "reset", minutes })).rejects.toThrow(/between 1 and 240/i);
    }
  });

  it("protects presence sessions and limits their size", async () => {
    await host.mutation(api.rooms.beat, { interviewId, session: "h" });
    await expect(candidate.mutation(api.rooms.beat, { interviewId, session: "h" })).rejects.toThrow(/unknown session/i);
    await candidate.mutation(api.rooms.leave, { interviewId, session: "h" });
    expect(await host.query(api.rooms.present, { interviewId })).toHaveLength(1);
    const awareness = new ArrayBuffer(8_001);
    await expect(candidate.mutation(api.rooms.beat, { interviewId, session: "c", awareness })).rejects.toThrow(/too large/i);
    await expect(candidate.mutation(api.rooms.beat, { interviewId, session: "c", doc: "nope" })).rejects.toThrow(/unknown document/i);
  });

  it("limits what one write can carry", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name: doc });
    await expect(candidate.mutation(api.rooms.shareRun, { interviewId, doc, result: "x".repeat(60_001) })).rejects.toThrow(/too long/i);
    await expect(candidate.mutation(api.rooms.shareRun, { interviewId, doc: "nope", result: "{}" })).rejects.toThrow(/unknown document/i);
    await expect(host.mutation(api.rooms.saveNotes, { interviewId, content: "x".repeat(20_001) })).rejects.toThrow(/20,000/);
    await expect(candidate.mutation(api.workspace.pushDoc, { scope, name: doc, update: textUpdate("x".repeat(260_001)) })).rejects.toThrow(/too large/i);
    const push = (elements: ReturnType<typeof drawing>[], name = board) => candidate.mutation(api.workspace.pushBoard, { scope, board: name, elements });
    await expect(push([drawing()], "nope")).rejects.toThrow(/access/i);
    await expect(candidate.query(api.workspace.pullBoard, { scope, board: "nope" })).rejects.toThrow(/access/i);
    await expect(push([{ ...drawing(), data: "x".repeat(60_001) }])).rejects.toThrow(/too large/i);
    await expect(push(Array.from({ length: 401 }, (_, i) => drawing({ id: `e${i}` })))).rejects.toThrow(/too many/i);
    await t.run(async (ctx) => {
      for (let i = 0; i < 1500; i++) {
        await ctx.db.insert("boardElements", { scope: `i:${interviewId}`, board, elementId: `e${i}`, version: 1, versionNonce: 1, data: "{}" });
      }
    });
    await expect(push([drawing({ id: "one-more" })])).rejects.toThrow(/full/i);
  });

  it("refuses to store a document over the size limit", async () => {
    const scope = { interviewId };
    await host.mutation(api.workspace.openDoc, { scope, name: doc });
    const pushes = async () => {
      for (let i = 0; i < 40; i++) {
        await candidate.mutation(api.workspace.pushDoc, { scope, name: doc, update: textUpdate("x".repeat(i < 5 ? 190_000 : 1)) });
      }
    };
    await expect(pushes()).rejects.toThrow(/too large to save/i);
  });

  it("limits who and how many can be booked", async () => {
    const people = (n: number) => Array.from({ length: n }, (_, i) => `p${i}@example.com`);
    await expect(host.mutation(api.interviews.schedule, booking({ interviewerEmails: people(11) }))).rejects.toThrow(/too many/i);
    for (const address of people(6)) await t.withIdentity(identity(address.split("@")[0])).mutation(api.users.syncMe, {});
    await expect(host.mutation(api.interviews.schedule, booking({ interviewerEmails: people(6) }))).rejects.toThrow(/up to 6/i);
  });

  it("books one interview per submission, and only after it is submitted", async () => {
    await expect(host.mutation(api.interviews.schedule, booking({ assignmentId }))).rejects.toThrow(/submit first/i);
    await submit();
    await host.mutation(api.interviews.schedule, booking({ assignmentId }));
    await expect(host.mutation(api.interviews.schedule, booking({ assignmentId }))).rejects.toThrow(/already exists/i);
  });

  it("lets only the right side change an assignment, and only while it is open", async () => {
    await expect(candidate.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "x@example.com", dueAt: Date.now() + HOUR })).rejects.toThrow(/only interviewers/i);
    await expect(host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "host@example.com", dueAt: Date.now() + HOUR })).rejects.toThrow(/yourself/i);
    await expect(host.mutation(api.assignments.create, { title: "T", brief: "B", candidateEmail: "x@example.com", dueAt: 1 })).rejects.toThrow(/future/i);
    await expect(host.mutation(api.assignments.save, { assignmentId, ...emptyWork })).rejects.toThrow(/only the candidate/i);
    await expect(host.mutation(api.assignments.submit, { assignmentId, ...emptyWork })).rejects.toThrow(/only the candidate/i);
    await expect(candidate.mutation(api.assignments.cancel, { assignmentId })).rejects.toThrow(/only the interviewer/i);
    await expect(candidate.mutation(api.assignments.extend, { assignmentId, dueAt: Date.now() + 2 * HOUR })).rejects.toThrow(/only the interviewer/i);
    await expect(host.mutation(api.assignments.extend, { assignmentId, dueAt: NaN })).rejects.toThrow(/deadline/i);
    await expect(host.mutation(api.assignments.saveReview, { assignmentId, score: 3, notes: "" })).rejects.toThrow(/submit first/i);

    await submit();
    await expect(submit()).rejects.toThrow(/already been submitted/i);
    await expect(candidate.mutation(api.assignments.save, { assignmentId, ...emptyWork })).rejects.toThrow(/already been submitted/i);
    await expect(host.mutation(api.assignments.cancel, { assignmentId })).rejects.toThrow(/cannot be withdrawn/i);
    await expect(host.mutation(api.assignments.extend, { assignmentId, dueAt: Date.now() + 2 * HOUR })).rejects.toThrow(/closed/i);
    await expect(candidate.mutation(api.assignments.saveReview, { assignmentId, score: 5, notes: "" })).rejects.toThrow(/access/i);
    await expect(host.mutation(api.assignments.saveReview, { assignmentId, score: 6, notes: "" })).rejects.toThrow(/1 to 5/);
  });

  it("shows the setter no name until the candidate opens the assignment, and no room once it is cancelled", async () => {
    expect((await host.query(api.assignments.get, { assignmentId }))!.candidateName).toBe("candidate@example.com");
    await submit();
    const id = await host.mutation(api.interviews.schedule, booking({ assignmentId }));
    expect((await candidate.query(api.assignments.get, { assignmentId }))!.interviewCallId).toBeDefined();
    await host.mutation(api.interviews.setStatus, { interviewId: id, status: "cancelled" });
    expect((await candidate.query(api.assignments.get, { assignmentId }))!.interviewCallId).toBeUndefined();
  });

  it("rejects text that is too long", async () => {
    await expect(host.mutation(api.interviews.schedule, booking({ title: "x".repeat(121) }))).rejects.toThrow(/120 characters/);
    await expect(host.mutation(api.comments.add, { interviewId, content: "x".repeat(4001), rating: 3 })).rejects.toThrow(/4000 characters/);
  });
});

describe("Clerk webhook", () => {
  const secret = "whsec_" + btoa("a-test-secret-of-32-characters!!");
  const body = (status = "verified", type = "user.updated") =>
    JSON.stringify({
      type,
      data: {
        id: "hooked", first_name: "Hook", last_name: "", image_url: "", primary_email_address_id: "e",
        email_addresses: [{ id: "e", email_address: "hooked@example.com", verification: { status } }],
      },
    });
  const send = (payload: string, signed = payload, at = new Date()) =>
    t.fetch("/clerk-webhook", {
      method: "POST",
      body: payload,
      headers: {
        "svix-id": "m1",
        "svix-timestamp": String(Math.floor(at.getTime() / 1000)),
        "svix-signature": new Webhook(secret).sign("m1", at, signed),
      },
    });
  const user = () => t.run((ctx) => ctx.db.query("users").withIndex("by_clerk_id", (q) => q.eq("clerkId", "hooked")).first());

  beforeEach(() => void (process.env.CLERK_WEBHOOK_SECRET = secret));
  afterEach(() => void delete process.env.CLERK_WEBHOOK_SECRET);

  it("refuses unsigned, altered and old requests", async () => {
    expect((await t.fetch("/clerk-webhook", { method: "POST", body: body() })).status).toBe(400);
    expect((await send(body(), body("unverified"))).status).toBe(400);
    expect((await send(body(), body(), new Date(Date.now() - 10 * 60_000))).status).toBe(400);
    expect(await user()).toBeNull();
  });

  it("refuses everything when no secret is set", async () => {
    delete process.env.CLERK_WEBHOOK_SECRET;
    expect((await t.fetch("/clerk-webhook", { method: "POST", body: body() })).status).toBe(500);
  });

  it("records whether the address is verified, and removes deleted people", async () => {
    expect((await send(body("unverified"))).status).toBe(200);
    expect((await user())!.emailVerified).toBe(false);
    expect((await send(body())).status).toBe(200);
    expect((await user())!.emailVerified).toBe(true);
    expect((await send(body("verified", "user.deleted"))).status).toBe(200);
    expect(await user()).toBeNull();
  });
});

describe("practice", () => {
  const scope = { practice: true as const };
  const name = "code:two-sum:python";
  const day = () => new Date().toISOString().slice(0, 10);
  const run = (over: object = {}) => ({ questionId: "two-sum", language: "python", solved: true, day: day(), ...over });

  it("refuses signed-out callers", async () => {
    await expect(t.query(api.practice.mine, {})).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.practice.record, run())).rejects.toThrow(/sign in/i);
    await expect(t.query(api.workspace.pullDoc, { scope, name })).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.workspace.openDoc, { scope, name })).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("x") })).rejects.toThrow(/sign in/i);
    await expect(t.query(api.workspace.contents, { scope })).rejects.toThrow(/sign in/i);
  });

  it("keeps each person's progress and code to themselves", async () => {
    await candidate.mutation(api.practice.record, run());
    await candidate.mutation(api.workspace.openDoc, { scope, name });
    await candidate.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("my secret attempt") });
    expect(readDoc(await candidate.query(api.workspace.pullDoc, { scope, name }))).toContain("my secret attempt");

    // The host interviews this candidate, and still sees nothing.
    for (const other of [host, stranger]) {
      expect(await other.query(api.practice.mine, {})).toEqual({ questions: [], days: [] });
      expect(await other.query(api.workspace.pullDoc, { scope, name })).toBeNull();
      expect((await other.query(api.workspace.contents, { scope })).docs).toEqual([]);
      await other.mutation(api.workspace.openDoc, { scope, name });
      expect(readDoc(await other.query(api.workspace.pullDoc, { scope, name }))).not.toContain("secret");
    }
  });

  it("keeps a tick after a later failed run, and counts a day once", async () => {
    await candidate.mutation(api.practice.record, run({ solved: false }));
    let mine = await candidate.query(api.practice.mine, {});
    expect(mine.questions).toMatchObject([{ id: "two-sum", solved: false }]);
    expect(mine.days).toEqual([]);
    await candidate.mutation(api.practice.record, run());
    await candidate.mutation(api.practice.record, run());
    await candidate.mutation(api.practice.record, run({ solved: false }));
    mine = await candidate.query(api.practice.mine, {});
    expect(mine.questions).toMatchObject([{ id: "two-sum", solved: true }]);
    expect(mine.days).toEqual([day()]);
  });

  it("does not let old days be filled in", async () => {
    await candidate.mutation(api.practice.record, run({ day: "2020-01-01" }));
    expect((await candidate.query(api.practice.mine, {})).days).toEqual([day()]);
  });

  it("only takes real questions, runnable languages and practice files", async () => {
    await expect(candidate.mutation(api.practice.record, run({ questionId: "nope" }))).rejects.toThrow(/unknown/i);
    for (const language of ["java", "cpp", "notepad"]) {
      await expect(candidate.mutation(api.practice.record, run({ language }))).rejects.toThrow(/cannot be run/i);
    }
    await expect(candidate.mutation(api.workspace.openDoc, { scope, name: "code:nope:python" })).rejects.toThrow(/access/i);
    await expect(candidate.mutation(api.workspace.openDoc, { scope, name: "assignment:python" })).rejects.toThrow(/access/i);
    for (const board of ["assignment", "design:nope"]) {
      await expect(candidate.query(api.workspace.pullBoard, { scope, board })).rejects.toThrow(/access/i);
      await expect(candidate.mutation(api.workspace.pushBoard, { scope, board, elements: [] })).rejects.toThrow(/access/i);
    }
    await expect(candidate.mutation(api.workspace.openDoc, { scope, name: "notes:nope" })).rejects.toThrow(/access/i);
  });

  it("keeps design drawings and notes private, and removes them with the account", async () => {
    vi.useFakeTimers();
    const board = "design:chat";
    for (const person of [candidate, stranger]) {
      await person.mutation(api.workspace.pushBoard, { scope, board, elements: [drawing()] });
      await person.mutation(api.workspace.openDoc, { scope, name: "notes:chat" });
    }
    await candidate.mutation(api.workspace.pushDoc, { scope, name: "notes:chat", update: textUpdate("my plan") });
    expect(await candidate.query(api.workspace.pullBoard, { scope, board })).toHaveLength(1);
    expect(await host.query(api.workspace.pullBoard, { scope, board })).toEqual([]);
    expect(await host.query(api.workspace.pullDoc, { scope, name: "notes:chat" })).toBeNull();
    await t.mutation(internal.users.deleteFromWebhook, { clerkId: "candidate" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    vi.useRealTimers();
    const left = await t.run(async (ctx) => ({
      shapes: (await ctx.db.query("boardElements").collect()).map((r) => r.scope),
      sizes: (await ctx.db.query("boards").collect()).map((r) => r.scope),
      docs: (await ctx.db.query("docs").collect()).map((r) => r.scope),
    }));
    expect(left).toEqual({ shapes: ["p:stranger"], sizes: ["p:stranger"], docs: ["p:stranger"] });
  });

  it("is removed with the account, and nobody else's is", async () => {
    vi.useFakeTimers();
    for (const person of [candidate, stranger]) {
      await person.mutation(api.practice.record, run());
      await person.mutation(api.workspace.openDoc, { scope, name });
      await person.mutation(api.workspace.pushDoc, { scope, name, update: textUpdate("x") });
    }
    await t.mutation(internal.users.deleteFromWebhook, { clerkId: "candidate" });
    await t.finishAllScheduledFunctions(vi.runAllTimers);
    vi.useRealTimers();
    const left = await t.run(async (ctx) => ({
      practice: (await ctx.db.query("practice").collect()).map((r) => r.userId),
      days: (await ctx.db.query("practiceDays").collect()).map((r) => r.userId),
      docs: (await ctx.db.query("docs").collect()).map((r) => r.scope).filter((s) => s.startsWith("p:")),
      updates: (await ctx.db.query("docUpdates").collect()).length,
    }));
    expect(left).toEqual({ practice: ["stranger"], days: ["stranger"], docs: ["p:stranger"], updates: 1 });
  });
});

describe("profile", () => {
  const blank = { headline: "", location: "", bio: "", linkedin: "", github: "", website: "" };
  const run = (over: object = {}) => ({
    questionId: "two-sum",
    language: "python",
    solved: true,
    day: new Date().toISOString().slice(0, 10),
    ...over,
  });

  it("refuses signed-out callers", async () => {
    await expect(t.query(api.profile.mine, {})).rejects.toThrow(/sign in/i);
    await expect(t.mutation(api.profile.save, blank)).rejects.toThrow(/sign in/i);
  });

  it("is only ever the caller's own", async () => {
    await candidate.mutation(api.profile.save, { ...blank, bio: "my private bio", github: "github.com/casey" });
    await candidate.mutation(api.practice.record, run());
    const mine = await candidate.query(api.profile.mine, {});
    expect(mine.about).toEqual({ bio: "my private bio", github: "https://github.com/casey" });
    expect(mine.solved).toMatchObject([{ id: "two-sum" }]);
    for (const other of [host, stranger]) {
      expect(await other.query(api.profile.mine, {})).toEqual({ about: {}, solved: [], days: [] });
    }
    // The host interviews this candidate. Nothing the interview returns carries the profile.
    expect(JSON.stringify(await host.query(api.interviews.listMine, {}))).not.toContain("my private bio");
  });

  it("survives a new sign-in, and can be emptied", async () => {
    await candidate.mutation(api.profile.save, { ...blank, headline: "  Student  " });
    await t.mutation(internal.users.syncFromWebhook, {
      clerkId: "candidate", name: "New Name", email: "candidate@example.com", emailVerified: true,
    });
    expect((await candidate.query(api.profile.mine, {})).about).toEqual({ headline: "Student" });
    await candidate.mutation(api.profile.save, blank);
    expect((await candidate.query(api.profile.mine, {})).about).toEqual({});
  });

  it("only takes safe links to the right sites", async () => {
    for (const bad of [
      { website: "javascript:alert(1)" },
      { website: "data:text/html,x" },
      { website: "http://example.com" },
      { website: "not a link" },
      { website: "nodots" },
      { linkedin: "https://evil.example/linkedin.com" },
      { linkedin: "https://linkedin.com@evil.example" },
      { linkedin: "https://notlinkedin.com/in/x" },
      { github: "https://github.com.evil.example/x" },
      { bio: "x".repeat(601) },
      { headline: "x".repeat(101) },
    ]) {
      await expect(candidate.mutation(api.profile.save, { ...blank, ...bad }), JSON.stringify(bad)).rejects.toThrow();
    }
    await candidate.mutation(api.profile.save, { ...blank, linkedin: "https://in.linkedin.com/in/x" });
    expect((await candidate.query(api.profile.mine, {})).about.linkedin).toBe("https://in.linkedin.com/in/x");
  });

  it("keeps which questions were solved each day, once each", async () => {
    await candidate.mutation(api.practice.record, run({ solved: false }));
    expect((await candidate.query(api.profile.mine, {})).days).toEqual([]);
    for (const questionId of ["two-sum", "two-sum", "valid-parentheses"]) {
      await candidate.mutation(api.practice.record, run({ questionId }));
    }
    const { days } = await candidate.query(api.profile.mine, {});
    expect(days).toEqual([{ day: run().day, questionIds: ["two-sum", "valid-parentheses"] }]);
  });

  it("completes a day begun before questions were kept", async () => {
    await candidate.mutation(api.practice.record, run());
    await t.run(async (ctx) => {
      const row = await ctx.db.query("practiceDays").first();
      await ctx.db.patch(row!._id, { questionIds: undefined });
    });
    await candidate.mutation(api.practice.record, run({ questionId: "valid-parentheses" }));
    const { days } = await candidate.query(api.profile.mine, {});
    expect(days[0].questionIds).toEqual(["two-sum", "valid-parentheses"]);
  });
});
