import { questionsOn } from "../question";

export const GREEDY = questionsOn("Greedy and intervals", [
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
    name: "merge",
    params: [["intervals", "number[][]", "int[][]"]],
    returns: ["number[][]", "int[][]"],
    tests: [
      { args: [[[1, 3], [2, 6], [8, 10], [15, 18]]], expected: [[1, 6], [8, 10], [15, 18]] },
      { args: [[[1, 4], [4, 5]]], expected: [[1, 5]] },
      { args: [[[1, 4], [0, 4]]], expected: [[0, 4]] },
      { args: [[[1, 10], [2, 3]]], expected: [[1, 10]] },
    ],
  },
  {
    id: "last-stone",
    title: "Can You Reach the Last Stone?",
    difficulty: "Medium",
    minutes: 20,
    description:
      "Stones are laid in a row across a river, and you stand on the first one. From stone `i` you can jump forward by any whole number of stones from `1` up to `jumps[i]`. If `jumps[i]` is `0`, you cannot move on from that stone.\n\nReturn `true` if you can get to the last stone, and `false` if not. If there is only one stone, you are already there, so return `true`.",
    examples: [
      { input: "jumps = [2,0,3,1,0,4]", output: "true", explanation: "Jump 2 stones, then 3 stones." },
      { input: "jumps = [1,2,0,0,5]", output: "false", explanation: "Every path stops on stone 2 or stone 3, counting from 0." },
    ],
    constraints: ["1 ≤ jumps.length ≤ 10⁴", "0 ≤ jumps[i] ≤ 10⁴"],
    name: "canReachLast",
    params: [["jumps", "number[]", "int[]"]],
    returns: ["boolean", "boolean"],
    tests: [
      { args: [[2, 0, 3, 1, 0, 4]], expected: true },
      { args: [[1, 2, 0, 0, 5]], expected: false },
      { args: [[0]], expected: true },
      { args: [[0, 1]], expected: false },
      { args: [[4, 0, 0, 0, 0]], expected: true },
    ],
  },
  {
    id: "most-talks",
    title: "Most Talks One Person Can Attend",
    difficulty: "Medium",
    minutes: 25,
    description:
      "Each item in `talks` is `[start, end]`, the times when a talk begins and ends. You can only be at one talk at a time, and you must stay for the whole talk.\n\nReturn the largest number of talks you can attend. You can go to a talk that starts at the exact moment another one ends. If there are no talks, return `0`.",
    examples: [
      {
        input: "talks = [[9,12],[10,11],[11,13],[13,14]]",
        output: "3",
        explanation: "Attend [10,11], [11,13] and [13,14].",
      },
      { input: "talks = [[1,5],[2,6],[3,7]]", output: "1" },
    ],
    constraints: ["0 ≤ talks.length ≤ 10⁴", "0 ≤ start < end ≤ 10⁶"],
    name: "mostTalks",
    params: [["talks", "number[][]", "int[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[[9, 12], [10, 11], [11, 13], [13, 14]]], expected: 3 },
      { args: [[[1, 5], [2, 6], [3, 7]]], expected: 1 },
      { args: [[]], expected: 0 },
      { args: [[[0, 10], [5, 6], [1, 2], [3, 4]]], expected: 3 },
      { args: [[[4, 7], [1, 5], [6, 10]]], expected: 2 },
    ],
  },
  {
    id: "fewest-rooms",
    title: "Fewest Meeting Rooms",
    difficulty: "Medium",
    minutes: 25,
    description:
      "Each item in `meetings` is `[start, end]`, the times when a meeting begins and ends. Every meeting needs a room for its whole length, and a room can hold one meeting at a time.\n\nReturn the smallest number of rooms needed to hold all the meetings. A meeting can use a room at the exact moment another one ends there. If there are no meetings, return `0`.",
    examples: [
      {
        input: "meetings = [[9,11],[10,12],[11,13]]",
        output: "2",
        explanation: "The first and last meetings can share a room.",
      },
      { input: "meetings = [[1,4],[4,6]]", output: "1" },
    ],
    constraints: ["0 ≤ meetings.length ≤ 10⁴", "0 ≤ start < end ≤ 10⁶"],
    name: "fewestRooms",
    params: [["meetings", "number[][]", "int[][]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[[9, 11], [10, 12], [11, 13]]], expected: 2 },
      { args: [[[1, 4], [4, 6]]], expected: 1 },
      { args: [[]], expected: 0 },
      { args: [[[3, 8], [3, 8], [3, 8], [3, 8]]], expected: 4 },
      { args: [[[12, 15], [1, 20], [6, 9], [2, 5], [8, 12]]], expected: 3 },
    ],
  },
  {
    id: "round-trip",
    title: "Where to Start the Round Trip",
    difficulty: "Medium",
    minutes: 25,
    description:
      "Charging stations stand along a circular road. An electric van gains `charge[i]` units at station `i`, and uses `cost[i]` units to drive from station `i` to the next one. After the last station, the next one is station `0`.\n\nThe van starts at a station with an empty battery, charges there, and drives once around the whole circle in station order, charging at every station it passes. The battery never gets full. The van may arrive with exactly `0` units left, but it cannot run out before it arrives.\n\nReturn the index of a station where the van can start and get all the way back to that station. If more than one works, return the smallest index. If none works, return `-1`.",
    examples: [
      {
        input: "charge = [3,1,6,2], cost = [4,2,2,3]",
        output: "2",
        explanation: "Starting at station 2, the van arrives at each next station with 4, 3, 2 and then 1 units left.",
      },
      { input: "charge = [2,3], cost = [3,3]", output: "-1" },
    ],
    constraints: ["1 ≤ charge.length ≤ 10⁴", "cost.length = charge.length", "0 ≤ charge[i], cost[i] ≤ 10⁴"],
    name: "whereToStart",
    params: [["charge", "number[]", "int[]"], ["cost", "number[]", "int[]"]],
    returns: ["number", "int"],
    tests: [
      { args: [[3, 1, 6, 2], [4, 2, 2, 3]], expected: 2 },
      { args: [[2, 3], [3, 3]], expected: -1 },
      { args: [[5], [5]], expected: 0 },
      { args: [[4, 4, 4], [4, 4, 4]], expected: 0 },
      { args: [[1, 5, 1, 1], [2, 1, 3, 2]], expected: 1 },
    ],
  },
]);
