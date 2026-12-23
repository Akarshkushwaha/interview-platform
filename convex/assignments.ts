import { v } from "convex/values";
import { LANGUAGE_IDS } from "../src/constants";
import type { Doc } from "./_generated/dataModel";
import { mutation, query, type QueryCtx } from "./_generated/server";
import {
  email,
  fail,
  getUser,
  MAX_OPEN_PER_PERSON,
  newInviteToken,
  requireAssignment,
  requireInterviewer,
  requireParticipant,
  requireUser,
  text,
} from "./lib/auth";

const DAY = 24 * 60 * 60 * 1000;

async function present(ctx: QueryCtx, a: Doc<"assignments">, viewer: string) {
  const isOwner = a.ownerId === viewer;
  const [owner, candidate] = await Promise.all([
    getUser(ctx, a.ownerId),
    a.candidateId && (!isOwner || a.candidateAccepted) ? getUser(ctx, a.candidateId) : null,
  ]);
  const submitted = a.status === "submitted";
  const interview = a.interviewId ? await ctx.db.get(a.interviewId) : null;
  // Work in progress stays with the candidate until they submit.
  const showWork = !isOwner || submitted;
  return {
    _id: a._id,
    title: a.title,
    brief: a.brief,
    dueAt: a.dueAt,
    status: a.status,
    language: a.language,
    submittedAt: a.submittedAt,
    late: a.submittedAt !== undefined && a.submittedAt > a.dueAt,
    isOwner,
    ownerName: owner?.name ?? "Interviewer",
    candidateName: candidate?.name ?? a.candidateEmail ?? "Candidate",
    candidateEmail: isOwner ? a.candidateEmail : undefined,
    inviteToken: isOwner ? a.inviteToken : undefined,
    repoUrl: showWork ? a.repoUrl : undefined,
    demoUrl: showWork ? a.demoUrl : undefined,
    summary: showWork ? a.summary : undefined,
    interviewCallId: interview && interview.status !== "cancelled" ? interview.streamCallId : undefined,
  };
}

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const [owned, given] = await Promise.all([
      ctx.db.query("assignments").withIndex("by_owner", (q) => q.eq("ownerId", user.clerkId)).order("desc").take(200),
      ctx.db.query("assignments").withIndex("by_candidate_id", (q) => q.eq("candidateId", user.clerkId)).order("desc").take(200),
    ]);
    const visible = [...owned, ...given.filter((a) => a.status !== "cancelled")];
    return await Promise.all(visible.map((a) => present(ctx, a, user.clerkId)));
  },
});

export const get = query({
  args: { assignmentId: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    const id = ctx.db.normalizeId("assignments", args.assignmentId);
    const a = id && (await ctx.db.get(id));
    if (!a) return null;
    const isOwner = a.ownerId === user.clerkId;
    if (!isOwner && (a.candidateId !== user.clerkId || a.status === "cancelled")) return null;
    return await present(ctx, a, user.clerkId);
  },
});

export const create = mutation({
  args: { title: v.string(), brief: v.string(), candidateEmail: v.string(), dueAt: v.number() },
  handler: async (ctx, args) => {
    const owner = await requireInterviewer(ctx);
    const candidateEmail = email(args.candidateEmail);
    if (candidateEmail === owner.email) fail("You cannot assign work to yourself.");
    if (!(args.dueAt > Date.now())) fail("Pick a deadline in the future.");
    if (args.dueAt > Date.now() + 180 * DAY) fail("Pick a deadline within six months.");
    const given = await ctx.db
      .query("assignments")
      .withIndex("by_candidate_email", (q) => q.eq("candidateEmail", candidateEmail))
      .order("desc")
      .take(500);
    if (given.filter((a) => a.ownerId === owner.clerkId && a.status === "assigned").length >= MAX_OPEN_PER_PERSON) {
      fail("This person already has too many open assignments from you.");
    }
    return await ctx.db.insert("assignments", {
      title: text(args.title, "Title", 120, true),
      brief: text(args.brief, "Brief", 10_000, true),
      ownerId: owner.clerkId,
      candidateEmail,
      inviteToken: newInviteToken(),
      dueAt: args.dueAt,
      status: "assigned",
      language: "javascript",
    });
  },
});

export const markOpened = mutation({
  args: { assignmentId: v.id("assignments") },
  handler: async (ctx, { assignmentId }) => {
    const { assignment, isOwner } = await requireAssignment(ctx, assignmentId);
    if (!isOwner && !assignment.candidateAccepted) {
      await ctx.db.patch(assignmentId, { candidateAccepted: true, inviteToken: undefined });
    }
  },
});

function link(value: string, label: string) {
  const trimmed = text(value, label, 500);
  if (!trimmed) return undefined;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    fail(`${label} must be a full link starting with https://`);
  }
  // Anything but https (javascript:, data:) would run or load in the reviewer's browser.
  if (url.protocol !== "https:") fail(`${label} must start with https://`);
  return url.toString();
}

