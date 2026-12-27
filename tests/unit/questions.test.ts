// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CODING_QUESTIONS, DESIGN_PROMPTS, OPEN_BOARD, TOPICS, type Json, type Kind } from "../../src/constants";
import type { Answers } from "./answers/types";

// A wrong "expected" value would tell a good candidate they failed, so every question needs an answer here.
const files = import.meta.glob<{ answers: Answers }>("./answers/*.ts", { eager: true });
const ANSWERS: Answers = Object.assign({}, ...Object.values(files).map((file) => file.answers));

interface Sandbox {
  build: (value: Json, kind: Kind) => unknown;
  flat: (value: unknown, kind: Kind) => unknown;
  same: (a: unknown, b: unknown, unordered: boolean | "deep") => boolean;
}

/** The helpers the real sandbox uses, taken from its page so this test cannot drift from it. */
const sandbox = (() => {
  const page = readFileSync("public/sandbox/runner.html", "utf8");
  const source = page.replace(/\r\n/g, "\n").match(/  function shared\(\) \{[\s\S]*?\n  \}\n/)![0];
  return new Function("self", `${source}; shared(); return self;`)({}) as Sandbox;
})();

describe("coding questions", () => {
  it.each(CODING_QUESTIONS.map((q) => [q.id, q] as const))("%s has correct tests", (id, q) => {
    const answer = ANSWERS[id];
    expect(answer, `add a working answer for ${id}`).toBeDefined();
    expect(q.tests.length).toBeGreaterThanOrEqual(3);
    for (const { args, expected } of q.tests) {
      expect(args).toHaveLength(q.kinds.length);
      const given = args.map((arg, i) => sandbox.build(structuredClone(arg), q.kinds[i]));
      const returned = answer(...given);
      const actual =
        q.compare === "firstArg" ? sandbox.flat(given[0], q.kinds[0]) : sandbox.flat(returned, q.returnKind);
      const right = sandbox.same(actual, expected, q.unordered ?? false);
      expect(right, `${JSON.stringify(args)} gave ${JSON.stringify(actual)}, not ${JSON.stringify(expected)}`).toBe(true);
    }
  });

  it("have starter code that defines the function the runner calls", () => {
    for (const q of CODING_QUESTIONS) {
      expect(q.starterCode.javascript).toContain(`function ${q.entry.js}(`);
      expect(q.starterCode.typescript).toContain(`function ${q.entry.js}(`);
      expect(q.starterCode.python).toContain(`def ${q.entry.python}(`);
      expect(q.starterCode.cpp).toMatch(new RegExp(` ${q.entry.js}\\(`));
      expect(q.starterCode.notepad).toBe("");
    }
  });

  it("have ids that can be stored in a file name, with no repeats", () => {
    const ids = [...CODING_QUESTIONS, ...DESIGN_PROMPTS].map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z-]+$/);
    const titles = CODING_QUESTIONS.map((q) => q.title);
    expect(new Set(titles).size).toBe(titles.length);
  });

  it("cover every topic", () => {
    for (const topic of TOPICS) expect(CODING_QUESTIONS.some((q) => q.topic === topic), topic).toBe(true);
  });
});

describe("linked lists and trees in the sandbox", () => {
  it.each<[Kind, Json]>([
    ["list", []],
    ["list", [1, 2, 3]],
    ["lists", [[1, 4], [], [2]]],
    ["tree", []],
    ["tree", [1, 2, 3, null, 4, 5]],
    ["tree", [1, null, 2, 3]],
  ])("%s %j comes back unchanged", (kind, value) => {
    expect(sandbox.flat(sandbox.build(value, kind), kind)).toEqual(value);
  });

  it("report a list that loops instead of running forever", () => {
    const node = { val: 1, next: null as unknown };
    node.next = node;
    expect(() => sandbox.flat(node, "list")).toThrow(/loops/);
  });
});

it("every design problem says what to build, how big, and how hard", () => {
  for (const prompt of DESIGN_PROMPTS.filter((p) => p.id !== OPEN_BOARD)) {
    expect(prompt.difficulty, prompt.id).toBeDefined();
    expect(prompt.features.length, prompt.id).toBeGreaterThanOrEqual(3);
    expect(prompt.requirements.length, prompt.id).toBeGreaterThanOrEqual(3);
  }
});
