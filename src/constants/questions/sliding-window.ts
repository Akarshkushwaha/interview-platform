import { questionsOn } from "../question";

export const SLIDING_WINDOW = questionsOn("Sliding window", [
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
    name: "lengthOfLongestSubstring",
    params: [["s", "string", "String"]],
    returns: ["number", "int"],
    tests: [
      { args: ["abcabcbb"], expected: 3 },
      { args: ["bbbbb"], expected: 1 },
      { args: ["pwwkew"], expected: 3 },
      { args: [""], expected: 0 },
      { args: ["abba"], expected: 2 },
    ],
  },
  {
    id: "minimum-window",
    title: "Shortest Piece With All Letters",
    difficulty: "Hard",
    minutes: 35,
    description:
      'Given strings `s` and `need`, return the shortest piece of `s` that contains every letter of `need`. If a letter appears twice in `need`, the piece must contain it at least twice.\n\nReturn an empty string if there is no such piece. The tests have only one shortest answer.',
    examples: [
      { input: 's = "xaybzcab", need = "abc"', output: '"cab"' },
      { input: 's = "ab", need = "aa"', output: '""' },
    ],
    constraints: ["1 ≤ s.length, need.length ≤ 10⁵"],
    name: "shortestPiece",
    params: [["s", "string", "String"], ["need", "string", "String"]],
    returns: ["string", "String"],
    tests: [
      { args: ["xaybzcab", "abc"], expected: "cab" },
      { args: ["ab", "aa"], expected: "" },
      { args: ["q", "q"], expected: "q" },
      { args: ["abbcaxa", "aa"], expected: "axa" },
    ],
  },
  {
    id: "best-k-neighbours",
    title: "Best Total of K Neighbours",
    difficulty: "Easy",
    minutes: 15,
    description:
      "Given an array `nums` and a number `k`, look at every group of exactly `k` numbers that sit next to each other. Return the largest total of any group.\n\nAim for O(n) time.",
    examples: [
      { input: "nums = [4,-1,7,2,-3,6], k = 3", output: "10", explanation: "The group [4,-1,7] adds up to 10." },
      { input: "nums = [-5,-2,-8], k = 1", output: "-2" },
    ],
    constraints: ["1 ≤ k ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    name: "bestTotal",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[4, -1, 7, 2, -3, 6], 3], expected: 10 },
      { args: [[-5, -2, -8], 1], expected: -2 },
      { args: [[1, 9, 1, 9, 9], 2], expected: 18 },
      { args: [[3, 4, 5], 3], expected: 12 },
      { args: [[-6, -1, -7, -3], 2], expected: -7 },
    ],
  },
  {
    id: "longest-run-with-changes",
    title: "Longest Run After K Changes",
    difficulty: "Medium",
    minutes: 25,
    description:
      "You are given a string `s` of capital letters and a number `k`. You may change up to `k` letters of `s`, each one to any other capital letter.\n\nReturn the length of the longest run of one repeated letter you can get. A run is a group of neighbouring letters.",
    examples: [
      { input: 's = "BBABCB", k = 1', output: "4", explanation: 'Change the A to a B. The string starts with "BBBB".' },
      { input: 's = "XYZ", k = 0', output: "1" },
    ],
    constraints: ["1 ≤ s.length ≤ 10⁵", "0 ≤ k ≤ s.length", "Capital English letters only"],
    name: "longestRun",
    params: [["s", "string", "String"], ["k", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: ["BBABCB", 1], expected: 4 },
      { args: ["XYZ", 0], expected: 1 },
      { args: ["QQQ", 2], expected: 3 },
      { args: ["ABCABCAA", 2], expected: 5 },
      { args: ["MNNNMMMMN", 1], expected: 5 },
    ],
  },
  {
    id: "shortest-run-with-target",
    title: "Shortest Run That Reaches a Target",
    difficulty: "Medium",
    minutes: 20,
    description:
      "A run is one or more neighbouring numbers in an array.\n\nGiven an array `nums` of positive numbers and a number `target`, return the length of the shortest run whose total is `target` or more. Return `0` if no run has a total that large.",
    examples: [
      { input: "nums = [4,3,6,5,2,8], target = 12", output: "3", explanation: "3 + 6 + 5 = 14. No two neighbours reach 12." },
      { input: "nums = [1,2,3], target = 10", output: "0" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "1 ≤ nums[i] ≤ 10⁴", "1 ≤ target ≤ 10⁹"],
    name: "shortestRun",
    params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[4, 3, 6, 5, 2, 8], 12], expected: 3 },
      { args: [[1, 2, 3], 10], expected: 0 },
      { args: [[5, 20, 1], 15], expected: 1 },
      { args: [[2, 2, 2], 6], expected: 3 },
      { args: [[1, 1, 1, 1, 9], 10], expected: 2 },
    ],
  },
  {
    id: "window-maximums",
    title: "Largest Number in Every Window",
    difficulty: "Hard",
    minutes: 35,
    description:
      "A window covers `k` neighbouring numbers of the array `nums`. It starts at the left end and moves right one place at a time, until it reaches the right end.\n\nReturn an array with the largest number in the window at each position, from left to right.\n\nAim for O(n) time.",
    examples: [
      {
        input: "nums = [5,2,7,1,0,3], k = 3",
        output: "[7,7,7,3]",
        explanation: "The windows are [5,2,7], [2,7,1], [7,1,0] and [1,0,3].",
      },
      { input: "nums = [4,-4], k = 1", output: "[4,-4]" },
    ],
    constraints: ["1 ≤ k ≤ nums.length ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    name: "windowMaximums",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[5, 2, 7, 1, 0, 3], 3], expected: [7, 7, 7, 3] },
      { args: [[4, -4], 1], expected: [4, -4] },
      { args: [[9, 8, 7, 6], 2], expected: [9, 8, 7] },
      { args: [[-3, -1, -2], 3], expected: [-1] },
      { args: [[6, 6, 1, 2, 5, 4], 2], expected: [6, 6, 2, 5, 5] },
    ],
  },
  {
    id: "find-shuffled-word",
    title: "Find a Shuffled Word",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given strings `text` and `word`, return `true` if the letters of `word`, in any order, appear side by side somewhere in `text`. Every letter of `word` must be used exactly once, with no other letters in between. The original order counts too.\n\nReturn `false` if there is no such place.",
    examples: [
      { input: 'text = "xxtacq", word = "cat"', output: "true", explanation: '"tac" is a shuffle of "cat".' },
      { input: 'text = "caat", word = "cat"', output: "false", explanation: "All the letters are there, but never side by side without an extra a." },
    ],
    constraints: ["1 ≤ text.length, word.length ≤ 10⁴", "Lowercase English letters only"],
    name: "findShuffled",
    params: [["text", "string", "String"], ["word", "string", "String"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: ["xxtacq", "cat"], expected: true },
      { args: ["caat", "cat"], expected: false },
      { args: ["go", "goo"], expected: false },
      { args: ["planet", "planet"], expected: true },
      { args: ["abcbdeeb", "bee"], expected: true },
    ],
  },
]);