const work = { repoUrl: v.string(), demoUrl: v.string(), summary: v.string(), language: v.string() };

function checkWork(args: { repoUrl: string; demoUrl: string; summary: string; language: string }) {
  if (!(LANGUAGE_IDS as readonly string[]).includes(args.language)) fail("Unknown language.");
  return {
    repoUrl: link(args.repoUrl, "Repository link"),
    demoUrl: link(args.demoUrl, "Demo link"),
    summary: text(args.summary, "Summary", 5000) || undefined,
    language: args.language,
  };
}

export const save = mutation({
  args: { assignmentId: v.id("assignments"), ...work },
  handler: async (ctx, { assignmentId, ...args }) => {
    const { assignment, isOwner } = await requireAssignment(ctx, assignmentId);
    if (isOwner) fail("Only the candidate can edit this work.");
    if (assignment.status !== "assigned") fail("This assignment has already been submitted.");
    await ctx.db.patch(assignmentId, checkWork(args));
  },
});

export const submit = mutation({
  args: { assignmentId: v.id("assignments"), ...work },
  handler: async (ctx, { assignmentId, ...args }) => {
    const { assignment, isOwner } = await requireAssignment(ctx, assignmentId);
    if (isOwner) fail("Only the candidate can submit this work.");
    if (assignment.status !== "assigned") fail("This assignment has already been submitted.");
    await ctx.db.patch(assignmentId, { ...checkWork(args), status: "submitted", submittedAt: Date.now() });
  },
});

export const cancel = mutation({
  args: { assignmentId: v.id("assignments") },
  handler: async (ctx, { assignmentId }) => {
    const { assignment, isOwner } = await requireAssignment(ctx, assignmentId);
    if (!isOwner) fail("Only the interviewer can withdraw this.");
    if (assignment.status !== "assigned") fail("Submitted work cannot be withdrawn.");
    await ctx.db.patch(assignmentId, { status: "cancelled", inviteToken: undefined });
  },
});

export const extend = mutation({
  args: { assignmentId: v.id("assignments"), dueAt: v.number() },
  handler: async (ctx, { assignmentId, dueAt }) => {
    const { assignment, isOwner } = await requireAssignment(ctx, assignmentId);
    if (!isOwner) fail("Only the interviewer can change the deadline.");
    if (assignment.status !== "assigned") fail("This assignment is closed.");
    if (!(dueAt > Date.now()) || dueAt > Date.now() + 180 * DAY) fail("Pick a deadline within the next six months.");
    await ctx.db.patch(assignmentId, { dueAt });
  },
});

export const getReview = query({
  args: { assignmentId: v.id("assignments") },
  handler: async (ctx, { assignmentId }) => {
    const { isOwner } = await requireAssignment(ctx, assignmentId);
    if (!isOwner) fail("You do not have access to this.");
    const review = await ctx.db
      .query("assignmentReviews")
      .withIndex("by_assignment", (q) => q.eq("assignmentId", assignmentId))
      .unique();
    return review && { score: review.score, notes: review.notes, updatedAt: review.updatedAt };
  },
});

export const saveReview = mutation({
  args: { assignmentId: v.id("assignments"), score: v.number(), notes: v.string() },
  handler: async (ctx, { assignmentId, score, notes }) => {
    const { assignment, isOwner, user } = await requireAssignment(ctx, assignmentId);
    if (!isOwner) fail("You do not have access to this.");
    if (assignment.status !== "submitted") fail("Wait for the candidate to submit first.");
    if (!Number.isInteger(score) || score < 1 || score > 5) fail("Choose a score from 1 to 5.");
    const fields = {
      assignmentId,
      reviewerId: user.clerkId,
      score,
      notes: text(notes, "Notes", 10_000),
      updatedAt: Date.now(),
    };
    const review = await ctx.db
      .query("assignmentReviews")
      .withIndex("by_assignment", (q) => q.eq("assignmentId", assignmentId))
      .unique();
    if (review) await ctx.db.patch(review._id, fields);
    else await ctx.db.insert("assignmentReviews", fields);
  },
});

/** The task behind an interview. Open to everyone on that interview, co-interviewers included. */
export const forInterview = query({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    const { interview } = await requireParticipant(ctx, interviewId);
    const a = interview.assignmentId && (await ctx.db.get(interview.assignmentId));
    if (!a) return null;
    return {
      title: a.title,
      brief: a.brief,
      repoUrl: a.repoUrl,
      demoUrl: a.demoUrl,
      summary: a.summary,
      submittedAt: a.submittedAt,
      late: a.submittedAt !== undefined && a.submittedAt > a.dueAt,
    };
  },
});
