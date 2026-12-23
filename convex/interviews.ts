import { v } from "convex/values";
import { CODING_QUESTIONS, DESIGN_PROMPTS } from "../src/constants";
import type { Doc, Id } from "./_generated/dataModel";
import { internalMutation, mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import {
  assignmentScope,
  denied,
  email,
  fail,
  getUser,
  interviewScope,
  isOpen,
  MAX_OPEN_PER_PERSON,
  newInviteToken,
  requireInterviewer,
  requireParticipant,
  requireUser,
  seatOf,
  text,
} from "./lib/auth";

const HOUR = 60 * 60 * 1000;
const MAX_LISTED = 200;

interface Person {
  id: string | null;
  name: string;
  image?: string;
}

/**
 * The only place other people's details leave the database. Someone who has not opened the
 * interview yet appears as the email they were invited by, so typing an address reveals nothing.
 */
async function people(ctx: QueryCtx, interview: Doc<"interviews">, viewer: string) {
  const viewerSeat = seatOf(interview, viewer);
  const seats = await ctx.db
    .query("interviewers")
    .withIndex("by_interview", (q) => q.eq("interviewId", interview._id))
    .collect();

  const describe = async (id: string, fallback: string): Promise<Person> => {
    const accepted = !interview.acceptedIds || interview.acceptedIds.includes(id) || id === viewer;
    const user = accepted ? await getUser(ctx, id) : null;
    return { id: accepted ? id : null, name: user?.name ?? fallback, image: user?.image };
  };

  const interviewers: Person[] = [];
  for (const id of interview.interviewerIds) {
    const invited = seats.find((s) => s.userId === id)?.email;
    interviewers.push(await describe(id, (viewerSeat === "interviewer" && invited) || "Interviewer"));
  }
  if (viewerSeat === "interviewer") {
    for (const seat of seats) if (!seat.userId && seat.email) interviewers.push({ id: null, name: seat.email });
  }

  const waiting = (viewerSeat === "interviewer" && interview.candidateEmail) || "Candidate";
  const candidate: Person | null = interview.candidateId
    ? await describe(interview.candidateId, waiting)
    : interview.candidateEmail
      ? { id: null, name: waiting }
      : null;
  return { candidate, interviewers };
}

/** What a participant may see. Candidates never receive the decision, the emails or the invite. */
async function present(ctx: QueryCtx, interview: Doc<"interviews">, viewer: string) {
  const seat = seatOf(interview, viewer);
  const decided = interview.status === "succeeded" || interview.status === "failed";
  return {
    _id: interview._id,
    title: interview.title,
    description: interview.description,
    kind: interview.kind ?? "scheduled",
    startTime: interview.startTime,
    durationMinutes: interview.durationMinutes ?? 60,
    endTime: interview.endTime,
    status: seat === "candidate" && decided ? "completed" : interview.status,
    streamCallId: interview.streamCallId,
    seat,
    hasAssignment: !!interview.assignmentId,
    inviteToken: seat === "interviewer" ? interview.inviteToken : undefined,
    candidateEmail: seat === "interviewer" ? interview.candidateEmail : undefined,
    ...(await people(ctx, interview, viewer)),
  };
}

export const listMine = query({
  args: {},
  handler: async (ctx) => {
    const user = await requireUser(ctx);
    const asCandidate = await ctx.db
      .query("interviews")
      .withIndex("by_candidate_id", (q) => q.eq("candidateId", user.clerkId))
      .order("desc")
      .take(MAX_LISTED);
    const seats = await ctx.db
      .query("interviewers")
      .withIndex("by_user", (q) => q.eq("userId", user.clerkId))
      .order("desc")
      .take(MAX_LISTED);
    const asInterviewer = await Promise.all(seats.map((s) => ctx.db.get(s.interviewId)));

    const mine = new Map<string, Doc<"interviews">>();
    for (const interview of [...asCandidate, ...asInterviewer]) {
      if (interview && seatOf(interview, user.clerkId)) mine.set(interview._id, interview);
    }
    const sorted = [...mine.values()].sort((a, b) => a.startTime - b.startTime);
    return await Promise.all(sorted.map((interview) => present(ctx, interview, user.clerkId)));
  },
});

/** Returns null rather than throwing, so a bad link can show a friendly page. */
export const getByCallId = query({
  args: { streamCallId: v.string() },
  handler: async (ctx, { streamCallId }) => {
    const user = await requireUser(ctx);
    const interview = await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
      .first();
    if (!interview || !seatOf(interview, user.clerkId)) return null;
    return await present(ctx, interview, user.clerkId);
  },
});

/** Used by the Next.js server before it touches the video call. */
export const callAccess = query({
  args: { streamCallId: v.string() },
  handler: async (ctx, { streamCallId }) => {
    const user = await requireUser(ctx);
    const interview = await ctx.db
      .query("interviews")
      .withIndex("by_stream_call_id", (q) => q.eq("streamCallId", streamCallId))
      .first();
    const seat = interview && seatOf(interview, user.clerkId);
    if (!interview || !seat) return null;
    return {
      seat,
      open: isOpen(interview),
      callType: interview.callType ?? "default",
      title: interview.title,
      startTime: interview.startTime,
      name: user.name,
      image: user.image,
    };
  },
});

async function addInterviewers(ctx: MutationCtx, interviewId: Id<"interviews">, host: Doc<"users">, emails: string[]) {
  const interview = (await ctx.db.get(interviewId))!;
  const seats = await ctx.db
    .query("interviewers")
    .withIndex("by_interview", (q) => q.eq("interviewId", interviewId))
    .collect();
  let count = seats.length;
  const taken = new Set([host.email, interview.candidateEmail, ...seats.map((s) => s.email)]);

  for (const address of new Set(emails.map(email))) {
    if (address === interview.candidateEmail) fail("The candidate cannot also be an interviewer.");
    if (taken.has(address)) continue;
    // The seat is taken when that person next signs in and proves the address.
    await ctx.db.insert("interviewers", { interviewId, email: address });
    taken.add(address);
    count++;
  }
  if (count > 6) fail("An interview can have up to 6 interviewers.");
}

function checkTime(startTime: number, durationMinutes: number) {
  if (!Number.isFinite(startTime) || startTime < Date.now() - 5 * 60 * 1000) {
    fail("Pick a time in the future.");
  }
  if (startTime > Date.now() + 366 * 24 * HOUR) fail("Pick a time within the next year.");
  if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 240) {
    fail("The length must be between 15 minutes and 4 hours.");
  }
}

