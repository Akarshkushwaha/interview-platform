import { expect, test } from "@playwright/test";
import { transform } from "sucrase";
import { CODING_QUESTIONS } from "../../src/constants";
import { answers as arrays } from "../unit/answers/arrays";
import { answers as backtracking } from "../unit/answers/backtracking";
import { answers as binarySearch } from "../unit/answers/binary-search";
import { answers as bits } from "../unit/answers/bits";
import { answers as dynamicProgramming } from "../unit/answers/dynamic-programming";
import { answers as graphs } from "../unit/answers/graphs";
import { answers as greedy } from "../unit/answers/greedy";
import { answers as heaps } from "../unit/answers/heaps";
import { answers as linkedLists } from "../unit/answers/linked-lists";
import { answers as slidingWindow } from "../unit/answers/sliding-window";
import { answers as stacks } from "../unit/answers/stacks";
import { answers as strings } from "../unit/answers/strings";
import { answers as trees } from "../unit/answers/trees";
import { answers as twoPointers } from "../unit/answers/two-pointers";
import type { SandboxJob } from "../../src/lib/runner/types";

const ANSWERS = {
  ...arrays, ...twoPointers, ...slidingWindow, ...stacks, ...binarySearch, ...linkedLists,
  ...trees, ...heaps, ...backtracking, ...graphs, ...dynamicProgramming, ...greedy,
  ...strings, ...bits,
};

// Python builds and reads nodes with its own code, so each form is tried once in Python too.
const SAME = "def solve(value):\n    return value\n";
// These use the class from the starter code, the way a candidate would.
const PYTHON_ANSWERS: Record<string, string> = {
  "flip-linked-list": `
def flip_list(head):
    out = None
    while head:
        out = ListNode(head.val, out)
        head = head.next
    return out
`,
  "mirror-tree": `
def mirror_tree(root):
    return TreeNode(root.val, mirror_tree(root.right), mirror_tree(root.left)) if root else None
`,
  "sort-parcels": `
def sort_parcels(parcels):
    parcels.sort()
`,
};
const NODES = {
  list: [[], [1, 2, 3]],
  lists: [[[1, 4], [], [2]]],
  tree: [[], [1, 2, 3, null, 4, 5], [1, null, 2, 3]],
};

// Split up so that the parts run side by side.
const PARTS = 3;
for (let part = 0; part < PARTS; part++) test(`every question can be solved in the real sandbox, part ${part + 1}`, async ({ page }) => {
  test.setTimeout(180_000);
  const job = (q: (typeof CODING_QUESTIONS)[number], code: string): SandboxJob => ({
    id: q.id, language: "javascript", code, entry: q.entry.js, tests: q.tests, kinds: q.kinds,
    returnKind: q.returnKind, compare: q.compare ?? "return", unordered: q.unordered ?? false, timeoutMs: 5000,
  });
  const jobs: SandboxJob[] = CODING_QUESTIONS.filter((_, i) => i % PARTS === part).flatMap((q) => [
    job(q, `const ${q.entry.js} = ${ANSWERS[q.id].toString()};`),
    { ...job(q, q.starterCode.javascript), id: `${q.id} untouched` },
    {
      ...job(q, transform(q.starterCode.typescript, { transforms: ["typescript"], disableESTransforms: true }).code),
      id: `${q.id} typescript untouched`,
    },
  ]);
  if (part === 0) for (const [id, code] of Object.entries(PYTHON_ANSWERS)) {
    const q = CODING_QUESTIONS.find((x) => x.id === id)!;
    const starter = q.starterCode.python.slice(0, q.starterCode.python.indexOf(`def ${q.entry.python}`));
    jobs.push({ ...job(q, starter + code), id: `${id} python`, language: "python", entry: q.entry.python, timeoutMs: 10_000 });
  }
  if (part === 0) for (const kind of ["list", "lists", "tree"] as const) {
    jobs.push({
      id: `python ${kind}`, language: "python", code: SAME, entry: "solve", kinds: [kind], returnKind: kind,
      tests: NODES[kind].map((value) => ({ args: [value], expected: value })),
      compare: "return", unordered: false, timeoutMs: 10_000,
    });
  }

  await page.goto("/");
  const results = await page.evaluate(async (list: string) => {
    // Each frame runs one job at a time, so a few frames share the work.
    const waiting = JSON.parse(list) as { id: string }[];
    const out: Record<string, { status: string; error?: string; tests: { pass: boolean }[] }> = {};
    const lane = async () => {
      const frame = document.createElement("iframe");
      frame.setAttribute("sandbox", "allow-scripts");
      frame.src = "/sandbox/runner.html";
      await new Promise((done) => {
        frame.addEventListener("load", done, { once: true });
        document.body.append(frame);
      });
      for (let next = waiting.shift(); next; next = waiting.shift()) {
        const current = next;
        out[current.id] = await new Promise((done) => {
          const listen = (event: MessageEvent) => {
            if (event.source !== frame.contentWindow || event.data?.id !== current.id || event.data.type !== "done") return;
            window.removeEventListener("message", listen);
            done(event.data.result);
          };
          window.addEventListener("message", listen);
          frame.contentWindow!.postMessage({ type: "run", job: current }, "*");
        });
      }
    };
    await Promise.all([lane(), lane(), lane(), lane()]);
    return out;
  }, JSON.stringify(jobs));

  for (const { id, tests } of jobs) {
    const { status, error, tests: ran } = results[id];
    expect.soft({ id, status, error, ran: ran.length }).toEqual({ id, status: "ok", error: undefined, ran: tests.length });
    if (id.endsWith("untouched")) expect.soft(ran.every((t) => t.pass), `${id} must not pass`).toBe(false);
    else expect.soft(ran.every((t) => t.pass), `${id}: ${JSON.stringify(ran)}`).toBe(true);
  }
});
