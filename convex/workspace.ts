import { v } from "convex/values";
import * as Y from "yjs";
import { BOARD_NAMES, isBoardName, starterFor } from "../src/constants";
import { cleanShape } from "../src/lib/shapes";
import { mutation, query, type MutationCtx, type QueryCtx } from "./_generated/server";
import { denied, fail, requireParticipant, requireWorkspace, type Scope, scopeArg } from "./lib/auth";

// Room for a whole document, because a browser sends everything again after a refused save.
const MAX_UPDATE_BYTES = 260_000;
// Small enough that every file of an interview can be read in one go.
const MAX_DOC_BYTES = 250_000;
const COMPACT_AFTER = 40;
const COMPACT_BYTES = 400_000;
const MAX_ELEMENTS = 1500;
const MAX_ELEMENT_CHARS = 60_000;
const MAX_BOARD_BYTES = 2_000_000;
const MAX_VERSION_JUMP = 100_000;

const bytes = (buffer: ArrayBuffer) => new Uint8Array(buffer);
const buffer = (array: Uint8Array) => array.slice().buffer as ArrayBuffer;

function starterSnapshot(starter: string) {
  const doc = new Y.Doc();
  doc.clientID = 1;
  if (starter) doc.getText("text").insert(0, starter);
  return buffer(Y.encodeStateAsUpdate(doc));
}

/** The rules for one file, on top of the rules for the place it is in. */
async function requireDoc(ctx: QueryCtx | MutationCtx, scope: Scope, name: string, mode: "read" | "write") {
  const place = await requireWorkspace(ctx, scope, mode);
  if ("practice" in scope && !name.startsWith("code:") && !name.startsWith("notes:")) throw denied();
  if (name.startsWith("question:")) {
    // Questions exist only in interviews. The candidate reads them, and cannot reword them.
    if (!("interviewId" in scope)) throw denied();
    if (mode === "write") await requireParticipant(ctx, scope.interviewId, "interviewer");
  }
  return place;
}

/** Practice has a board for each design problem, and none for assignments. */
const isBoardFor = (scope: Scope, board: string) =>
  isBoardName(board) && (!("practice" in scope) || board.startsWith("design:"));

/** Creates the document with its starter code the first time anyone opens it. */
export const openDoc = mutation({
  args: { scope: scopeArg, name: v.string() },
  handler: async (ctx, args) => {
    const scope = await requireDoc(ctx, args.scope, args.name, "read");
    const starter = starterFor(args.name);
    if (starter === null) throw denied();
    const existing = await ctx.db
      .query("docs")
      .withIndex("by_scope_name", (q) => q.eq("scope", scope).eq("name", args.name))
      .unique();
    if (existing) return;
    await requireDoc(ctx, args.scope, args.name, "write");
    await ctx.db.insert("docs", {
      scope,
      name: args.name,
      seq: 0,
      snapshot: starterSnapshot(starter),
      snapshotSeq: 0,
    });
  },
});

export const pullDoc = query({
  args: { scope: scopeArg, name: v.string() },
  handler: async (ctx, args) => {
    const scope = await requireDoc(ctx, args.scope, args.name, "read");
    const doc = await ctx.db
      .query("docs")
      .withIndex("by_scope_name", (q) => q.eq("scope", scope).eq("name", args.name))
      .unique();
    if (!doc) return null;
    const updates = await ctx.db
      .query("docUpdates")
      .withIndex("by_doc_seq", (q) => q.eq("docId", doc._id).gt("seq", doc.snapshotSeq))
      .collect();
    return { snapshotSeq: doc.snapshotSeq, snapshot: doc.snapshot, updates: updates.map((u) => u.update) };
  },
});

/** Puts the parts together the way a browser would. One unreadable edit would break the file for everyone. */
function rebuild(parts: Uint8Array[]) {
  const doc = new Y.Doc();
  let clean = false;
  try {
    for (const part of parts) Y.applyUpdate(doc, part);
    const text = doc.getText("text");
    const plain =
      Object.keys(text.getAttributes()).length === 0 &&
      text
        .toDelta()
        .every((op: { insert?: unknown; attributes?: unknown }) => typeof op.insert === "string" && !op.attributes);
    clean = plain && doc.share.size === 1 && !doc.store.pendingStructs && !doc.store.pendingDs;
  } catch {
    // Reported below.
  }
  if (!clean) fail("That change could not be read.");
  const state = Y.encodeStateAsUpdate(doc);
  if (state.byteLength > MAX_DOC_BYTES) fail("This document is too large to save.");
  return state;
}