async function copyWorkspace(ctx: MutationCtx, from: string, to: string) {
  const docs = await ctx.db
    .query("docs")
    .withIndex("by_scope_name", (q) => q.eq("scope", from))
    .collect();
  for (const doc of docs) {
    const docId = await ctx.db.insert("docs", {
      scope: to,
      name: doc.name,
      seq: doc.seq,
      snapshot: doc.snapshot,
      snapshotSeq: doc.snapshotSeq,
    });
    const updates = await ctx.db
      .query("docUpdates")
      .withIndex("by_doc_seq", (q) => q.eq("docId", doc._id))
      .collect();
    for (const u of updates) await ctx.db.insert("docUpdates", { docId, seq: u.seq, update: u.update });
  }
  const elements = await ctx.db
    .query("boardElements")
    .withIndex("by_board_element", (q) => q.eq("scope", from))
    .collect();
  for (const { _id, _creationTime, ...element } of elements) {
    await ctx.db.insert("boardElements", { ...element, scope: to });
  }
}

async function createInterview(
  ctx: MutationCtx,
  host: Doc<"users">,
  fields: Pick<Doc<"interviews">, "title" | "startTime" | "kind"> & Partial<Doc<"interviews">>
) {
  const interviewId = await ctx.db.insert("interviews", {
    status: "upcoming",
    streamCallId: crypto.randomUUID(),
    callType: "interview",
    createdBy: host.clerkId,
    interviewerIds: [host.clerkId],
    acceptedIds: [host.clerkId],
    ...fields,
  });
  await ctx.db.insert("interviewers", { interviewId, userId: host.clerkId });
  await ctx.db.insert("rooms", {
    interviewId,
    stage: fields.assignmentId ? "assignment" : "code",
    questionId: CODING_QUESTIONS[0].id,
    language: "javascript",
    designPromptId: DESIGN_PROMPTS[0].id,
    timerMinutes: 30,
  });
  return interviewId;
}

