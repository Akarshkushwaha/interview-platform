import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const aboutFields = v.object({
  headline: v.optional(v.string()),
  location: v.optional(v.string()),
  bio: v.optional(v.string()),
  linkedin: v.optional(v.string()),
  github: v.optional(v.string()),
  website: v.optional(v.string()),
});

// Fields added after the first release are optional so older records stay valid.
export default defineSchema({
  users: defineTable({
    name: v.string(),
    email: v.string(),
    emailVerified: v.optional(v.boolean()),
    image: v.optional(v.string()),
    role: v.union(v.literal("candidate"), v.literal("interviewer")),
    // Unset until the person picks a role on the welcome page. Once set, the role is locked.
    roleChosenAt: v.optional(v.number()),
    clerkId: v.string(),
    // What the person writes about themselves. Only they are shown it.
    about: v.optional(aboutFields),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  interviews: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    kind: v.optional(v.union(v.literal("scheduled"), v.literal("instant"))),
    startTime: v.number(),
    durationMinutes: v.optional(v.number()),
    endTime: v.optional(v.number()),
    status: v.string(),
    streamCallId: v.string(),
    // Calls made before the "interview" call type existed live under "default".
    callType: v.optional(v.string()),
    createdBy: v.optional(v.string()),
    candidateId: v.optional(v.string()),
    candidateEmail: v.optional(v.string()),
    interviewerIds: v.array(v.string()),
    // People who have opened the interview. Until then others see only the email they were invited by.
    acceptedIds: v.optional(v.array(v.string())),
    inviteToken: v.optional(v.string()),
    assignmentId: v.optional(v.id("assignments")),
  })
    .index("by_candidate_id", ["candidateId"])
    .index("by_candidate_email", ["candidateEmail"])
    .index("by_invite_token", ["inviteToken"])
    .index("by_stream_call_id", ["streamCallId"]),

  // Lookup table so an interviewer's interviews can be found by index.
  interviewers: defineTable({
    interviewId: v.id("interviews"),
    userId: v.optional(v.string()),
    email: v.optional(v.string()),
  })
    .index("by_user", ["userId"])
    .index("by_email", ["email"])
    .index("by_interview", ["interviewId"]),

  comments: defineTable({
    content: v.string(),
    rating: v.number(),
    interviewerId: v.string(),
    interviewId: v.id("interviews"),
  }).index("by_interview_id", ["interviewId"]),

  notes: defineTable({
    interviewId: v.id("interviews"),
    userId: v.string(),
    content: v.string(),
    updatedAt: v.number(),
  }).index("by_interview_user", ["interviewId", "userId"]),

  // Shared state of a live room: what everyone is looking at.
  rooms: defineTable({
    interviewId: v.id("interviews"),
    stage: v.union(v.literal("code"), v.literal("design"), v.literal("assignment")),
    questionId: v.string(),
    language: v.string(),
    designPromptId: v.string(),
    timerMinutes: v.number(),
    timerEndsAt: v.optional(v.number()),
    timerRemainingMs: v.optional(v.number()),
  }).index("by_interview", ["interviewId"]),

  // Shared text documents. `scope` is "i:<interviewId>", "a:<assignmentId>" or "p:<userId>".
  docs: defineTable({
    scope: v.string(),
    name: v.string(),
    seq: v.number(),
    snapshot: v.bytes(),
    snapshotSeq: v.number(),
  }).index("by_scope_name", ["scope", "name"]),

  docUpdates: defineTable({
    docId: v.id("docs"),
    seq: v.number(),
    update: v.bytes(),
  }).index("by_doc_seq", ["docId", "seq"]),

  boardElements: defineTable({
    scope: v.string(),
    board: v.string(),
    elementId: v.string(),
    version: v.number(),
    versionNonce: v.number(),
    data: v.string(),
  }).index("by_board_element", ["scope", "board", "elementId"]),

  // How much each board holds, so one person cannot fill it until it no longer opens.
  boards: defineTable({
    scope: v.string(),
    board: v.string(),
    shapes: v.number(),
    bytes: v.number(),
  }).index("by_scope_board", ["scope", "board"]),

  presence: defineTable({
    interviewId: v.id("interviews"),
    userId: v.string(),
    session: v.string(),
    awareness: v.optional(v.bytes()),
    doc: v.optional(v.string()),
    seenAt: v.number(),
  })
    .index("by_interview", ["interviewId"])
    .index("by_interview_session", ["interviewId", "session"]),

  runs: defineTable({
    interviewId: v.id("interviews"),
    userId: v.string(),
    doc: v.string(),
    result: v.string(),
  }).index("by_interview_doc", ["interviewId", "doc"]),

  assignments: defineTable({
    title: v.string(),
    brief: v.string(),
    ownerId: v.string(),
    candidateId: v.optional(v.string()),
    candidateEmail: v.optional(v.string()),
    candidateAccepted: v.optional(v.boolean()),
    inviteToken: v.optional(v.string()),
    dueAt: v.number(),
    status: v.union(v.literal("assigned"), v.literal("submitted"), v.literal("cancelled")),
    language: v.string(),
    repoUrl: v.optional(v.string()),
    demoUrl: v.optional(v.string()),
    summary: v.optional(v.string()),
    submittedAt: v.optional(v.number()),
    interviewId: v.optional(v.id("interviews")),
  })
    .index("by_owner", ["ownerId"])
    .index("by_candidate_id", ["candidateId"])
    .index("by_candidate_email", ["candidateEmail"])
    .index("by_invite_token", ["inviteToken"]),

  // Kept apart from assignments so a candidate query can never return it by accident.
  assignmentReviews: defineTable({
    assignmentId: v.id("assignments"),
    reviewerId: v.string(),
    score: v.number(),
    notes: v.string(),
    updatedAt: v.number(),
  }).index("by_assignment", ["assignmentId"]),

  // Solving alone. One row per person and question they have run; only that person can read it.
  practice: defineTable({
    userId: v.string(),
    questionId: v.string(),
    ranAt: v.number(),
    solvedAt: v.optional(v.number()),
  }).index("by_user_question", ["userId", "questionId"]),

  // Days, as "YYYY-MM-DD" where the person was, on which they solved something.
  practiceDays: defineTable({
    userId: v.string(),
    day: v.string(),
    // Which questions passed that day. Missing on days from before this was kept.
    questionIds: v.optional(v.array(v.string())),
  }).index("by_user_day", ["userId", "day"]),
});
