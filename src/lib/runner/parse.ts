import type { RunResult } from "./types";

const STATUSES = ["ok", "error", "timeout", "stopped"];
const textOrNothing = (value: unknown) => value === undefined || value === null || typeof value === "string";

/**
 * Results come from candidate code and from other browsers, so nothing about them is trusted.
 * Returns null unless every part that gets drawn is plain text or a number.
 */
export function checkResult(raw: unknown): RunResult | null {
  const r = raw as RunResult | null;
  if (!r || typeof r !== "object" || !STATUSES.includes(r.status)) return null;
  if (typeof r.output !== "string" || !Number.isFinite(r.ms) || !textOrNothing(r.error) || !Array.isArray(r.tests)) return null;
  const tests = r.tests.slice(0, 50);
  const sound = tests.every(
    (t) =>
      t && typeof t.pass === "boolean" && typeof t.input === "string" &&
      textOrNothing(t.expected) && textOrNothing(t.actual) && textOrNothing(t.error)
  );
  return sound ? { ...r, tests } : null;
}

export const allPassed = (r: RunResult) => r.status === "ok" && r.tests.length > 0 && r.tests.every((t) => t.pass);

export function parseResult(raw: string | undefined): RunResult | null {
  if (!raw) return null;
  try {
    return checkResult(JSON.parse(raw));
  } catch {
    return null;
  }
}