export const schedule = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    startTime: v.number(),
    durationMinutes: v.number(),
    candidateEmail: v.string(),
    interviewerEmails: v.array(v.string()),
    assignmentId: v.optional(v.id("assignments")),
  },
  handler: async (ctx, args) => {
    const host = await requireInterviewer(ctx);
    checkTime(args.startTime, args.durationMinutes);
    if (args.interviewerEmails.length > 10) fail("That is too many interviewers.");

    let candidateId: string | undefined;
    let candidateEmail: string | undefined;
    let assignment: Doc<"assignments"> | null = null;

    if (args.assignmentId) {
      assignment = await ctx.db.get(args.assignmentId);
      if (!assignment || assignment.ownerId !== host.clerkId) throw denied();
      if (assignment.status !== "submitted") fail("Wait for the candidate to submit first.");
      if (assignment.interviewId) {
        const earlier = await ctx.db.get(assignment.interviewId);
        if (earlier && earlier.status !== "cancelled") fail("An interview on this assignment already exists.");
      }
      // The person who did the work is the person interviewed.
      candidateId = assignment.candidateId;
      candidateEmail = assignment.candidateEmail;
    } else {
      candidateEmail = email(args.candidateEmail);
      if (candidateEmail === host.email) fail("You cannot interview yourself.");
      // No account lookup here. It would tell the interviewer who has one, and could hand the
      // interview to a previous owner of the address. It is claimed in users.syncMe instead.
      const booked = await ctx.db
        .query("interviews")
        .withIndex("by_candidate_email", (q) => q.eq("candidateEmail", candidateEmail))
        .order("desc")
        .take(500);
      if (booked.filter((i) => i.createdBy === host.clerkId && isOpen(i)).length >= MAX_OPEN_PER_PERSON) {
        fail("You already have too many open interviews with this person.");
      }
    }

    const interviewId = await createInterview(ctx, host, {
      title: text(args.title, "Title", 120, true),
      description: text(args.description, "Description", 2000) || undefined,
      kind: "scheduled",
      startTime: args.startTime,
      durationMinutes: args.durationMinutes,
      candidateId,
      candidateEmail,
      inviteToken: candidateId ? undefined : newInviteToken(),
      assignmentId: args.assignmentId,
    });
    await addInterviewers(ctx, interviewId, host, args.interviewerEmails);

    if (assignment) {
      await copyWorkspace(ctx, assignmentScope(assignment._id), interviewScope(interviewId));
      await ctx.db.patch(assignment._id, { interviewId });
    }
    return interviewId;
  },
});

export const startInstant = mutation({
  args: {},
  handler: async (ctx) => {
    const host = await requireInterviewer(ctx);
    const interviewId = await createInterview(ctx, host, {
      title: "Instant interview",
      kind: "instant",
      startTime: Date.now(),
      durationMinutes: 60,
      inviteToken: newInviteToken(),
    });
    return (await ctx.db.get(interviewId))!.streamCallId;
  },
});

export const reschedule = mutation({
  args: {
    interviewId: v.id("interviews"),
    title: v.string(),
    description: v.string(),
    startTime: v.number(),
    durationMinutes: v.number(),
  },
  handler: async (ctx, args) => {
    const { interview } = await requireParticipant(ctx, args.interviewId, "interviewer");
    if (!isOpen(interview)) fail("This interview is closed and cannot be changed.");
    if (args.startTime !== interview.startTime) checkTime(args.startTime, args.durationMinutes);
    else checkTime(Date.now(), args.durationMinutes);
    await ctx.db.patch(interview._id, {
      title: text(args.title, "Title", 120, true),
      description: text(args.description, "Description", 2000) || undefined,
      startTime: args.startTime,
      durationMinutes: args.durationMinutes,
    });
  },
});

