import { v } from "convex/values";
import { CODING_QUESTIONS, DESIGN_PROMPTS, isOwnQuestion, LANGUAGE_IDS, starterFor } from "../src/constants";
import { parseResult } from "../src/lib/runner/parse";
import type { Id } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import { fail, getUser, isOpen, requireParticipant } from "./lib/auth";

const ONLINE_MS = 30_000;
const MINUTE = 60_000;
const MAX_TABS = 5;

async function roomFor(ctx: QueryCtx, interviewId: Id<"interviews">) {
  return await ctx.db
    .query("rooms")
    .withIndex("by_interview", (q) => q.eq("interviewId", interviewId))
    .unique();
}

const DEFAULTS = {
  stage: "code" as const,
  questionId: CODING_QUESTIONS[0].id,
  language: "javascript",
  designPromptId: DESIGN_PROMPTS[0].id,
  timerMinutes: 30,
};

export const get = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    await requireParticipant(ctx, interviewId);
    const room = await roomFor(ctx, interviewId);
    // Interviews from the first release have no room row yet.
    const { stage, questionId, language, designPromptId, timerMinutes } = room ?? DEFAULTS;
    return {
      stage,
      questionId,
      language,
      designPromptId,
      timerMinutes,
      timerEndsAt: room?.timerEndsAt,
      timerRemainingMs: room?.timerRemainingMs,
    };
  },
});

/** Interviewers steer the room. The candidate may only change the language. */
export const update = mutation({
  args: {
    interviewId: v.id("interviews"),
    stage: v.optional(v.union(v.literal("code"), v.literal("design"), v.literal("assignment"))),
    questionId: v.optional(v.string()),
    language: v.optional(v.string()),
    designPromptId: v.optional(v.string()),
  },
  handler: async (ctx, { interviewId, ...change }) => {
    const { interview, seat } = await requireParticipant(ctx, interviewId);
    if (!isOpen(interview)) fail("This interview has ended.");
    if (seat === "candidate" && [change.stage, change.questionId, change.designPromptId].some((c) => c !== undefined)) {
      fail("Only an interviewer can change this.");
    }
    if (change.stage === "assignment" && !interview.assignmentId) fail("There is no assignment here.");
    const { questionId } = change;
    if (questionId !== undefined && !isOwnQuestion(questionId) && !CODING_QUESTIONS.some((q) => q.id === questionId)) {
      fail("Unknown question.");
    }
    if (change.designPromptId !== undefined && !DESIGN_PROMPTS.some((p) => p.id === change.designPromptId)) fail("Unknown prompt.");
    if (change.language !== undefined && !(LANGUAGE_IDS as readonly string[]).includes(change.language)) fail("Unknown language.");

    const patch = Object.fromEntries(Object.entries(change).filter(([, value]) => value !== undefined));
    const room = await roomFor(ctx, interviewId);
    if (room) await ctx.db.patch(room._id, patch);
    else await ctx.db.insert("rooms", { interviewId, ...DEFAULTS, ...patch });
  },
});

export const timer = mutation({
  args: {
    interviewId: v.id("interviews"),
    action: v.union(v.literal("start"), v.literal("pause"), v.literal("reset")),
    minutes: v.optional(v.number()),
  },
  handler: async (ctx, { interviewId, action, minutes }) => {
    const { interview } = await requireParticipant(ctx, interviewId, "interviewer");
    if (!isOpen(interview)) fail("This interview has ended.");
    if (minutes !== undefined && (!Number.isInteger(minutes) || minutes < 1 || minutes > 240)) {
      fail("Set the timer between 1 and 240 minutes.");
    }
    let room = await roomFor(ctx, interviewId);
    if (!room) room = (await ctx.db.get(await ctx.db.insert("rooms", { interviewId, ...DEFAULTS })))!;

    const now = Date.now();
    const length = minutes ?? room.timerMinutes;
    if (action === "start") {
      const remaining = room.timerRemainingMs ?? length * MINUTE;
      await ctx.db.patch(room._id, { timerEndsAt: now + remaining, timerRemainingMs: undefined });
    } else if (action === "pause") {
      if (!room.timerEndsAt) return;
      await ctx.db.patch(room._id, {
        timerEndsAt: undefined,
        timerRemainingMs: Math.max(0, room.timerEndsAt - now),
      });
    } else {
      await ctx.db.patch(room._id, {
        timerMinutes: length,
        timerEndsAt: undefined,
        timerRemainingMs: undefined,
      });
    }
  },
});

