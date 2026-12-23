// Pure data: imported by both the web app and the Convex functions, so keep it
// free of React or icon imports.

export const LANGUAGE_IDS = ["javascript", "typescript", "python", "java"] as const;
export type LanguageId = (typeof LANGUAGE_IDS)[number];

export const LANGUAGES: { id: LanguageId; name: string; runnable: boolean }[] = [
  { id: "javascript", name: "JavaScript", runnable: true },
  { id: "typescript", name: "TypeScript", runnable: true },
  { id: "python", name: "Python", runnable: true },
  { id: "java", name: "Java", runnable: false },
];

export type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export interface TestCase {
  args: Json[];
  expected: Json;
}

export interface CodeQuestion {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  minutes: number;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  constraints?: string[];
  starterCode: Record<LanguageId, string>;
  /** Function the runner calls, per runnable language. */
  entry: { js: string; python: string };
  tests: TestCase[];
  /** "return" compares the return value, "firstArg" compares args[0] after the call. */
  compare?: "return" | "firstArg";
  /** Ignore order at the top level when comparing. */
  unordered?: boolean;
}

interface Signature {
  js: string;
  python: string;
  params: [name: string, ts: string, java: string][];
  returns: [ts: string, java: string];
}

function starters({ js, python, params, returns }: Signature): Record<LanguageId, string> {
  const names = params.map(([name]) => name);
  const snake = names.map((n) => n.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`));
  return {
    javascript: `function ${js}(${names.join(", ")}) {\n  // Write your solution here\n\n}\n`,
    typescript: `function ${js}(${params
      .map(([name, ts]) => `${name}: ${ts}`)
      .join(", ")}): ${returns[0]} {\n  // Write your solution here\n\n}\n`,
    python: `def ${python}(${snake.join(", ")}):\n    # Write your solution here\n    pass\n`,
    java: `class Solution {\n    public ${returns[1]} ${js}(${params
      .map(([name, , java]) => `${java} ${name}`)
      .join(", ")}) {\n        // Write your solution here\n\n    }\n}\n`,
  };
}

export const CODING_QUESTIONS: CodeQuestion[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    difficulty: "Easy",
    minutes: 15,
    description:
      "Given an array of integers `nums` and an integer `target`, return the indices of the two numbers that add up to `target`.\n\nEach input has exactly one solution, and you may not use the same element twice. The two indices can be in any order.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "nums[0] + nums[1] == 9, so the answer is [0, 1].",
      },
      { input: "nums = [3,2,4], target = 6", output: "[1,2]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁴", "-10⁹ ≤ nums[i], target ≤ 10⁹", "Only one valid answer exists."],
    entry: { js: "twoSum", python: "two_sum" },
    starterCode: starters({
      js: "twoSum",
      python: "two_sum",
      params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
      returns: ["number[]", "int[]"],
    }),
    unordered: true,
    tests: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { args: [[3, 2, 4], 6], expected: [1, 2] },
      { args: [[3, 3], 6], expected: [0, 1] },
      { args: [[-4, 10, 1, 4], 0], expected: [0, 3] },
    ],
  },
  {
    id: "reverse-string",
    title: "Reverse String",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Reverse an array of characters `s`.\n\nModify the input array in place with O(1) extra memory. The tests check the array itself, not a return value.",
    examples: [
      { input: 's = ["h","e","l","l","o"]', output: '["o","l","l","e","h"]' },
      { input: 's = ["H","a","n","n","a","h"]', output: '["h","a","n","n","a","H"]' },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁵"],
    entry: { js: "reverseString", python: "reverse_string" },
    starterCode: starters({
      js: "reverseString",
      python: "reverse_string",
      params: [["s", "string[]", "char[]"]],
      returns: ["void", "void"],
    }),
    compare: "firstArg",
    tests: [
      { args: [["h", "e", "l", "l", "o"]], expected: ["o", "l", "l", "e", "h"] },
      { args: [["H", "a", "n", "n", "a", "h"]], expected: ["h", "a", "n", "n", "a", "H"] },
      { args: [["x"]], expected: ["x"] },
    ],
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Given an integer `x`, return `true` if it reads the same forwards and backwards, and `false` otherwise.\n\nFollow-up: can you do it without converting the number to a string?",
    examples: [
      { input: "x = 121", output: "true" },
      { input: "x = -121", output: "false", explanation: "Read backwards it is 121-, which is not the same." },
    ],
    constraints: ["-2³¹ ≤ x ≤ 2³¹ - 1"],
    entry: { js: "isPalindrome", python: "is_palindrome" },
    starterCode: starters({
      js: "isPalindrome",
      python: "is_palindrome",
      params: [["x", "number", "int"]],
      returns: ["boolean", "boolean"],
    }),
    tests: [
      { args: [121], expected: true },
      { args: [-121], expected: false },
      { args: [10], expected: false },
      { args: [0], expected: true },
      { args: [1221], expected: true },
    ],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    minutes: 15,
    description:
      "Given a string `s` containing only the characters `()[]{}`, decide whether it is valid.\n\nEvery opening bracket must be closed by the same type of bracket, in the correct order.",
    examples: [
      { input: 's = "()[]{}"', output: "true" },
      { input: 's = "(]"', output: "false" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁴"],
    entry: { js: "isValid", python: "is_valid" },
    starterCode: starters({
      js: "isValid",
      python: "is_valid",
      params: [["s", "string", "String"]],
      returns: ["boolean", "boolean"],
    }),
    tests: [
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["([{}])"], expected: true },
      { args: ["([)]"], expected: false },
      { args: ["("], expected: false },
    ],
  },
  {
    id: "binary-search",
    title: "Binary Search",
    difficulty: "Easy",
    minutes: 10,
    description:
      "Given an array `nums` sorted in ascending order and a `target`, return the index of `target`, or `-1` if it is not there.\n\nYour solution should run in O(log n).",
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4" },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁴", "All values in nums are unique."],
    entry: { js: "search", python: "search" },
    starterCode: starters({
      js: "search",
      python: "search",
      params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
      returns: ["number", "int"],
    }),
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[1, 2], 2], expected: 1 },
    ],
  },
  {
    id: "longest-substring",
    title: "Longest Substring Without Repeats",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given a string `s`, return the length of the longest substring that contains no repeated characters.",
    examples: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc".' },
      { input: 's = "bbbbb"', output: "1" },
    ],
    constraints: ["0 ≤ s.length ≤ 5 × 10⁴"],
    entry: { js: "lengthOfLongestSubstring", python: "length_of_longest_substring" },
    starterCode: starters({
      js: "lengthOfLongestSubstring",
      python: "length_of_longest_substring",
      params: [["s", "string", "String"]],
      returns: ["number", "int"],
    }),
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: [""], expected: 0 },
      { args: ["abba"], expected: 2 },
    ],
  },
  {
    id: "merge-intervals",
    title: "Merge Intervals",
    difficulty: "Medium",
    minutes: 25,
    description:
      "Given an array of `intervals` where each item is `[start, end]`, merge all overlapping intervals and return the result sorted by start.\n\nIntervals that touch, such as [1,4] and [4,5], count as overlapping.",
    examples: [
      { input: "intervals = [[1,3],[2,6],[8,10],[15,18]]", output: "[[1,6],[8,10],[15,18]]" },
      { input: "intervals = [[1,4],[4,5]]", output: "[[1,5]]" },
    ],
    constraints: ["1 ≤ intervals.length ≤ 10⁴"],
    entry: { js: "merge", python: "merge" },
    starterCode: starters({
      js: "merge",
      python: "merge",
      params: [["intervals", "number[][]", "int[][]"]],
      returns: ["number[][]", "int[][]"],
    }),
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 10], [2, 3]]], expected: [[1, 10]] },
    ],
  },
  {
    id: "product-except-self",
    title: "Product Except Self",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given an integer array `nums`, return an array where each item is the product of every other item in `nums`.\n\nSolve it in O(n) without using division.",
    examples: [
      { input: "nums = [1,2,3,4]", output: "[24,12,8,6]" },
      { input: "nums = [-1,1,0,-3,3]", output: "[0,0,9,0,0]" },
    ],
    constraints: ["2 ≤ nums.length ≤ 10⁵"],
    entry: { js: "productExceptSelf", python: "product_except_self" },
    starterCode: starters({
      js: "productExceptSelf",
      python: "product_except_self",
      params: [["nums", "number[]", "int[]"]],
      returns: ["number[]", "int[]"],
    }),
    tests: [
      { args: [[1, 2, 3, 4]], expected: [24, 12, 8, 6] },
      { args: [[-1, 1, 0, -3, 3]], expected: [0, 0, 9, 0, 0] },
      { args: [[5, 2]], expected: [2, 5] },
    ],
  },
  {
    id: "number-of-islands",
    title: "Number of Islands",
    difficulty: "Medium",
    minutes: 25,
    description:
      'Given a `grid` of "1" (land) and "0" (water), return the number of islands.\n\nLand cells connect horizontally and vertically, not diagonally. Everything outside the grid is water.',
    examples: [
      { input: 'grid = [["1","1","0"],["0","1","0"],["0","0","1"]]', output: "2" },
    ],
    constraints: ["1 ≤ rows, columns ≤ 300"],
    entry: { js: "numIslands", python: "num_islands" },
    starterCode: starters({
      js: "numIslands",
      python: "num_islands",
      params: [["grid", "string[][]", "char[][]"]],
      returns: ["number", "int"],
    }),
    tests: [
      { args: [[["1", "1", "0"], ["0", "1", "0"], ["0", "0", "1"]]], expected: 2 },
      { args: [[["0", "0"], ["0", "0"]]], expected: 0 },
      { args: [[["1", "0", "1"], ["0", "1", "0"], ["1", "0", "1"]]], expected: 5 },
      { args: [[["1", "1"], ["1", "1"]]], expected: 1 },
    ],
  },
  {
    id: "trapping-rain-water",
    title: "Trapping Rain Water",
    difficulty: "Hard",
    minutes: 35,
    description:
      "Given an array `height` describing an elevation map where each bar is one unit wide, return how much water it can trap after raining.",
    examples: [
      { input: "height = [0,1,0,2,1,0,1,3,2,1,2,1]", output: "6" },
      { input: "height = [4,2,0,3,2,5]", output: "9" },
    ],
    constraints: ["1 ≤ height.length ≤ 2 × 10⁴", "0 ≤ height[i] ≤ 10⁵"],
    entry: { js: "trap", python: "trap" },
    starterCode: starters({
      js: "trap",
      python: "trap",
      params: [["height", "number[]", "int[]"]],
      returns: ["number", "int"],
    }),
    tests: [
      { args: [[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]], expected: 6 },
      { args: [[4, 2, 0, 3, 2, 5]], expected: 9 },
      { args: [[1, 2, 3]], expected: 0 },
      { args: [[3, 0, 3]], expected: 3 },
    ],
  },
];