const NEXT_STATUS: Record<string, string[]> = {
  upcoming: ["completed", "cancelled"],
  completed: ["succeeded", "failed"],
  succeeded: ["failed"],
  failed: ["succeeded"],
};

export const setStatus = mutation({
  args: {
    interviewId: v.id("interviews"),
    status: v.union(
      v.literal("completed"),
      v.literal("cancelled"),
      v.literal("succeeded"),
      v.literal("failed")
    ),
  },
  handler: async (ctx, { interviewId, status }) => {
    const { interview } = await requireParticipant(ctx, interviewId, "interviewer");
    if (interview.status === status) return;
    if (!NEXT_STATUS[interview.status]?.includes(status)) {
      fail(`An interview that is ${interview.status} cannot become ${status}.`);
    }
    await ctx.db.patch(interviewId, {
      status,
      ...(status === "completed" ? { endTime: Date.now() } : {}),
      ...(status === "completed" || status === "cancelled" ? { inviteToken: undefined } : {}),
    });
  },
});

/** Marks that the caller has opened the interview, which is when others see their name and photo. */
export const markOpened = mutation({
  args: { interviewId: v.id("interviews") },
  handler: async (ctx, { interviewId }) => {
    const { interview, user } = await requireParticipant(ctx, interviewId);
    if (!interview.acceptedIds || interview.acceptedIds.includes(user.clerkId)) return;
    await ctx.db.patch(interviewId, {
      acceptedIds: [...interview.acceptedIds, user.clerkId],
      ...(interview.candidateId === user.clerkId ? { inviteToken: undefined } : {}),
    });
  },
});

/** Single use: the first person to accept takes the candidate seat and the link stops working. */
export const acceptInvite = mutation({
  args: { token: v.string() },
  handler: async (ctx, { token }) => {
    const user = await requireUser(ctx);
    if (token.length < 32) fail("This invite link is not valid.");

    const interview = await ctx.db
      .query("interviews")
      .withIndex("by_invite_token", (q) => q.eq("inviteToken", token))
      .first();
    if (interview) {
      if (interview.interviewerIds.includes(user.clerkId)) {
        fail("You are an interviewer here. Send this link to your candidate.");
      }
      const claimed = interview.candidateId && interview.candidateId !== user.clerkId;
      if (claimed || !isOpen(interview)) fail("This invite link has already been used.");
      await ctx.db.patch(interview._id, {
        candidateId: user.clerkId,
        inviteToken: undefined,
        acceptedIds: [...(interview.acceptedIds ?? []), user.clerkId],
      });
      return { kind: "interview" as const, id: interview.streamCallId };
    }

    const assignment = await ctx.db
      .query("assignments")
      .withIndex("by_invite_token", (q) => q.eq("inviteToken", token))
      .first();
    if (assignment) {
      if (assignment.ownerId === user.clerkId) fail("You set this assignment. Send this link to your candidate.");
      const claimed = assignment.candidateId && assignment.candidateId !== user.clerkId;
      if (claimed || assignment.status !== "assigned") fail("This invite link has already been used.");
      await ctx.db.patch(assignment._id, {
        candidateId: user.clerkId,
        candidateAccepted: true,
        inviteToken: undefined,
      });
      return { kind: "assignment" as const, id: assignment._id };
    }
    fail("This invite link is not valid, or it has already been used.");
  },
});

/** One-off: gives interviews from the first release their lookup rows. Safe to run again. */
export const backfillInterviewers = internalMutation({
  args: {},
  handler: async (ctx) => {
    let added = 0;
    for (const interview of await ctx.db.query("interviews").collect()) {
      const seats = await ctx.db
        .query("interviewers")
        .withIndex("by_interview", (q) => q.eq("interviewId", interview._id))
        .collect();
      for (const userId of interview.interviewerIds) {
        if (seats.some((s) => s.userId === userId)) continue;
        await ctx.db.insert("interviewers", { interviewId: interview._id, userId });
        added++;
      }
    }
    return { added };
  },
});