export const beat = mutation({
  args: {
    interviewId: v.id("interviews"),
    session: v.string(),
    doc: v.optional(v.string()),
    awareness: v.optional(v.bytes()),
  },
  handler: async (ctx, { interviewId, session, doc, awareness }) => {
    const { interview, user } = await requireParticipant(ctx, interviewId);
    // A last heartbeat can land just after the end, so it is ignored rather than refused.
    if (!isOpen(interview)) return;
    if (session.length > 64 || (awareness && awareness.byteLength > 8_000)) fail("Too large.");
    if (doc !== undefined && starterFor(doc) === null) fail("Unknown document.");
    const row = await ctx.db
      .query("presence")
      .withIndex("by_interview_session", (q) => q.eq("interviewId", interviewId).eq("session", session))
      .unique();
    if (row && row.userId !== user.clerkId) fail("Unknown session.");
    const fields = { interviewId, session, userId: user.clerkId, doc, awareness, seenAt: Date.now() };
    if (row) {
      await ctx.db.patch(row._id, fields);
      return;
    }
    const others = await ctx.db
      .query("presence")
      .withIndex("by_interview", (q) => q.eq("interviewId", interviewId))
      .collect();
    const mine = others.filter((o) => o.userId === user.clerkId).sort((a, b) => b.seenAt - a.seenAt);
    const extra = new Set(mine.slice(MAX_TABS - 1).map((o) => o._id));
    for (const old of others) {
      if (extra.has(old._id) || old.seenAt < Date.now() - 2 * ONLINE_MS) await ctx.db.delete(old._id);
    }
    await ctx.db.insert("presence", fields);
  },
});

export const leave = mutation({
  args: { interviewId: v.id("interviews"), session: v.string() },
  handler: async (ctx, { interviewId, session }) => {
    const { user } = await requireParticipant(ctx, interviewId);
    const row = await ctx.db
      .query("presence")
      .withIndex("by_interview_session", (q) => q.eq("interviewId", interviewId).eq("session", session))
      .unique();
    if (row && row.userId === user.clerkId) await ctx.db.delete(row._id);
  },
});

export const present = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    await requireParticipant(ctx, interviewId);
    const rows = await ctx.db
      .query("presence")
      .withIndex("by_interview", (q) => q.eq("interviewId", interviewId))
      .collect();
    return await Promise.all(
      rows.map(async (row) => ({
        session: row.session,
        userId: row.userId,
        name: (await getUser(ctx, row.userId))?.name ?? "Guest",
        doc: row.doc,
        awareness: row.awareness,
        seenAt: row.seenAt,
      }))
    );
  },
});

export const shareRun = mutation({
  args: { interviewId: v.id("interviews"), doc: v.string(), result: v.string() },
  handler: async (ctx, { interviewId, doc, result }) => {
    const { interview, user } = await requireParticipant(ctx, interviewId);
    if (!isOpen(interview)) fail("This interview has ended.");
    if (starterFor(doc) === null) fail("Unknown document.");
    if (result.length > 60_000) fail("The output is too long to share.");
    if (!parseResult(result)) fail("The result could not be read.");
    const old = await ctx.db
      .query("runs")
      .withIndex("by_interview_doc", (q) => q.eq("interviewId", interviewId).eq("doc", doc))
      .collect();
    for (const run of old) await ctx.db.delete(run._id);
    await ctx.db.insert("runs", { interviewId, doc, result, userId: user.clerkId });
  },
});

export const lastRun = query({
  args: { interviewId: v.id("interviews"), doc: v.string() },
  handler: async (ctx, { interviewId, doc }) => {
    await requireParticipant(ctx, interviewId);
    const run = await ctx.db
      .query("runs")
      .withIndex("by_interview_doc", (q) => q.eq("interviewId", interviewId).eq("doc", doc))
      .order("desc")
      .first();
    if (!run) return null;
    return {
      result: run.result,
      by: (await getUser(ctx, run.userId))?.name ?? "Someone",
      at: run._creationTime,
    };
  },
});

/** Notes belong to the interviewer who wrote them. Not even a co-interviewer can read them. */
export const myNotes = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    const { user } = await requireParticipant(ctx, interviewId, "interviewer");
    const note = await ctx.db
      .query("notes")
      .withIndex("by_interview_user", (q) => q.eq("interviewId", interviewId).eq("userId", user.clerkId))
      .unique();
    return note?.content ?? "";
  },
});

export const saveNotes = mutation({
  args: { interviewId: v.id("interviews"), content: v.string() },
  handler: async (ctx, { interviewId, content }) => {
    const { user } = await requireParticipant(ctx, interviewId, "interviewer");
    if (content.length > 20_000) fail("Notes must be 20,000 characters or fewer.");
    const note = await ctx.db
      .query("notes")
      .withIndex("by_interview_user", (q) => q.eq("interviewId", interviewId).eq("userId", user.clerkId))
      .unique();
    const fields = { interviewId, userId: user.clerkId, content, updatedAt: Date.now() };
    if (note) await ctx.db.patch(note._id, fields);
    else await ctx.db.insert("notes", fields);
  },
});
