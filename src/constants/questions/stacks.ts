import { questionsOn } from "../question";

export const STACKS = questionsOn("Stacks", [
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
    name: "isValid",
    params: [["s", "string", "String"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: ["()[]{}"], expected: true },
      { args: ["(]"], expected: false },
      { args: ["([{}])"], expected: true },
      { args: ["([)]"], expected: false },
      { args: ["("], expected: false },
    ],
  },
  {
    id: "min-stack",
    title: "Stack That Knows Its Minimum",
    difficulty: "Medium",
    minutes: 20,
    description:
      'Build a stack of numbers that can also tell you its smallest number at any moment.\n\nYou get a list of `steps` to run in order, starting with an empty stack:\n\n- `["push", x]` puts `x` on top.\n- `["pop"]` removes the top number.\n- `["top"]` reads the top number and leaves it there.\n- `["min"]` reads the smallest number in the stack and leaves it there.\n\nReturn the results of all `top` and `min` steps, in order. If there are none, return an empty array.\n\nEach step should take O(1) time.',
    examples: [
      {
        input: 'steps = [["push",6],["push",3],["min"],["pop"],["min"],["top"]]',
        output: "[3,6,6]",
        explanation: "After 3 is removed, only 6 is left, so it is both the smallest and the top.",
      },
      {
        input: 'steps = [["push",2],["push",2],["pop"],["min"]]',
        output: "[2]",
        explanation: "Only one of the two 2s was removed.",
      },
    ],
    constraints: ["1 ≤ steps.length ≤ 10⁵", "-10⁹ ≤ x ≤ 10⁹", "pop, top and min are never used on an empty stack."],
    name: "runMinStack",
    params: [["steps", "(string | number)[][]", "Object[][]"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[["push", 6], ["push", 3], ["min"], ["pop"], ["min"], ["top"]]], expected: [3, 6, 6] },
      { args: [[["push", 2], ["push", 2], ["pop"], ["min"]]], expected: [2] },
      {
        args: [[["push", -1], ["push", 4], ["top"], ["min"], ["push", -8], ["min"], ["pop"], ["pop"], ["top"]]],
        expected: [4, -1, -8, -1],
      },
      { args: [[["push", 5], ["pop"], ["push", 9], ["min"], ["top"]]], expected: [9, 9] },
      { args: [[["push", 1], ["pop"]]], expected: [] },
    ],
  },
  {
    id: "reverse-polish",
    title: "Reverse Polish Calculator",
    difficulty: "Medium",
    minutes: 20,
    description:
      "In reverse Polish notation, an operator comes after its two numbers. So `5 - 2` is written `5 2 -`, and no brackets are ever needed.\n\nThe array `tokens` holds one calculation in this form. Each token is a whole number or one of `+`, `-`, `*`, `/`. An operator uses the two most recent values that have not been used yet, keeps them in the order they appeared, and puts its result in their place.\n\nDivision drops the part after the decimal point, so `7 / 2` is `3` and `-7 / 2` is `-3`.\n\nReturn the final value.",
    examples: [
      { input: 'tokens = ["7","2","-","3","*"]', output: "15", explanation: "(7 - 2) * 3 = 15." },
      { input: 'tokens = ["9","4","/","1","+"]', output: "3", explanation: "9 / 4 becomes 2, and 2 + 1 = 3." },
    ],
    constraints: [
      "1 ≤ tokens.length ≤ 10⁴",
      "The calculation is always valid and never divides by zero.",
      "Every value along the way fits in a 32-bit integer.",
    ],
    name: "reversePolish",
    params: [["tokens", "string[]", "String[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [["7", "2", "-", "3", "*"]], expected: 15 },
      { args: [["9", "4", "/", "1", "+"]], expected: 3 },
      { args: [["42"]], expected: 42 },
      { args: [["-7", "2", "/"]], expected: -3 },
      { args: [["20", "6", "4", "2", "-", "*", "-"]], expected: 8 },
    ],
  },
  {
    id: "warmer-day",
    title: "Days Until a Warmer Day",
    difficulty: "Medium",
    minutes: 20,
    description:
      "`temps[i]` is the temperature on day `i`.\n\nFor each day, find how many days you have to wait for a warmer one. A day with the same temperature is not warmer. If no later day is warmer, use `0`.\n\nReturn the waiting times as an array, in the same order as the days. Aim for O(n) time.",
    examples: [
      {
        input: "temps = [18,21,19,17,23,20]",
        output: "[1,3,2,1,0,0]",
        explanation: "Day 1 is 21 degrees. The next warmer day is day 4, so the wait is 3 days.",
      },
      { input: "temps = [12,12,15]", output: "[2,1,0]" },
    ],
    constraints: ["1 ≤ temps.length ≤ 10⁵", "-50 ≤ temps[i] ≤ 60"],
    name: "daysUntilWarmer",
    params: [["temps", "number[]", "int[]"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[18, 21, 19, 17, 23, 20]], expected: [1, 3, 2, 1, 0, 0] },
      { args: [[12, 12, 15]], expected: [2, 1, 0] },
      { args: [[30]], expected: [0] },
      { args: [[25, 22, 20]], expected: [0, 0, 0] },
      { args: [[-3, -5, -4, 0, -1]], expected: [3, 1, 1, 0, 0] },
    ],
  },
  {
    id: "next-greater",
    title: "Next Greater Number",
    difficulty: "Medium",
    minutes: 20,
    description:
      "For each number in `nums`, look to its right and find the first number that is greater than it. An equal number does not count.\n\nReturn an array with these numbers, in the same order as `nums`. Use `-1` where there is no greater number to the right.\n\nAim for O(n) time.",
    examples: [
      {
        input: "nums = [5,2,8,3,6]",
        output: "[8,8,-1,6,-1]",
        explanation: "For 5, the first greater number to the right is 8. Nothing to the right of 8 is greater than it.",
      },
      { input: "nums = [4,4,7]", output: "[7,7,-1]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "0 ≤ nums[i] ≤ 10⁹"],
    name: "nextGreater",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[5, 2, 8, 3, 6]], expected: [8, 8, -1, 6, -1] },
      { args: [[4, 4, 7]], expected: [7, 7, -1] },
      { args: [[9]], expected: [-1] },
      { args: [[6, 5, 1]], expected: [-1, -1, -1] },
      { args: [[0, 3, 1, 2, 10, 4]], expected: [3, 10, 2, 10, -1, -1] },
    ],
  },
  {
    id: "largest-rectangle",
    title: "Largest Rectangle in a Bar Chart",
    difficulty: "Hard",
    minutes: 35,
    description:
      "A bar chart has bars standing side by side with no gaps. Every bar is `1` wide, and `heights[i]` is the height of bar `i`.\n\nReturn the area of the largest rectangle that fits completely inside the bars. The rectangle stands on the ground line and may stretch across several neighbouring bars. Its height cannot be more than the shortest bar it covers.\n\nAim for O(n) time.",
    examples: [
      {
        input: "heights = [3,5,4,1,2]",
        output: "9",
        explanation: "The first three bars are all at least 3 high, so a rectangle 3 wide and 3 high fits.",
      },
      { input: "heights = [2,0,3]", output: "3", explanation: "The last bar alone gives 1 * 3." },
    ],
    constraints: ["1 ≤ heights.length ≤ 10⁵", "0 ≤ heights[i] ≤ 10⁴"],
    name: "largestRectangle",
    params: [["heights", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[3, 5, 4, 1, 2]], expected: 9 },
      { args: [[2, 0, 3]], expected: 3 },
      { args: [[0, 0]], expected: 0 },
      { args: [[4, 4, 4, 4]], expected: 16 },
      { args: [[1, 2, 3, 4, 5]], expected: 9 },
    ],
  },
  {
    id: "decode-string",
    title: "Unpack a Repeated String",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A text was made shorter by writing repeated parts as `count[part]`. For example, `3[ab]` means `ababab`. A part can have other repeated parts inside it. Letters outside any brackets appear once, as they are.\n\nGiven the short form `s`, return the full text.",
    examples: [
      { input: 's = "2[xy]z"', output: '"xyxyz"' },
      { input: 's = "2[a3[b]]"', output: '"abbbabbb"', explanation: "The inside becomes abbb first, and then it is repeated twice." },
    ],
    constraints: [
      "1 ≤ s.length ≤ 100, and the full text has at most 10⁵ letters",
      "s has only lowercase letters, digits and square brackets, and is always valid.",
      "Each count is from 1 to 300 and is followed by brackets that are not empty.",
    ],
    name: "unpackString",
    params: [["s", "string", "String"]],
    returns: ["string", "String"],
    tests: [
      { args: ["2[xy]z"], expected: "xyxyz" },
      { args: ["2[a3[b]]"], expected: "abbbabbb" },
      { args: ["hello"], expected: "hello" },
      { args: ["12[k]"], expected: "kkkkkkkkkkkk" },
      { args: ["a2[b]c3[d2[e]]"], expected: "abbcdeedeedee" },
    ],
  },
]);
