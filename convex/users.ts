import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation, mutation, query, type MutationCtx } from "./_generated/server";
import { fail, getUser, requireIdentity, requireUser } from "./lib/auth";

interface Profile {
  clerkId: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
}

/**
 * Attach interviews and assignments addressed to this email. Only the caller's own login token
 * gets here: a delayed webhook could still name an address that now belongs to someone else.
 * The invite link stays until they open the work, so an interviewer cannot tell who has an account.
 */
async function claimInvitations(ctx: MutationCtx, clerkId: string, email: string) {
  const interviews = await ctx.db
    .query("interviews")
    .withIndex("by_candidate_email", (q) => q.eq("candidateEmail", email))
    .collect();
  for (const interview of interviews) {
    if (interview.candidateId || interview.interviewerIds.includes(clerkId)) continue;
    await ctx.db.patch(interview._id, { candidateId: clerkId });
  }

  const assignments = await ctx.db
    .query("assignments")
    .withIndex("by_candidate_email", (q) => q.eq("candidateEmail", email))
    .collect();
  for (const assignment of assignments) {
    if (assignment.candidateId || assignment.ownerId === clerkId) continue;
    await ctx.db.patch(assignment._id, { candidateId: clerkId });
  }

  const seats = await ctx.db
    .query("interviewers")
    .withIndex("by_email", (q) => q.eq("email", email))
    .collect();
  for (const seat of seats) {
    if (seat.userId) continue;
    const interview = await ctx.db.get(seat.interviewId);
    if (!interview || interview.candidateId === clerkId) continue;
    await ctx.db.patch(seat._id, { userId: clerkId });
    if (!interview.interviewerIds.includes(clerkId)) {
      await ctx.db.patch(interview._id, { interviewerIds: [...interview.interviewerIds, clerkId] });
    }
  }
}

async function upsertProfile(ctx: MutationCtx, profile: Profile) {
  const email = profile.email.trim().toLowerCase();
  const fields = { ...profile, email, name: profile.name.trim().slice(0, 120) || email.split("@")[0] };
  const existing = await getUser(ctx, profile.clerkId);
  if (!existing) {
    await ctx.db.insert("users", { ...fields, role: "candidate" });
  } else if (
    existing.name !== fields.name ||
    existing.email !== fields.email ||
    existing.image !== fields.image ||
    existing.emailVerified !== fields.emailVerified
  ) {
    await ctx.db.patch(existing._id, fields);
  }
  return fields;
}

/** Creates or refreshes the caller's own record. Everything comes from the login token. */
export const syncMe = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await requireIdentity(ctx);
    const { email, emailVerified } = await upsertProfile(ctx, {
      clerkId: identity.subject,
      name: identity.name ?? "",
      email: identity.email ?? "",
      emailVerified: identity.emailVerified === true,
      image: identity.pictureUrl,
    });
    if (emailVerified && email) await claimInvitations(ctx, identity.subject, email);
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;
    const user = await getUser(ctx, identity.subject);
    if (!user) return null;
    return {
      clerkId: user.clerkId,
      name: user.name,
      email: user.email,
      image: user.image,
      role: user.roleChosenAt ? user.role : null,
    };
  },
});

export const chooseRole = mutation({
  args: { role: v.union(v.literal("candidate"), v.literal("interviewer")) },
  handler: async (ctx, { role }) => {
    const user = await requireUser(ctx);
    if (user.roleChosenAt) fail("Your role is already set and cannot be changed.");
    await ctx.db.patch(user._id, { role, roleChosenAt: Date.now() });
  },
});

export const syncFromWebhook = internalMutation({
  args: {
    clerkId: v.string(),
    name: v.string(),
    email: v.string(),
    emailVerified: v.boolean(),
    image: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    await upsertProfile(ctx, args);
  },
});

export const deleteFromWebhook = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => {
    const user = await getUser(ctx, clerkId);
    if (user) await ctx.db.delete(user._id);
    await ctx.scheduler.runAfter(0, internal.practice.forget, { clerkId });
  },
});