export const pushDoc = mutation({
  args: { scope: scopeArg, name: v.string(), update: v.bytes() },
  handler: async (ctx, args) => {
    const scope = await requireDoc(ctx, args.scope, args.name, "write");
    if (args.update.byteLength > MAX_UPDATE_BYTES) fail("That change is too large.");
    const doc = await ctx.db
      .query("docs")
      .withIndex("by_scope_name", (q) => q.eq("scope", scope).eq("name", args.name))
      .unique();
    if (!doc) throw denied();
    const waiting = await ctx.db
      .query("docUpdates")
      .withIndex("by_doc_seq", (q) => q.eq("docId", doc._id))
      .collect();
    const state = rebuild([bytes(doc.snapshot), ...waiting.map((u) => bytes(u.update)), bytes(args.update)]);
    const seq = doc.seq + 1;
    const size = waiting.reduce((sum, u) => sum + u.update.byteLength, args.update.byteLength);
    if (seq - doc.snapshotSeq >= COMPACT_AFTER || size > COMPACT_BYTES) {
      await ctx.db.patch(doc._id, { snapshot: buffer(state), snapshotSeq: seq, seq });
      for (const u of waiting) await ctx.db.delete(u._id);
    } else {
      await ctx.db.insert("docUpdates", { docId: doc._id, seq, update: args.update });
      await ctx.db.patch(doc._id, { seq });
    }
  },
});

export const pullBoard = query({
  args: { scope: scopeArg, board: v.string() },
  handler: async (ctx, args) => {
    const scope = await requireWorkspace(ctx, args.scope, "read");
    if (!isBoardFor(args.scope, args.board)) throw denied();
    const rows = await ctx.db
      .query("boardElements")
      .withIndex("by_board_element", (q) => q.eq("scope", scope).eq("board", args.board))
      .collect();
    return rows.map((r) => r.data);
  },
});

const byteLength = (value: string) => new TextEncoder().encode(value).byteLength;

function readShape(data: string) {
  try {
    return cleanShape(JSON.parse(data));
  } catch {
    return null;
  }
}

/** Highest version of each shape wins; ties go to the lower nonce, matching Excalidraw's own rule. */
export const pushBoard = mutation({
  args: {
    scope: scopeArg,
    board: v.string(),
    elements: v.array(
      v.object({ id: v.string(), version: v.number(), versionNonce: v.number(), data: v.string() })
    ),
  },
  handler: async (ctx, args) => {
    const scope = await requireWorkspace(ctx, args.scope, "write");
    if (!isBoardFor(args.scope, args.board)) throw denied();
    if (args.elements.length > 400) fail("That is too many shapes at once.");

    let size = await ctx.db
      .query("boards")
      .withIndex("by_scope_board", (q) => q.eq("scope", scope).eq("board", args.board))
      .unique();
    if (!size) {
      const rows = await ctx.db
        .query("boardElements")
        .withIndex("by_board_element", (q) => q.eq("scope", scope).eq("board", args.board))
        .collect();
      const id = await ctx.db.insert("boards", {
        scope,
        board: args.board,
        shapes: rows.length,
        bytes: rows.reduce((sum, r) => sum + byteLength(r.data), 0),
      });
      size = (await ctx.db.get(id))!;
    }

    let { shapes, bytes: total } = size;
    for (const { id, version, versionNonce, data } of args.elements) {
      if (data.length > MAX_ELEMENT_CHARS || id.length > 100) fail("One of the shapes is too large.");
      const shape = readShape(data);
      // A bad shape is left out, so it cannot hold back the good ones sent with it.
      if (!shape || shape.id !== id || shape.version !== version || shape.versionNonce !== versionNonce) continue;
      const row = await ctx.db
        .query("boardElements")
        .withIndex("by_board_element", (q) =>
          q.eq("scope", scope).eq("board", args.board).eq("elementId", id)
        )
        .unique();
      // A giant version number would make the shape impossible for anyone else to change.
      if (version > (row?.version ?? 0) + MAX_VERSION_JUMP) continue;
      const clean = JSON.stringify(shape);
      if (!row) {
        await ctx.db.insert("boardElements", {
          scope,
          board: args.board,
          elementId: id,
          version,
          versionNonce,
          data: clean,
        });
        shapes++;
        total += byteLength(clean);
      } else if (version > row.version || (version === row.version && versionNonce < row.versionNonce)) {
        await ctx.db.patch(row._id, { version, versionNonce, data: clean });
        total += byteLength(clean) - byteLength(row.data);
      }
    }
    if (shapes > MAX_ELEMENTS || total > MAX_BOARD_BYTES) fail("This board is full. Start a new one.");
    await ctx.db.patch(size._id, { shapes, bytes: total });
  },
});

/** What was opened or drawn, so the review page only lists things that exist. */
export const contents = query({
  args: { scope: scopeArg },
  handler: async (ctx, args) => {
    const scope = await requireWorkspace(ctx, args.scope, "read");
    const docs = await ctx.db
      .query("docs")
      .withIndex("by_scope_name", (q) => q.eq("scope", scope))
      .collect();
    const boards: string[] = [];
    for (const board of BOARD_NAMES) {
      const drawn = await ctx.db
        .query("boardElements")
        .withIndex("by_board_element", (q) => q.eq("scope", scope).eq("board", board))
        .first();
      if (drawn) boards.push(board);
    }
    return {
      // seq 0 means nobody typed anything beyond the starter code.
      docs: docs.filter((d) => d.seq > 0).map((d) => d.name),
      boards,
    };
  },
});
