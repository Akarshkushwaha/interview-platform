// What can be placed on the system design board with one click. Pure data.

export type PartShape = "rectangle" | "ellipse" | "diamond";
export interface Part {
  label: string;
  /** What it is for, in one line. */
  hint: string;
  shape: PartShape;
}

const list = (shape: PartShape, parts: Record<string, string>): Part[] =>
  Object.entries(parts).map(([label, hint]) => ({ label, hint, shape }));

/** Stores are ellipses, things that route or decide are diamonds, and things that do work are boxes. */
export const PART_GROUPS: { name: string; parts: Part[] }[] = [
  {
    name: "People and devices",
    parts: list("rectangle", {
      "Client": "Anything that sends requests",
      "Web app": "Runs in the browser",
      "Mobile app": "Phone or tablet",
      "Admin panel": "Tools for your own staff",
      "IoT device": "Sensor or machine that sends data",
      "Third-party API": "A service somebody else runs",
    }),
  },
  {
    name: "Traffic",
    parts: [
      ...list("ellipse", { "DNS": "Turns a name into an address", "CDN": "Serves files from close to the user" }),
      ...list("diamond", {
        "Load balancer": "Spreads requests over many servers",
        "API gateway": "One front door: login, limits, routing",
        "Reverse proxy": "Stands in front of the servers",
        "Rate limiter": "Stops one caller sending too much",
        "Firewall": "Blocks harmful traffic",
        "Service discovery": "Knows where each service is running",
      }),
    ],
  },
  {
    name: "Services",
    parts: list("rectangle", {
      "Service": "One job, deployed by itself",
      "Web server": "Answers page and API requests",
      "Auth service": "Checks who someone is",
      "WebSocket server": "Keeps a line open for live updates",
      "Notification service": "Sends email, SMS and push",
      "Payment service": "Charges and refunds money",
      "Search service": "Answers search queries",
      "Recommendation service": "Picks what to show each person",
      "Media transcoder": "Turns video into several sizes",
      "Serverless function": "Runs only when called",
      "Worker": "Does slow jobs in the background",
      "Scheduler": "Starts jobs at set times",
      "ID generator": "Gives out unique ids",
    }),
  },
  {
    name: "Databases",
    parts: list("ellipse", {
      "Database": "Any permanent store",
      "SQL database": "Tables, joins and transactions",
      "Document database": "Flexible JSON-like records",
      "Key-value store": "Very fast lookups by key",
      "Wide-column store": "Huge write volume, known queries",
      "Graph database": "People, links and paths",
      "Time-series database": "Measurements over time",
      "Vector database": "Finds similar items for AI",
      "Primary database": "Takes all the writes",
      "Read replica": "A copy that answers reads",
      "Database shard": "Holds one slice of the data",
    }),
  },
  {
    name: "Caches and files",
    parts: list("ellipse", {
      "Cache": "Keeps hot data in memory",
      "Session store": "Remembers who is signed in",
      "Object storage": "Photos, videos and backups",
      "File system": "Shared folders and files",
      "Search index": "Words mapped to documents",
      "Data warehouse": "Large reports and analysis",
      "Data lake": "Raw data kept for later",
    }),
  },
  {
    name: "Messages and streams",
    parts: list("rectangle", {
      "Queue": "Holds work until someone takes it",
      "Pub/sub topic": "One message, many receivers",
      "Event stream": "An ordered log that can be replayed",
      "Dead letter queue": "Messages that kept failing",
      "Stream processor": "Works on events as they arrive",
      "Batch job": "Works through a lot of data at once",
      "Change data capture": "Turns database changes into events",
    }),
  },
  {
    name: "Reliability and security",
    parts: [
      ...list("rectangle", {
        "Monitoring": "Numbers, graphs and alerts",
        "Logging": "What happened, in order",
        "Tracing": "Follows one request everywhere",
        "Secrets manager": "Keeps keys and passwords",
        "Config service": "Settings and feature flags",
        "Lock service": "Lets only one do it at a time",
        "Backup": "A copy for the worst day",
      }),
      ...list("diamond", {
        "Circuit breaker": "Stops calling something that is down",
        "Leader election": "Picks the one in charge",
        "Consistent hashing": "Decides which node holds a key",
      }),
    ],
  },
];

