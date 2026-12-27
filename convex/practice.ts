import { v } from "convex/values";
import { CODING_QUESTIONS, LANGUAGES } from "../src/constants";
import { believableDay } from "../src/lib/streak";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query, type MutationCtx } from "./_generated/server";
import { fail, practiceScope, requireUser } from "./lib/auth";

// Practice belongs to one person. No function here takes a user as an argument.

/** The caller's own progress. */
export const mine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const rows = await ctx.db
      .query("practice")
      .withIndex("by_user_question", (q) => q.eq("userId", user.clerkId))
      .collect();
    const days = await ctx.db
      .query("practiceDays")
      .withIndex("by_user_day", (q) => q.eq("userId", user.clerkId))
      .order("desc")
      .take(1000);
    return {
      questions: rows.map((r) => ({ id: r.questionId, solved: r.solvedAt !== undefined, ranAt: r.ranAt })),
      days: days.map((d) => d.day),
    };
  },
});

async function solvedSince(ctx: MutationCtx, clerkId: string, time: number) {
  const rows = await ctx.db
    .query("practice")
    .withIndex("by_user_question", (q) => q.eq("userId", clerkId))
    .collect();
  // The tick is written in the same transaction as the day, so allow for the clock rounding.
  return rows.filter((r) => r.solvedAt !== undefined && r.solvedAt >= time - 1000).map((r) => r.questionId);
}

/**
 * Notes a run. The code ran in the caller's browser, so "solved" is their own word for it. That is
 * fine for a private tick, and is why nobody else is shown these numbers.
 */
export const record = mutation({
  args: { questionId: v.string(), language: v.string(), solved: v.boolean(), day: v.string() },
  handler: async (ctx, { questionId, language, solved, day }) => {
    const user = await requireUser(ctx);
    if (!CODING_QUESTIONS.some((q) => q.id === questionId)) fail("Unknown question.");
    if (!LANGUAGES.some((l) => l.id === language && l.runnable)) fail("That language cannot be run.");
    const now = Date.now();

    const row = await ctx.db
      .query("practice")
      .withIndex("by_user_question", (q) => q.eq("userId", user.clerkId).eq("questionId", questionId))
      .unique();
    // A later failed run does not take the tick away.
    const solvedAt = row?.solvedAt ?? (solved ? now : undefined);
    if (row) await ctx.db.patch(row._id, { ranAt: now, solvedAt });
    else await ctx.db.insert("practice", { userId: user.clerkId, questionId, ranAt: now, solvedAt });

    if (!solved) return;
    const today = believableDay(day, now);
    const counted = await ctx.db
      .query("practiceDays")
      .withIndex("by_user_day", (q) => q.eq("userId", user.clerkId).eq("day", today))
      .unique();
    if (!counted) {
      await ctx.db.insert("practiceDays", { userId: user.clerkId, day: today, questionIds: [questionId] });
    } else if (!counted.questionIds?.includes(questionId)) {
      // A day begun before questions were kept starts with the ones first solved in it.
      const before = counted.questionIds ?? (await solvedSince(ctx, user.clerkId, counted._creationTime));
      await ctx.db.patch(counted._id, { questionIds: [...new Set([...before, questionId])] });
    }
  },
});

/** Removes a deleted account's practice, a few files at a time to stay within one transaction. */
export const forget = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const docs = await ctx.db
      .query("docs")
      .withIndex("by_scope_name", (q) => q.eq("scope", practiceScope(clerkId)))
      .take(8);
    for (const doc of docs) {
      const updates = await ctx.db
        .query("docUpdates")
        .withIndex("by_doc_seq", (q) => q.eq("docId", doc._id))
        .collect();
      for (const update of updates) await ctx.db.delete(update._id);
      await ctx.db.delete(doc._id);
    }
    if (docs.length > 0) {
      await ctx.scheduler.runAfter(0, internal.practice.forget, { clerkId });
      return;
    }
    // Drawings, for the same reason a few at a time.
    const shapes = await ctx.db
      .query("boardElements")
      .withIndex("by_board_element", (q) => q.eq("scope", practiceScope(clerkId)))
      .take(100);
    if (shapes.length > 0) {
      for (const shape of shapes) await ctx.db.delete(shape._id);
      await ctx.scheduler.runAfter(0, internal.practice.forget, { clerkId });
      return;
    }
    const sizes = await ctx.db
      .query("boards")
      .withIndex("by_scope_board", (q) => q.eq("scope", practiceScope(clerkId)))
      .collect();
    for (const size of sizes) await ctx.db.delete(size._id);
    const rows = await ctx.db
      .query("practice")
      .withIndex("by_user_question", (q) => q.eq("userId", clerkId))
      .collect();
    const days = await ctx.db
      .query("practiceDays")
      .withIndex("by_user_day", (q) => q.eq("userId", clerkId))
      .collect();
    for (const row of [...rows, ...days]) await ctx.db.delete(row._id);
  },
});
