"use client";

import { motion, useInView } from "motion/react";
import { useRef, type CSSProperties } from "react";

type Line = [text: string, start: number];
const CHAR = 0.034;

// Both people type at once: Maya writes the function while Dev writes its tests.
const MAYA: Line[] = [];
let clock = 0.2;
for (const text of [
  "function twoSum(nums, target) {",
  "  const seen = new Map();",
  "  for (const [i, n] of nums.entries()) {",
  "    if (seen.has(target - n))",
  "      return [seen.get(target - n), i];",
  "    seen.set(n, i);",
  "  }",
  "}",
]) {
  MAYA.push([text, clock]);
  clock += text.length * CHAR + 0.06;
}
const DEV: Line[] = [];
let other = 0.7;
for (const text of ["[2, 7, 11, 15], 9", "[3, 2, 4], 6", "[3, 3], 6"]) {
  DEV.push([text, other]);
  other += text.length * CHAR * 2.4 + 0.35;
}
const RUN = clock + 0.4;

function Typed({ line: [text, start], by, last, slow = 1 }: { line: Line; by: "Maya" | "Dev"; last: boolean; slow?: number }) {
  const style = {
    "--n": text.length,
    "--from": `${start.toFixed(2)}s`,
    "--for": `${(text.length * CHAR * slow).toFixed(2)}s`,
  } as CSSProperties;
  return (
    <span className="typed" style={style} data-by={by} data-last={last || undefined}>
      <span>{text}</span>
      <i aria-hidden>
        <b>{by}</b>
      </i>
    </span>
  );
}

/** Two people in one file, then the tests. Plays once in CSS, so the code is always in the page. */
export function PairSnippet() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  return (
    <div ref={ref} data-play={inView || undefined} className="pair border-t border-line bg-card">
      <pre className="overflow-x-auto px-5 pb-3 pt-6 font-mono text-[0.68rem] leading-6 sm:px-8 sm:text-[0.8rem] sm:leading-7">
        {MAYA.map((line, i) => (
          <Typed key={i} line={line} by="Maya" last={i === MAYA.length - 1} />
        ))}
      </pre>
      <ul className="border-t border-line px-5 py-3 font-mono text-[0.68rem] leading-7 sm:px-8 sm:text-[0.8rem]">
        {DEV.map((line, i) => (
          <li key={i} className="flex items-center justify-between gap-3">
            <Typed line={line} by="Dev" last={i === DEV.length - 1} slow={2.4} />
            <span className="passed font-sans text-sm font-bold text-moss" style={{ "--from": `${RUN + i * 0.35}s` } as CSSProperties}>
              Passed
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const draw = (delay: number) => ({
  initial: { pathLength: 0 },
  whileInView: { pathLength: 1 },
  viewport: { once: true, amount: 0.4 },
  transition: { duration: 0.8, delay, ease: "easeInOut" as const },
});

const FLOWS = ["M110 125H288V63H460", "M110 125H288V187H460"];

export function BoardSketch() {
  return (
    <svg viewBox="0 0 560 250" className="w-full border-t border-line bg-card" role="img" aria-label="A board with a client, load balancer, two services, a queue and a database" fill="none" strokeWidth="2">
      <g className="stroke-line">
        <motion.path d="M110 125h40" {...draw(0.25)} />
        <motion.path d="M260 125h28V63h27M288 125v62h27" {...draw(0.65)} />
        <motion.path d="M410 63h50M410 187h50" {...draw(1.2)} />
      </g>
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ delay: 2.2 }} className="motion-reduce:hidden">
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x="-5"
            y="-5"
            width="10"
            height="10"
            className={i % 2 ? "flow fill-marigold" : "flow fill-primary"}
            style={{ offsetPath: `path("${FLOWS[i % 2]}")`, animationDelay: `${i * -0.7}s` }}
          />
        ))}
      </motion.g>
      <g className="fill-card stroke-foreground">
        <motion.path d="M20 95h90v60H20z" {...draw(0)} />
        <motion.path d="M205 70l58 55-58 55-58-55z" className="stroke-primary" {...draw(0.35)} />
        <motion.path d="M315 35h95v56h-95z" {...draw(0.75)} />
        <motion.path d="M315 159h95v56h-95z" {...draw(0.95)} />
        <motion.path d="M460 48c0-16 80-16 80 0v46c0 16-80 16-80 0zM460 48c0 16 80 16 80 0" {...draw(1.3)} />
        <motion.path d="M460 164h80v46h-80zM480 164v46M500 164v46M520 164v46" {...draw(1.5)} />
      </g>
      <g className="fill-foreground text-[15px] font-semibold" textAnchor="middle">
        <text x="65" y="130">Client</text>
        <text x="205" y="130">Balancer</text>
        <text x="362" y="68">Orders</text>
        <text x="362" y="192">Email</text>
        <text x="500" y="86">Data</text>
        <text x="500" y="232">Queue</text>
      </g>
    </svg>
  );
}

const STEPS = [
  { day: "Mon", label: "You set the task" },
  { day: "Thu", label: "They submit" },
  { day: "Fri", label: "You review" },
  { day: "Tue", label: "You talk it through" },
];

export function TaskRuler() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  return (
    <div ref={ref} data-play={inView || undefined} className="week border-t border-line bg-card px-5 pt-6 sm:px-8">
      <ol className="grid grid-cols-4">
        {STEPS.map((step, i) => (
          <li key={step.day} className="week-step min-h-28 border-l-2 pl-2.5 pr-1" style={{ "--from": `${0.2 + i * 0.75}s` } as CSSProperties}>
            <p className="measure text-muted-foreground">{step.day}</p>
            <p className="mt-1 text-sm font-semibold leading-snug sm:text-lg sm:leading-snug">{step.label}</p>
          </li>
        ))}
      </ol>
      <div className="relative">
        <div className="week-run absolute inset-x-0 top-0 h-1 bg-primary" />
        <div className="ticks h-6" />
      </div>
    </div>
  );
}