export interface Block {
  name: string;
  hint: string;
  /** Position is in grid steps: column to the right, row downwards. */
  parts: { label: string; shape: PartShape; col: number; row: number }[];
  /** Arrows, by position in `parts`. */
  links: [from: number, to: number][];
}

const at = (label: string, shape: PartShape, col: number, row: number) => ({ label, shape, col, row });

/** Common arrangements, already connected. */
export const BLOCKS: Block[] = [
  {
    name: "Load-balanced service",
    hint: "Add servers when traffic grows",
    parts: [at("Client", "rectangle", 0, 1), at("Load balancer", "diamond", 1, 1), at("Service 1", "rectangle", 2, 0), at("Service 2", "rectangle", 2, 1), at("Service 3", "rectangle", 2, 2)],
    links: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  {
    name: "Cache in front of a database",
    hint: "Look in the cache first",
    parts: [at("Service", "rectangle", 0, 0), at("Cache", "ellipse", 1, 0), at("Database", "ellipse", 0, 1)],
    links: [[0, 1], [0, 2]],
  },
  {
    name: "Database with replicas",
    hint: "One takes writes, copies answer reads",
    parts: [at("Primary database", "ellipse", 0, 1), at("Read replica 1", "ellipse", 1, 0), at("Read replica 2", "ellipse", 1, 2)],
    links: [[0, 1], [0, 2]],
  },
  {
    name: "Sharded database",
    hint: "Split data that no longer fits",
    parts: [at("Shard router", "diamond", 0, 1), at("Shard A", "ellipse", 1, 0), at("Shard B", "ellipse", 1, 1), at("Shard C", "ellipse", 1, 2)],
    links: [[0, 1], [0, 2], [0, 3]],
  },
  {
    name: "Queue with workers",
    hint: "Slow work happens later",
    parts: [at("Service", "rectangle", 0, 0), at("Queue", "rectangle", 1, 0), at("Worker 1", "rectangle", 2, 0), at("Worker 2", "rectangle", 2, 1), at("Dead letter queue", "rectangle", 1, 1)],
    links: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  {
    name: "Publish and subscribe",
    hint: "One event, several listeners",
    parts: [at("Order service", "rectangle", 0, 1), at("Pub/sub topic", "rectangle", 1, 1), at("Email service", "rectangle", 2, 0), at("Stock service", "rectangle", 2, 1), at("Analytics", "rectangle", 2, 2)],
    links: [[0, 1], [1, 2], [1, 3], [1, 4]],
  },
  {
    name: "Microservices",
    hint: "Each service owns its data",
    parts: [at("Client", "rectangle", 0, 1), at("API gateway", "diamond", 1, 1), at("User service", "rectangle", 2, 0), at("Order service", "rectangle", 2, 1), at("Payment service", "rectangle", 2, 2), at("User database", "ellipse", 3, 0), at("Order database", "ellipse", 3, 1), at("Payment database", "ellipse", 3, 2)],
    links: [[0, 1], [1, 2], [1, 3], [1, 4], [2, 5], [3, 6], [4, 7]],
  },
  {
    name: "Upload and delivery",
    hint: "Photos and video at scale",
    parts: [at("Client", "rectangle", 0, 0), at("Upload service", "rectangle", 1, 0), at("Object storage", "ellipse", 2, 0), at("Media transcoder", "rectangle", 2, 1), at("CDN", "ellipse", 1, 1)],
    links: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
  },
];

/** Big enough for its own label, whatever the label is. */
export function partSize(label: string, shape: PartShape) {
  const text = label.length * 10;
  if (shape === "diamond") return { w: Math.max(190, text * 1.5 + 50), h: 110 };
  if (shape === "ellipse") return { w: Math.max(140, text * 1.3 + 50), h: 90 };
  return { w: Math.max(130, text + 40), h: 74 };
}