export interface DesignPrompt {
  id: string;
  title: string;
  minutes: number;
  brief: string;
  requirements: string[];
  probes: string[];
}

export const DESIGN_PROMPTS: DesignPrompt[] = [
  {
    id: "open-board",
    title: "Open board",
    minutes: 45,
    brief: "A blank sheet. Use it for a problem of your own, or to explain an idea.",
    requirements: [],
    probes: [],
  },
  {
    id: "url-shortener",
    title: "URL shortener",
    minutes: 35,
    brief: "Design a service that turns long links into short ones and redirects visitors.",
    requirements: ["100 million new links a month", "Reads outnumber writes 100 to 1", "Links never change once created"],
    probes: ["How are short codes generated without collisions?", "What happens when one link goes viral?", "How would you count clicks?"],
  },
  {
    id: "chat",
    title: "Group chat",
    minutes: 45,
    brief: "Design a messaging app with one-to-one and group conversations.",
    requirements: ["50 million daily users", "Groups of up to 500 people", "Messages arrive in order and survive a lost connection"],
    probes: ["How does a message reach someone who is offline?", "Where does ordering get decided?", "How do you show who is online?"],
  },
  {
    id: "rate-limiter",
    title: "Rate limiter",
    minutes: 30,
    brief: "Design a limiter that protects a public API running in several regions.",
    requirements: ["Different limits per customer", "Adds under 5 ms to each request", "Keeps working if its store is down"],
    probes: ["Which algorithm, and why?", "How strict must the count be across regions?", "Fail open or fail closed?"],
  },
  {
    id: "ride-matching",
    title: "Ride matching",
    minutes: 45,
    brief: "Design the part of a ride app that matches a rider with a nearby driver.",
    requirements: ["Drivers report location every 4 seconds", "A match within 3 seconds", "A driver is never offered to two riders at once"],
    probes: ["How do you find nearby drivers quickly?", "How do you stop double booking?", "What breaks first in a busy city?"],
  },
];

