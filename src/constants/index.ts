// Pure data: imported by both the web app and the Convex functions, so keep it
// free of React or icon imports.
import { LANGUAGE_IDS, type CodeQuestion, type LanguageId } from "./question";
import { ARRAYS } from "./questions/arrays";
import { BACKTRACKING } from "./questions/backtracking";
import { BINARY_SEARCH } from "./questions/binary-search";
import { BITS } from "./questions/bits";
import { DYNAMIC_PROGRAMMING } from "./questions/dynamic-programming";
import { GRAPHS } from "./questions/graphs";
import { GREEDY } from "./questions/greedy";
import { HEAPS } from "./questions/heaps";
import { LINKED_LISTS } from "./questions/linked-lists";
import { SLIDING_WINDOW } from "./questions/sliding-window";
import { STACKS } from "./questions/stacks";
import { STRINGS } from "./questions/strings";
import { TREES } from "./questions/trees";
import { TWO_POINTERS } from "./questions/two-pointers";

export { LANGUAGE_IDS, TOPICS } from "./question";
export type { CodeQuestion, Json, Kind, LanguageId, TestCase, Topic } from "./question";

export const LANGUAGES: { id: LanguageId; name: string; runnable: boolean }[] = [
  { id: "javascript", name: "JavaScript", runnable: true },
  { id: "typescript", name: "TypeScript", runnable: true },
  { id: "python", name: "Python", runnable: true },
  { id: "java", name: "Java", runnable: false },
  { id: "cpp", name: "C++", runnable: false },
  // A plain page for thinking in words. It travels with the languages, so it is saved and shared like them.
  { id: "notepad", name: "Notepad", runnable: false },
];

export const CODING_QUESTIONS: CodeQuestion[] = [
  ...ARRAYS,
  ...STRINGS,
  ...TWO_POINTERS,
  ...SLIDING_WINDOW,
  ...STACKS,
  ...BINARY_SEARCH,
  ...LINKED_LISTS,
  ...TREES,
  ...HEAPS,
  ...BACKTRACKING,
  ...GRAPHS,
  ...DYNAMIC_PROGRAMMING,
  ...GREEDY,
  ...BITS,
];

/** Places for questions an interviewer brings along. The text is a shared document, not part of this list. */
export const OWN_QUESTIONS = [
  { id: "own-1", title: "Your own question", topic: "Write your own" },
  { id: "own-2", title: "Your own question 2", topic: "Write your own" },
  { id: "own-3", title: "Your own question 3", topic: "Write your own" },
];
export const isOwnQuestion = (id: string) => OWN_QUESTIONS.some((q) => q.id === id);

// There are no tests to call a function, so printing is how the code shows its answer.
const OWN_STARTER: Record<LanguageId, string> = {
  javascript: "// Write your solution here. Use console.log to see the result.\n\n",
  typescript: "// Write your solution here. Use console.log to see the result.\n\n",
  python: "# Write your solution here. Use print to see the result.\n\n",
  java: "class Solution {\n    // Write your solution here\n\n}\n",
  cpp: "#include <bits/stdc++.h>\nusing namespace std;\n\n// Write your solution here\n\n",
  notepad: "",
};

/** The blank design board, which has room for a question of the interviewer's own. */
export const OPEN_BOARD = "open-board";

export interface DesignPrompt {
  id: string;
  title: string;
  topic: string;
  minutes: number;
  brief: string;
  /** Missing on the blank sheet. */
  difficulty?: "Easy" | "Medium" | "Hard";
  /** What the system must do. */
  features: string[];
  /** How big, fast and reliable it must be. */
  requirements: string[];
  probes: string[];
}

