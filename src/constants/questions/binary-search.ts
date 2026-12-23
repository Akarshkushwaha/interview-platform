import { questionsOn } from "../question";

export const BINARY_SEARCH = questionsOn("Binary search", [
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
    name: "search",
    params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[-1, 0, 3, 5, 9, 12], 9], expected: 4 },
      { args: [[-1, 0, 3, 5, 9, 12], 2], expected: -1 },
      { args: [[5], 5], expected: 0 },
      { args: [[1, 2], 2], expected: 1 },
    ],
  },
  {
    id: "first-last-position",
    title: "First and Last Position",
    difficulty: "Medium",
    minutes: 20,
    description:
      "The array `nums` is sorted from smallest to largest, and a number may appear many times.\n\nReturn `[first, last]`, the indices of the first and the last place where `target` appears. If it appears once, both are the same. If it is not there, return `[-1,-1]`.\n\nYour solution should run in O(log n), even when every number is the same.",
    examples: [
      { input: "nums = [1,3,3,3,8,9], target = 3", output: "[1,3]" },
      { input: "nums = [2,4,6], target = 5", output: "[-1,-1]" },
    ],
    constraints: ["0 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i], target ≤ 10⁹"],
    name: "firstAndLast",
    params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
    returns: ["number[]", "int[]"],
    tests: [
      { args: [[1, 3, 3, 3, 8, 9], 3], expected: [1, 3] },
      { args: [[2, 4, 6], 5], expected: [-1, -1] },
      { args: [[], 1], expected: [-1, -1] },
      { args: [[5, 5, 5, 5], 5], expected: [0, 3] },
      { args: [[1, 2, 2, 10], 10], expected: [3, 3] },
    ],
  },
  {
    id: "search-rotated",
    title: "Search a Rotated Array",
    difficulty: "Medium",
    minutes: 25,
    description:
      "An array of different numbers was sorted from smallest to largest. Then it was rotated: some numbers were taken from the front and put at the end, in the same order. For example, `[1,2,3,4]` can become `[3,4,1,2]`. It is also possible that nothing was moved.\n\nGiven the array `nums` after this change and a number `target`, return the index of `target` in `nums`, or `-1` if it is not there.\n\nYour solution should run in O(log n).",
    examples: [
      { input: "nums = [30,42,55,4,11,18], target = 11", output: "4" },
      { input: "nums = [9,2,6], target = 5", output: "-1" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i], target ≤ 10⁹", "All values in nums are unique."],
    name: "searchRotated",
    params: [["nums", "number[]", "int[]"], ["target", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[30, 42, 55, 4, 11, 18], 11], expected: 4 },
      { args: [[9, 2, 6], 5], expected: -1 },
      { args: [[1, 4, 8, 12], 12], expected: 3 },
      { args: [[6, 1], 1], expected: 1 },
      { args: [[14, 20, 25, 31, 2], 14], expected: 0 },
    ],
  },
  {
    id: "rotated-minimum",
    title: "Smallest in a Rotated Array",
    difficulty: "Medium",
    minutes: 20,
    description:
      "An array of different numbers was sorted from smallest to largest. Then some numbers were taken from the front and put at the end, in the same order. For example, `[1,2,3,4]` can become `[4,1,2,3]`. It is also possible that nothing was moved.\n\nGiven the array `nums` after this change, return its smallest number.\n\nReading every number is too slow. Your solution should run in O(log n).",
    examples: [
      { input: "nums = [23,31,40,5,12]", output: "5" },
      { input: "nums = [2,6,9]", output: "2", explanation: "Nothing was moved, so the first number is the smallest." },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹", "All values in nums are unique."],
    name: "smallestRotated",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[23, 31, 40, 5, 12]], expected: 5 },
      { args: [[2, 6, 9]], expected: 2 },
      { args: [[8]], expected: 8 },
      { args: [[4, -7]], expected: -7 },
      { args: [[10, -20, -10, 0, 5]], expected: -20 },
    ],
  },
  {
    id: "square-root",
    title: "Square Root Rounded Down",
    difficulty: "Easy",
    minutes: 15,
    description:
      "Given a whole number `n`, return its square root rounded down. In other words, return the largest whole number whose square is not more than `n`.\n\nDo not use a built-in square root or power function. Aim for O(log n) time.",
    examples: [
      { input: "n = 30", output: "5", explanation: "5 * 5 = 25 fits, but 6 * 6 = 36 is too big." },
      { input: "n = 49", output: "7" },
    ],
    constraints: ["0 ≤ n ≤ 2 * 10⁹"],
    name: "squareRoot",
    params: [["n", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [30], expected: 5 },
      { args: [49], expected: 7 },
      { args: [0], expected: 0 },
      { args: [1], expected: 1 },
      { args: [2000000000], expected: 44721 },
    ],
  },
  {
    id: "slowest-speed",
    title: "Slowest Speed That Finishes in Time",
    difficulty: "Medium",
    minutes: 25,
    description:
      "A machine polishes tiles. The tiles come in batches, and `batches[i]` is the number of tiles in batch `i`.\n\nYou set one speed, a whole number of tiles per hour, and it stays the same for the whole job. In each hour the machine works on one batch only. If that batch is finished early, the machine waits for the next hour to start. A batch that is not finished can be continued in another hour.\n\nReturn the slowest speed that finishes every batch in at most `hours` hours.",
    examples: [
      {
        input: "batches = [8,5,12], hours = 6",
        output: "5",
        explanation: "At speed 5 the batches take 2 + 1 + 3 = 6 hours. At speed 4 they take 2 + 2 + 3 = 7 hours, which is too long.",
      },
      { input: "batches = [9,4], hours = 2", output: "9", explanation: "There is one hour for each batch, so the biggest batch must fit in one hour." },
    ],
    constraints: ["1 ≤ batches.length ≤ 10⁴", "1 ≤ batches[i] ≤ 10⁹", "batches.length ≤ hours ≤ 10⁹"],
    name: "slowestSpeed",
    params: [["batches", "number[]", "int[]"], ["hours", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[8, 5, 12], 6], expected: 5 },
      { args: [[9, 4], 2], expected: 9 },
      { args: [[7, 3, 11, 2], 23], expected: 1 },
      { args: [[20, 20, 20], 7], expected: 10 },
      { args: [[1000000000, 1], 3], expected: 500000000 },
    ],
  },
  {
    id: "median-two-arrays",
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    minutes: 40,
    description:
      "The arrays `a` and `b` are both sorted from smallest to largest. Imagine all their numbers together in one sorted list.\n\nReturn the median of that list. The median is the middle number. If the list has an even number of items, it is the average of the two middle numbers, which can end in `.5`.\n\nOne of the arrays may be empty, but never both. Merging them works, but aim for O(log(m + n)) time, where `m` and `n` are the two lengths.",
    examples: [
      { input: "a = [1,8], b = [4,10,12]", output: "8", explanation: "Together they are [1,4,8,10,12], and 8 is in the middle." },
      { input: "a = [2], b = [5]", output: "3.5", explanation: "(2 + 5) / 2 = 3.5." },
    ],
    constraints: ["0 ≤ a.length, b.length ≤ 10⁵", "1 ≤ a.length + b.length", "-10⁶ ≤ a[i], b[i] ≤ 10⁶"],
    name: "medianOfTwo",
    params: [["a", "number[]", "int[]"], ["b", "number[]", "int[]"]],
    returns: ["number", "double"],
    tests: [
      { args: [[1, 8], [4, 10, 12]], expected: 8 },
      { args: [[2], [5]], expected: 3.5 },
      { args: [[], [7]], expected: 7 },
      { args: [[1, 2, 3], [10, 11, 12]], expected: 6.5 },
      { args: [[-5, -3], [-4, -2, 0, 1]], expected: -2.5 },
    ],
  },
]);