export interface AssignmentTemplate {
  id: string;
  title: string;
  days: number;
  brief: string;
}

export const ASSIGNMENT_TEMPLATES: AssignmentTemplate[] = [
  {
    id: "kanban",
    title: "Kanban board",
    days: 4,
    brief:
      "Build a small task board with three columns: To do, Doing and Done.\n\nMust have\n- Add, edit and delete a task\n- Move a task between columns\n- Tasks survive a page refresh\n\nGood to have\n- Works with a keyboard\n- A few tests around the trickiest part\n\nPut the source in a public repository. Use the design board to sketch how state flows through your app, and be ready to change something live in the interview.",
  },
  {
    id: "rest-api",
    title: "Booking API",
    days: 3,
    brief:
      "Build an API for booking meeting rooms.\n\nMust have\n- Create, list and cancel a booking\n- Reject bookings that overlap in the same room\n- Clear error responses\n\nExplain on the design board how you would prevent two people booking the same slot at the same moment, and what changes when there are 10,000 rooms.",
  },
  {
    id: "log-parser",
    title: "Log summary",
    days: 2,
    brief:
      "Write a function that takes web server log lines and returns the five slowest paths with their average response time and error rate.\n\nEach line looks like: 2026-01-04T10:22:01Z GET /api/users 200 134ms\n\nWork in the code editor here. Handle malformed lines, and add a comment explaining how you would process a 50 GB file.",
  },
];

/** Every document name a client may open. Anything else is rejected by the server. */
export function starterFor(name: string): string | null {
  const parts = name.split(":");
  const [kind, id, lang] = parts;
  if (kind === "code" && parts.length === 3) {
    const question = CODING_QUESTIONS.find((q) => q.id === id);
    if (!question || !LANGUAGE_IDS.includes(lang as LanguageId)) return null;
    return question.starterCode[lang as LanguageId];
  }
  if (kind === "assignment" && LANGUAGE_IDS.includes(id as LanguageId) && lang === undefined) return "";
  return null;
}

export function isBoardName(name: string): boolean {
  if (name === "assignment") return true;
  const parts = name.split(":");
  const [kind, id] = parts;
  return kind === "design" && parts.length === 2 && DESIGN_PROMPTS.some((p) => p.id === id);
}

export const BOARD_NAMES = ["assignment", ...DESIGN_PROMPTS.map((p) => `design:${p.id}`)];
