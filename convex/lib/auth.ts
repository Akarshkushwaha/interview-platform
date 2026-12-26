import { ConvexError, v, type Infer } from "convex/values";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type Ctx = QueryCtx | MutationCtx;

export const denied = () => new ConvexError("You do not have access to this.");

export function fail(message: string): never {
  throw new ConvexError(message);
}

export async function requireIdentity(ctx: Ctx) {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) throw new ConvexError("Please sign in.");
  return identity;
}

export async function getUser(ctx: Ctx, clerkId: string) {
  return await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .first();
}

export async function requireUser(ctx: Ctx): Promise<Doc<"users">> {
  const identity = await requireIdentity(ctx);
  const user = await getUser(ctx, identity.subject);
  if (!user) throw new ConvexError("Your account is still being set up. Try again in a moment.");
  return user;
}

export async function requireInterviewer(ctx: Ctx) {
  const user = await requireUser(ctx);
  if (user.role !== "interviewer" || !user.roleChosenAt) {
    throw new ConvexError("Only interviewers can do this.");
  }
  return user;
}

export type Seat = "candidate" | "interviewer";

export function seatOf(interview: Doc<"interviews">, clerkId: string): Seat | null {
  // Checked first, so nobody can be both and read feedback about themselves.
  if (interview.candidateId === clerkId) return "candidate";
  if (interview.interviewerIds.includes(clerkId)) return "interviewer";
  return null;
}

/** A missing interview and a forbidden one fail the same way, so ids cannot be probed. */
export async function requireParticipant(ctx: Ctx, interviewId: Id<"interviews">, seat?: Seat) {
  const user = await requireUser(ctx);
  const interview = await ctx.db.get(interviewId);
  const mySeat = interview && seatOf(interview, user.clerkId);
  if (!interview || !mySeat || (seat && seat !== mySeat)) throw denied();
  if (mySeat === "candidate" && interview.status === "cancelled") throw denied();
  return { user, interview, seat: mySeat };
}

export async function requireAssignment(ctx: Ctx, assignmentId: Id<"assignments">) {
  const user = await requireUser(ctx);
  const assignment = await ctx.db.get(assignmentId);
  if (!assignment) throw denied();
  const isOwner = assignment.ownerId === user.clerkId;
  const isCandidate = !isOwner && assignment.candidateId === user.clerkId;
  if (!isOwner && !isCandidate) throw denied();
  if (isCandidate && assignment.status === "cancelled") throw denied();
  return { user, assignment, isOwner };
}

export const isOpen = (interview: Doc<"interviews">) => interview.status === "upcoming";

export const scopeArg = v.union(
  v.object({ interviewId: v.id("interviews") }),
  v.object({ assignmentId: v.id("assignments") }),
  // Names nobody: practice is always the caller's own.
  v.object({ practice: v.literal(true) })
);
export type Scope = Infer<typeof scopeArg>;

export const interviewScope = (id: Id<"interviews">) => `i:${id}`;
export const assignmentScope = (id: Id<"assignments">) => `a:${id}`;
export const practiceScope = (clerkId: string) => `p:${clerkId}`;

/** Checks access to shared documents and boards, and returns their storage scope. */
export async function requireWorkspace(ctx: Ctx, scope: Scope, mode: "read" | "write") {
  if ("practice" in scope) return practiceScope((await requireUser(ctx)).clerkId);
  if ("interviewId" in scope) {
    const { interview } = await requireParticipant(ctx, scope.interviewId);
    if (interview.status === "cancelled") throw denied();
    if (mode === "write" && !isOpen(interview)) fail("This interview has ended, so it is read-only.");
    return interviewScope(interview._id);
  }
  const { assignment, isOwner } = await requireAssignment(ctx, scope.assignmentId);
  if (isOwner) {
    // Drafts stay private until the candidate hands them in, and are never edited by the reviewer.
    if (mode === "write" || assignment.status !== "submitted") throw denied();
  } else if (mode === "write" && assignment.status !== "assigned") {
    fail("This assignment has been submitted, so it is read-only.");
  }
  return assignmentScope(assignment._id);
}

export function text(value: string, label: string, max: number, required = false) {
  const trimmed = value.trim();
  if (required && !trimmed) fail(`${label} is required.`);
  if (trimmed.length > max) fail(`${label} must be ${max} characters or fewer.`);
  return trimmed;
}

export function link(value: string, label: string) {
  const trimmed = text(value, label, 500);
  if (!trimmed) return undefined;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    fail(`${label} must be a full link starting with https://`);
  }
  // Anything but https (javascript:, data:) would run or load in the browser of whoever clicks it.
  if (url.protocol !== "https:") fail(`${label} must start with https://`);
  return url.toString();
}

export function email(value: string) {
  const normal = value.trim().toLowerCase();
  if (normal.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normal)) {
    fail("Enter a valid email address.");
  }
  return normal;
}

export const newInviteToken = () => (crypto.randomUUID() + crypto.randomUUID()).replaceAll("-", "");

// Keeps one interviewer from burying someone's real invitations.
export const MAX_OPEN_PER_PERSON = 50;
