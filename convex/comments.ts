import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { fail, getUser, requireParticipant, text } from "./lib/auth";

export const add = mutation({
  args: { interviewId: v.id("interviews"), content: v.string(), rating: v.number() },
  handler: async (ctx, { interviewId, content, rating }) => {
    const { user } = await requireParticipant(ctx, interviewId, "interviewer");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) fail("Choose a rating from 1 to 5.");
    await ctx.db.insert("comments", {
      interviewId,
      rating,
      content: text(content, "Feedback", 4000, true),
      interviewerId: user.clerkId,
    });
  },
});

/** Interviewers only. A candidate gets an error, never an empty list that hints at something hidden. */
export const list = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    await requireParticipant(ctx, interviewId, "interviewer");
    const comments = await ctx.db
      .query("comments")
      .withIndex("by_interview_id", (q) => q.eq("interviewId", interviewId))
      .collect();
    return await Promise.all(
      comments.map(async (comment) => {
        const author = await getUser(ctx, comment.interviewerId);
        return {
          _id: comment._id,
          createdAt: comment._creationTime,
          content: comment.content,
          rating: comment.rating,
          author: { name: author?.name ?? "Former interviewer", image: author?.image },
        };
      })
    );
  },
});
