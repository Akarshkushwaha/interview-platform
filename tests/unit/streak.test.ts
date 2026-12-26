import { expect, test } from "vitest";
import { believableDay, longestStreak, shiftDay, solvesByDay, streakOf, weeksBetween } from "../../src/lib/streak";

test("counts days in a row, across months and leap days", () => {
  expect(streakOf(["2028-02-28", "2028-02-29", "2028-03-01"], "2028-03-01")).toBe(3);
  expect(shiftDay("2027-01-01", -1)).toBe("2026-12-31");
});

test("an unfinished today keeps the streak, a missed yesterday ends it", () => {
  const days = ["2026-05-01", "2026-05-02"];
  expect(streakOf(days, "2026-05-03")).toBe(2);
  expect(streakOf(days, "2026-05-04")).toBe(0);
  expect(streakOf([], "2026-05-04")).toBe(0);
});

test("only believes a day that is today somewhere", () => {
  const noon = Date.parse("2026-05-03T12:30:00Z");
  expect(believableDay("2026-05-04", noon)).toBe("2026-05-04");
  expect(believableDay("2026-05-02", noon)).toBe("2026-05-03");
  const early = Date.parse("2026-05-03T01:00:00Z");
  expect(believableDay("2026-05-02", early)).toBe("2026-05-02");
  expect(believableDay("2020-01-01", noon)).toBe("2026-05-03");
  expect(believableDay("nonsense", noon)).toBe("2026-05-03");
});

test("finds the longest run, wherever it is", () => {
  expect(longestStreak([])).toBe(0);
  expect(longestStreak(["2026-05-09", "2026-05-01", "2026-05-03", "2026-05-02", "2026-05-08"])).toBe(3);
});

test("lays a year out in weeks that start on Sunday", () => {
  const weeks = weeksBetween("2028-01-01", "2028-12-31");
  expect(weeks.every((w) => w.length === 7)).toBe(true);
  const days = weeks.flat().filter(Boolean);
  expect(days).toHaveLength(366);
  expect([days[0], days.at(-1)]).toEqual(["2028-01-01", "2028-12-31"]);
  for (const week of weeks) week.forEach((day, i) => day && expect(new Date(day).getUTCDay()).toBe(i));
});

test("older days fall back to the questions first solved in them", () => {
  const at = new Date(2026, 4, 1, 12).getTime();
  const solves = solvesByDay(
    [{ day: "2026-05-01" }, { day: "2026-05-02", questionIds: ["b"] }, { day: "2026-05-03" }],
    [{ id: "a", at }]
  );
  expect(Object.fromEntries(solves)).toEqual({ "2026-05-01": ["a"], "2026-05-02": ["b"], "2026-05-03": [] });
});
