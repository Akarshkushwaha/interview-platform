import { type ClassValue, clsx } from "clsx";
import { ConvexError } from "convex/values";
import { format, isToday, isTomorrow, isYesterday } from "date-fns";
import type { FunctionReturnType } from "convex/server";
import { twMerge } from "tailwind-merge";
import type { api } from "../../convex/_generated/api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type Interview = FunctionReturnType<typeof api.interviews.listMine>[number];
export type Assignment = FunctionReturnType<typeof api.assignments.listMine>[number];

const MINUTE = 60_000;
/** The room opens a little early so people can check their camera. */
export const EARLY_JOIN_MS = 15 * MINUTE;

export type Phase = "upcoming" | "live" | "overdue" | "completed" | "succeeded" | "failed" | "cancelled";

/**
 * Where an interview stands right now. "overdue" means its time has passed but nobody closed it,
 * which is different from completed: the room still works and an interviewer can still close it.
 */
export function phaseOf(interview: Interview, now: number): Phase {
  if (interview.status !== "upcoming") return interview.status as Phase;
  if (now < interview.startTime - EARLY_JOIN_MS) return "upcoming";
  if (now <= interview.startTime + interview.durationMinutes * MINUTE) return "live";
  return "overdue";
}

export const isJoinable = (phase: Phase) => phase === "live" || phase === "overdue";

export function dayLabel(time: number) {
  if (isToday(time)) return "Today";
  if (isTomorrow(time)) return "Tomorrow";
  if (isYesterday(time)) return "Yesterday";
  return format(time, "EEEE d MMMM");
}

export const timeLabel = (time: number) => format(time, "h:mm a");

export function clock(ms: number) {
  const total = Math.max(0, Math.round(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/** "in 3 days", "in 25 min", "2 h ago" */
export function relative(time: number, now: number) {
  const minutes = Math.round(Math.abs(time - now) / MINUTE);
  if (minutes < 1) return "now";
  const size =
    minutes < 60
      ? `${minutes} min`
      : minutes < 48 * 60
        ? `${Math.round(minutes / 60)} h`
        : `${Math.round(minutes / 1440)} days`;
  return time > now ? `in ${size}` : `${size} ago`;
}

export function initials(name: string) {
  return (
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "?"
  );
}

/** The backend's own message when it has one, otherwise a plain fallback. */
export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof ConvexError && typeof error.data === "string") return error.data;
  return fallback;
}

/** Accepts a full room or invite link, or a bare room code. Returns the path to open, or null. */
export function parseRoomLink(input: string): string | null {
  const value = input.trim();
  const code = /^[A-Za-z0-9-]{8,80}$/;
  if (/^[0-9a-f]{64}$/.test(value)) return `/invite/${value}`;
  if (code.test(value)) return `/meeting/${value}`;
  try {
    const [, kind, id] = new URL(value).pathname.split("/");
    if ((kind === "meeting" || kind === "invite") && code.test(id ?? "")) return `/${kind}/${id}`;
  } catch {
    // Not a link
  }
  return null;
}