export const DESIGN_PROMPTS: DesignPrompt[] = [
  {
    id: OPEN_BOARD,
    title: "Your own question",
    topic: "Write your own",
    minutes: 45,
    brief: "A blank sheet. Use it for a problem of your own, or to explain an idea.",
    features: [],
    requirements: [],
    probes: [],
  },
  {
    id: "url-shortener",
    title: "URL shortener",
    topic: "Warm-up",
    minutes: 35,
    brief: "Design a service that turns long links into short ones and redirects visitors.",
    difficulty: "Easy",
    features: ["Paste a long link and get a short one back", "Opening the short link sends the visitor to the original page", "A person can choose their own short name, if it is free", "The owner can see how often a link was opened"],
    requirements: ["100 million new links a month", "Reads outnumber writes 100 to 1", "Links never change once created"],
    probes: ["How are short codes generated without collisions?", "What happens when one link goes viral?", "How would you count clicks?"],
  },
  {
    id: "leaderboard",
    title: "Game leaderboard",
    topic: "Warm-up",
    minutes: 30,
    brief: "Design a leaderboard for an online game that shows the top players and your own rank.",
    difficulty: "Easy",
    features: ["A finished game adds its score to the player's total", "Anyone can see the top players", "A player can see their own rank and who is just above and below", "Boards exist for today, this week and all time"],
    requirements: [
      "25 million players, 2 million active at once",
      "A new score shows up within a second",
      "Each player sees the top 100 and the 10 players around them",
    ],
    probes: [
      "How do you find one player's rank without sorting everyone?",
      "How do weekly boards start fresh?",
      "How do you spot a fake score?",
    ],
  },
  {
    id: "autocomplete",
    title: "Search suggestions",
    topic: "Warm-up",
    minutes: 35,
    brief: "Design the suggestions that appear under a search box while someone types.",
    difficulty: "Easy",
    features: ["Typing shows up to ten likely searches", "The most popular matches come first", "Picking a suggestion runs that search", "Trending searches start to appear without a restart"],
    requirements: [
      "5 billion searches a day",
      "Suggestions appear within 100 ms",
      "New popular searches show up within an hour",
    ],
    probes: [
      "Which data structure finds words by their first letters?",
      "What can be prepared ahead of time, and what cannot?",
      "How do you keep harmful suggestions out?",
    ],
  },
  {
    id: "chat",
    title: "Group chat",
    topic: "Social and messaging",
    minutes: 45,
    brief: "Design a messaging app with one-to-one and group conversations.",
    difficulty: "Medium",
    features: ["Send text messages to one person or a group", "See whether a message was sent, delivered and read", "Messages sent while you were offline arrive when you return", "See who is online"],
    requirements: ["50 million daily users", "Groups of up to 500 people", "Messages arrive in order and survive a lost connection"],
    probes: ["How does a message reach someone who is offline?", "Where does ordering get decided?", "How do you show who is online?"],
  },
  {
    id: "news-feed",
    title: "Social feed",
    topic: "Social and messaging",
    minutes: 45,
    brief: "Design the home feed of a social app: people follow others and see their newest posts first.",
    difficulty: "Medium",
    features: ["Follow and unfollow other people", "Publish a post with text and pictures", "Scroll a feed of posts from the people you follow, newest first", "Like and comment on a post"],
    requirements: ["200 million daily users", "The feed opens in under 300 ms", "A new post reaches followers within a few seconds"],
    probes: ["Do you build a feed when someone posts, or when someone reads?", "What changes for an account with 50 million followers?", "How do you load the next page without repeats?"],
  },
  {
    id: "notifications",
    title: "Notification service",
    topic: "Social and messaging",
    minutes: 35,
    brief: "Design one service that other teams use to send push messages, emails and texts.",
    difficulty: "Easy",
    features: ["Other services ask for a push message, email or text through one API", "People choose which messages they want and when", "A message can be scheduled for later", "Senders can check whether a message was delivered"],
    requirements: ["10 million messages a day, with sudden peaks", "Login codes arrive within seconds", "Nobody gets the same message twice"],
    probes: ["What do you do when the email provider is down?", "How do urgent messages get past a large campaign?", "Where do people's preferences and quiet hours fit in?"],
  },
  {
    id: "video-calls",
    title: "Group video calls",
    topic: "Social and messaging",
    minutes: 45,
    brief: "Design video calls for small teams, with screen sharing and recording.",
    difficulty: "Hard",
    features: ["Start a call and invite others with a link", "See and hear everyone, and mute yourself", "Share your screen", "Record a call and watch it later"],
    requirements: [
      "Up to 50 people in one call",
      "Voice delay under 200 ms",
      "A call survives a switch from Wi-Fi to mobile data",
    ],
    probes: [
      "Do people send video to each other, or through a server?",
      "What do you lower first on a slow connection?",
      "How is a call recorded without slowing it down?",
    ],
  },
  {
    id: "ride-matching",
    title: "Ride matching",
    topic: "Shopping, travel and money",
    minutes: 45,
    brief: "Design the part of a ride app that matches a rider with a nearby driver.",
    difficulty: "Hard",
    features: ["A rider asks for a trip from one place to another", "A nearby free driver is offered the trip and may refuse", "The next driver is asked if there is no answer", "The rider watches the driver approach on a map"],
    requirements: ["Drivers report location every 4 seconds", "A match within 3 seconds", "A driver is never offered to two riders at once"],
    probes: ["How do you find nearby drivers quickly?", "How do you stop double booking?", "What breaks first in a busy city?"],
  },
  {
    id: "ticket-booking",
    title: "Ticket booking",
    topic: "Shopping, travel and money",
    minutes: 45,
    brief: "Design a site that sells numbered seats for concerts and films.",
    difficulty: "Medium",
    features: ["Browse shows and see which seats are free", "Hold chosen seats while paying", "Pay and receive a ticket", "Cancel a booking and free the seats"],
    requirements: ["A popular show sells out in minutes", "A seat is held for 10 minutes while someone pays", "The same seat is never sold twice"],
    probes: ["How is a seat held, and what frees it?", "What if the payment succeeds but your server crashes?", "How do you keep the site fair when a million people arrive at once?"],
  },
  {
    id: "payments",
    title: "Payment service",
    topic: "Shopping, travel and money",
    minutes: 45,
    brief: "Design the service an online shop uses to charge cards and give refunds.",
    difficulty: "Hard",
    features: ["Charge a card for an order", "Refund all or part of a payment", "Ask what happened to any payment", "Tell the shop when a payment succeeds or fails"],
    requirements: [
      "1,000 payments a second at peak",
      "A customer is never charged twice",
      "Every change to money can be traced later",
    ],
    probes: [
      "The bank does not answer. Did the payment go through?",
      "How do you make a retry safe?",
      "How do you find a mismatch between your records and the bank's?",
    ],
  },
  {
    id: "food-delivery",
    title: "Food delivery",
    topic: "Shopping, travel and money",
    minutes: 45,
    brief: "Design an app where people order from restaurants and follow the courier on a map.",
    difficulty: "Medium",
    features: ["Browse restaurants nearby and their menus", "Order and pay", "The restaurant accepts the order and marks it ready", "A courier is assigned and can be followed on a map"],
    requirements: [
      "1 million orders a day, most of them at lunch and dinner",
      "Courier position updates every 5 seconds",
      "An order is never lost once it is paid for",
    ],
    probes: [
      "Which steps does an order go through, and who may change each one?",
      "How do you choose a courier?",
      "How does the customer's map update without wearing out the phone?",
    ],
  },
  {
    id: "video-streaming",
    title: "Video streaming",
    topic: "Media and files",
    minutes: 45,
    brief: "Design a service where people upload videos and others watch them on any device.",
    difficulty: "Hard",
    features: ["Upload a video with a title", "Watch a video and skip to any point", "Continue where you stopped on another device", "Search for videos"],
    requirements: ["500 hours of video uploaded every minute", "Playback starts within 2 seconds", "Works on slow mobile networks"],
    probes: ["What happens between upload and first play?", "How does quality change with the viewer's connection?", "How do you keep storage and delivery costs down?"],
  },
  {
    id: "shared-editor",
    title: "Shared document editor",
    topic: "Media and files",
    minutes: 45,
    brief: "Design an editor where several people type in the same document at the same time.",
    difficulty: "Hard",
    features: ["Create a document and share it with others", "Edit together and see each other's cursors", "Go back to an earlier version", "Control who may read and who may edit"],
    requirements: ["Up to 50 people in one document", "Typing appears for others within 200 ms", "Work done offline is not lost"],
    probes: ["Two people type in the same place at the same moment. What happens?", "What do you store: the text, the edits, or both?", "How do you show cursors without overloading the database?"],
  },
  {
    id: "cloud-drive",
    title: "Cloud file storage",
    topic: "Media and files",
    minutes: 45,
    brief: "Design a service that keeps a folder in sync across a person's devices and lets them share files.",
    difficulty: "Hard",
    features: ["Upload, download, move and delete files", "Changes appear on the person's other devices", "Share a file or folder with someone", "Restore an earlier version of a file"],
    requirements: [
      "50 million users with 10 GB each",
      "Files up to 5 GB, and uploads can continue after a break",
      "A change reaches the other devices within 10 seconds",
    ],
    probes: [
      "A small part of a big file changes. What do you upload?",
      "The same file is edited on two offline laptops. What happens?",
      "How do you avoid storing the same file many times?",
    ],
  },
  {
    id: "rate-limiter",
    title: "Rate limiter",
    topic: "Infrastructure",
    minutes: 30,
    brief: "Design a limiter that protects a public API running in several regions.",
    difficulty: "Easy",
    features: ["Count requests for each customer and endpoint", "Refuse requests over the limit and say when to try again", "Change a limit without a restart", "Tell a customer how much of their limit is left"],
    requirements: ["Different limits per customer", "Adds under 5 ms to each request", "Keeps working if its store is down"],
    probes: ["Which algorithm, and why?", "How strict must the count be across regions?", "Fail open or fail closed?"],
  },
  {
    id: "distributed-cache",
    title: "Distributed cache",
    topic: "Infrastructure",
    minutes: 40,
    brief: "Design an in-memory cache that many services share to take load off their databases.",
    difficulty: "Medium",
    features: ["Get, set and delete a value by its key", "Each value can expire after a set time", "Old values make room when memory is full", "Machines can be added or removed while it runs"],
    requirements: [
      "1 million reads a second",
      "Answers in under 2 ms",
      "Losing one machine must not overload the database",
    ],
    probes: [
      "How do you decide which machine holds a key?",
      "A popular key expires and thousands of requests miss at once. What now?",
      "How do you stop old data from being served?",
    ],
  },
  {
    id: "job-scheduler",
    title: "Job scheduler",
    topic: "Infrastructure",
    minutes: 40,
    brief: "Design a system that runs jobs at a set time, once or again and again.",
    difficulty: "Medium",
    features: ["Create a job to run once or on a repeating schedule", "Cancel or pause a job", "Retry a failed job", "See the history and result of every run"],
    requirements: [
      "10 million jobs a day",
      "A job starts within 5 seconds of its time",
      "A job still runs if the machine that held it dies",
    ],
    probes: [
      "How do you find the jobs that are due without scanning everything?",
      "How do you stop two machines from running the same job?",
      "What happens to a job that always fails?",
    ],
  },
  {
    id: "metrics",
    title: "Monitoring and alerts",
    topic: "Infrastructure",
    minutes: 45,
    brief: "Design a system that collects numbers from servers, draws graphs and warns people when something is wrong.",
    difficulty: "Medium",
    features: ["Servers report numbers such as CPU and error count", "Draw graphs over any time range", "Define a rule that raises an alert", "Send the alert to the person on duty"],
    requirements: [
      "100,000 servers, each sending 100 numbers every 10 seconds",
      "Graphs for the last day open within a second",
      "An alert is sent within a minute",
    ],
    probes: [
      "Do servers send numbers, or do you go and fetch them?",
      "How do you keep a year of data without a huge bill?",
      "How do you avoid sending 500 alerts for one problem?",
    ],
  },
  {
    id: "web-crawler",
    title: "Web crawler",
    topic: "Infrastructure",
    minutes: 45,
    brief: "Design a crawler that visits web pages and stores them for a search engine.",
    difficulty: "Medium",
    features: ["Start from a list of addresses and follow their links", "Store the content of each page", "Obey each site's rules for robots", "Skip pages whose content was already stored"],
    requirements: [
      "1 billion pages a month",
      "No site gets more than one request a second from you",
      "Important pages are visited again more often",
    ],
    probes: [
      "How do you know a page was already visited?",
      "How do you share the work between machines and stay polite to each site?",
      "How do you escape a site that creates endless links?",
    ],
  },
  {
    id: "code-judge",
    title: "Online code judge",
    topic: "Infrastructure",
    minutes: 45,
    brief: "Design a site where people submit code and it is tested automatically in many languages.",
    difficulty: "Medium",
    features: ["Pick a problem and submit code in a chosen language", "Run it against hidden tests with time and memory limits", "Show which verdict it got and why", "Rank contestants during a contest"],
    requirements: [
      "100,000 submissions in the first minutes of a contest",
      "A result within 10 seconds",
      "Submitted code can never reach other people's data",
    ],
    probes: [
      "How do you run code you do not trust?",
      "What do you do when a contest starts and the queue explodes?",
      "How do you make the time limit fair on every machine?",
    ],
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
  if (kind === "notes" && parts.length === 2) return DESIGN_PROMPTS.some((p) => p.id === id) ? "" : null;
  if (kind === "question" && parts.length === 2) return isOwnQuestion(id) || id === OPEN_BOARD ? "" : null;
  if (kind === "code" && parts.length === 3) {
    if (!LANGUAGE_IDS.includes(lang as LanguageId)) return null;
    if (isOwnQuestion(id)) return OWN_STARTER[lang as LanguageId];
    const question = CODING_QUESTIONS.find((q) => q.id === id);
    if (!question) return null;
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
