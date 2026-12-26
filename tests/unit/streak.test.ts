import { expect, test } from "vitest";
import { believableDay, shiftDay, streakOf } from "../../src/lib/streak";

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
