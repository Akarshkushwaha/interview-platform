import { expect, test } from "vitest";
import { BLOCKS, PART_GROUPS } from "../../src/constants/parts";

test("parts have their own names, and arrows join parts that exist and touch no other part", () => {
  const labels = PART_GROUPS.flatMap((g) => g.parts.map((p) => p.label));
  expect(new Set(labels).size).toBe(labels.length);
  for (const { name, parts, links } of BLOCKS) {
    const cells = parts.map((p) => `${p.col},${p.row}`);
    expect(new Set(cells).size, name).toBe(cells.length);
    for (const [from, to] of links) {
      expect(parts[from] && parts[to] && from !== to, name).toBeTruthy();
      // Neighbours only, so an arrow never runs through something in between.
      expect(Math.abs(parts[from].col - parts[to].col), name).toBeLessThanOrEqual(1);
      expect(Math.abs(parts[from].row - parts[to].row), name).toBeLessThanOrEqual(1);
    }
  }
  console.log(labels.length, "parts");
});
