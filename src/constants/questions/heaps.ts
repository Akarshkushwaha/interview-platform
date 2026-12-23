import { questionsOn } from "../question";

export const HEAPS = questionsOn("Heaps", [
  {
    id: "top-k-frequent",
    title: "Most Common Numbers",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given an array `nums` and a number `k`, return the `k` numbers that appear most often. The answer can be in any order, and the tests never have a tie for the last place.\n\nCan you do better than sorting everything?",
    examples: [
      { input: "nums = [4,4,4,7,7,1], k = 2", output: "[4,7]" },
      { input: "nums = [9], k = 1", output: "[9]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "1 ≤ k ≤ how many different numbers there are"],
    name: "mostCommon",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["number[]", "int[]"],
    unordered: true,
    tests: [
      { args: [[4, 4, 4, 7, 7, 1], 2], expected: [4, 7] },
      { args: [[9], 1], expected: [9] },
      { args: [[-1, 2, -1, 2, 3, 2], 1], expected: [2] },
      { args: [[5, 6, 7], 3], expected: [5, 6, 7] },
    ],
  },
  {
    id: "kth-largest",
    title: "K-th Largest Number",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Given an array `nums` and a number `k`, return the number that would be in place `k` if the array were sorted from largest to smallest. Places start at `1`, so `k = 1` means the largest number.\n\nEqual numbers each take their own place.\n\nCan you do better than sorting everything?",
    examples: [
      { input: "nums = [7,12,3,9,5], k = 2", output: "9" },
      { input: "nums = [8,8,6], k = 2", output: "8", explanation: "The two 8s take places 1 and 2." },
    ],
    constraints: ["1 ≤ k ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i] ≤ 10⁹"],
    name: "kthLargest",
    params: [["nums", "number[]", "int[]"], ["k", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [[7, 12, 3, 9, 5], 2], expected: 9 },
      { args: [[8, 8, 6], 2], expected: 8 },
      { args: [[4], 1], expected: 4 },
      { args: [[-1, -6, -3], 3], expected: -6 },
      { args: [[10, 2, 10, 7, 7, 1], 4], expected: 7 },
    ],
  },
  {
    id: "closest-points",
    title: "Points Closest to the Centre",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Each item in `points` is a point `[x, y]` on a flat map. The centre of the map is `[0, 0]`.\n\nReturn the `k` points that are closest to the centre, measured in a straight line. The points can be in any order, but keep each one as `[x, y]`. No two points are the same distance from the centre.\n\nCan you do better than sorting everything?",
    examples: [
      { input: "points = [[2,3],[-1,1],[5,0]], k = 2", output: "[[-1,1],[2,3]]" },
      {
        input: "points = [[10,0],[7,7]], k = 1",
        output: "[[7,7]]",
        explanation: "7 * 7 + 7 * 7 = 98 is less than 10 * 10 = 100, so [7,7] is closer.",
      },
    ],
    constraints: ["1 ≤ k ≤ points.length ≤ 10⁴", "-10⁴ ≤ x, y ≤ 10⁴"],
    name: "closestPoints",
    params: [["points", "number[][]", "int[][]"], ["k", "number", "int"]],
    returns: ["number[][]", "int[][]"],
    unordered: true,
    tests: [
      { args: [[[2, 3], [-1, 1], [5, 0]], 2], expected: [[-1, 1], [2, 3]] },
      { args: [[[10, 0], [7, 7]], 1], expected: [[7, 7]] },
      { args: [[[0, 0]], 1], expected: [[0, 0]] },
      { args: [[[1, 2], [-6, 1], [0, -2], [3, 4]], 3], expected: [[0, -2], [1, 2], [3, 4]] },
      { args: [[[-7, -1], [6, 4]], 2], expected: [[-7, -1], [6, 4]] },
    ],
  },
  {
    id: "last-robot",
    title: "Last Robot Standing",
    difficulty: "Easy",
    minutes: 15,
    description:
      "`power[i]` is the power of robot `i`. In every round, the two robots with the most power fight:\n\n- If their power is equal, both are out.\n- If not, the weaker robot is out. The stronger one stays, and its power drops by the power of the robot it beat.\n\nRounds go on until at most one robot is left. Return the power of that robot, or `0` if none is left.",
    examples: [
      {
        input: "power = [9,4,7,1]",
        output: "1",
        explanation: "9 beats 7 and drops to 2. Then 4 beats 2 and drops to 2. Then 2 beats 1 and drops to 1.",
      },
      { input: "power = [5,5]", output: "0" },
    ],
    constraints: ["1 ≤ power.length ≤ 10⁴", "1 ≤ power[i] ≤ 10⁶"],
    name: "lastRobot",
    params: [["power", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[9, 4, 7, 1]], expected: 1 },
      { args: [[5, 5]], expected: 0 },
      { args: [[6]], expected: 6 },
      { args: [[10, 3, 2]], expected: 5 },
      { args: [[8, 3, 8, 2, 3]], expected: 2 },
    ],
  },
  {
    id: "running-median",
    title: "Running Median",
    difficulty: "Hard",
    minutes: 35,
    description:
      "The numbers in `nums` arrive one at a time, from left to right. After each new number, find the median of all the numbers seen so far.\n\nThe median is the middle number once they are sorted. If there is an even number of them, it is the average of the two middle numbers, which can end in `.5`.\n\nReturn an array with the median after each number. Sorting again every time is too slow. Aim for O(log n) per number.",
    examples: [
      {
        input: "nums = [6,1,4,9]",
        output: "[6,3.5,4,5]",
        explanation: "The numbers seen so far are [6], then [1,6], then [1,4,6], then [1,4,6,9].",
      },
      { input: "nums = [3,3,3]", output: "[3,3,3]" },
    ],
    constraints: ["1 ≤ nums.length ≤ 10⁵", "-10⁶ ≤ nums[i] ≤ 10⁶"],
    name: "runningMedian",
    params: [["nums", "number[]", "int[]"]],
    returns: ["number[]", "double[]"],
    tests: [
      { args: [[6, 1, 4, 9]], expected: [6, 3.5, 4, 5] },
      { args: [[3, 3, 3]], expected: [3, 3, 3] },
      { args: [[8]], expected: [8] },
      { args: [[-2, -5, 0, -9]], expected: [-2, -3.5, -2, -3.5] },
      { args: [[1, 2, 3, 4, 5]], expected: [1, 1.5, 2, 2.5, 3] },
    ],
  },
  {
    id: "task-cooldown",
    title: "Jobs With a Rest Time",
    difficulty: "Medium",
    minutes: 30,
    description:
      "A machine has a list of `jobs`. Each job is a capital letter that names its type, and each one takes exactly 1 minute. The machine runs one job at a time, and you may choose any order.\n\nAfter a job ends, at least `rest` minutes must pass before another job of the same type starts. In that time the machine can run other types or do nothing.\n\nReturn the smallest number of minutes from the start of the first job to the end of the last one. No rest is needed after the last job.",
    examples: [
      {
        input: 'jobs = ["A","A","A","B"], rest = 2',
        output: "7",
        explanation: "One best order is A, B, wait, A, wait, wait, A.",
      },
      { input: 'jobs = ["A","A","B","B"], rest = 1', output: "4", explanation: "A, B, A, B needs no waiting." },
    ],
    constraints: ["1 ≤ jobs.length ≤ 10⁴", "0 ≤ rest ≤ 100", "Each job is a letter from A to Z."],
    name: "jobsWithRest",
    params: [["jobs", "string[]", "String[]"], ["rest", "number", "int"]],
    returns: ["number", "int"],
    tests: [
      { args: [["A", "A", "A", "B"], 2], expected: 7 },
      { args: [["A", "A", "B", "B"], 1], expected: 4 },
      { args: [["C"], 5], expected: 1 },
      { args: [["X", "X", "Y", "Y", "Z"], 3], expected: 6 },
      { args: [["A", "A", "A", "B", "B", "C", "C", "D", "D"], 1], expected: 9 },
    ],
  },
]);
