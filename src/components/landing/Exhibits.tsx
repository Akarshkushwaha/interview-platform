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
    <div ref={ref} data-play={inView || undefined} data-grade="night" className="pair slab bg-background text-foreground">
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

const once = { once: true, amount: 0.35 } as const;
const draw = (delay: number, duration = 0.55) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: once,
  transition: { pathLength: { duration, delay, ease: "easeInOut" as const }, opacity: { duration: 0.01, delay } },
});
const land = (delay: number) => ({
  initial: { opacity: 0, y: -26 },
  whileInView: { opacity: 1, y: 0 },
  viewport: once,
  transition: { duration: 0.32, delay, ease: [0.2, 0.7, 0.1, 1] as const },
});

const KNOCKED = 3.9;
const BEFORE = ["M128 200H372V104H560", "M128 200H372V296H560"];
const AFTER = "M128 200H372V104H560";

function Hand({ name, x, y, times, duration, className }: { name: string; x: number[]; y: number[]; times: number[]; duration: number; className: string }) {
  return (
    <motion.g
      initial={{ x: x[0], y: y[0], opacity: 0 }}
      whileInView={{ x, y, opacity: 1 }}
      viewport={once}
      transition={{ duration, times, ease: "easeInOut", opacity: { duration: 0.2 } }}
      className="motion-reduce:hidden"
    >
      <path d="M0 0l5 19 4.5-7.5 8.5-2.5z" className={className} stroke="#0A2227" strokeWidth="1.5" />
      <rect x="13" y="17" width={name.length * 8.5 + 13} height="21" className={className} />
      <text x="19" y="32" className="fill-[#0A2227] text-[14px] font-bold">{name}</text>
    </motion.g>
  );
}

/** Dev places the parts and joins them up. Maya crosses one out, and the requests take the other way. */
export function BoardSketch() {
  return (
    <svg
      viewBox="0 0 680 400"
      className="slab w-full bg-[#F1F4EA]"
      role="img"
      aria-label="A shared board. One person draws a client, a load balancer, two services, a database and a queue. The other crosses out a service, and requests go through the one that is left."
      fill="none"
    >
      <defs>
        <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse">
          <circle cx="10" cy="10" r="1.2" fill="#0E2A2F" opacity=".22" />
        </pattern>
      </defs>
      <rect width="680" height="400" fill="url(#dots)" />

      <g stroke="#0E2A2F" strokeWidth="3">
        <motion.path d="M128 200h54" {...draw(1.1, 0.3)} />
        <motion.path d="M318 200h54v-96h28" {...draw(1.7)} />
        <motion.path d="M372 200v96h28" {...draw(1.9)} />
        <motion.path d="M520 104h40" {...draw(2.6, 0.3)} />
        <motion.path d="M520 296h40" {...draw(2.8, 0.3)} />
      </g>

      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: [0, 1, 1, 0] }} viewport={once} transition={{ delay: 2.9, duration: KNOCKED - 2.7, times: [0, 0.1, 0.9, 1] }} className="motion-reduce:hidden">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="-7" y="-7" width="14" height="14" fill="#F0492E" className="flow" style={{ offsetPath: `path("${BEFORE[i % 2]}")`, animationDelay: `${i * -0.7}s` }} />
        ))}
      </motion.g>
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={once} transition={{ delay: KNOCKED + 0.5 }} className="motion-reduce:hidden">
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x="-7" y="-7" width="14" height="14" fill="#F0492E" className="flow" style={{ offsetPath: `path("${AFTER}")`, animationDelay: `${i * -0.7}s` }} />
        ))}
      </motion.g>

      <g stroke="#0E2A2F" strokeWidth="3" className="text-[19px] font-bold" textAnchor="middle">
        <motion.g {...land(0.3)}>
          <path d="M24 164h104v72H24z" fill="#F1F4EA" />
          <text x="76" y="207" fill="#0E2A2F" stroke="none">Client</text>
        </motion.g>
        <motion.g {...land(0.75)}>
          <path d="M250 132l68 68-68 68-68-68z" fill="#F0492E" />
          <text x="250" y="206" fill="#08191C" stroke="none">Balancer</text>
        </motion.g>
        <motion.g {...land(1.3)}>
          <path d="M400 68h120v72H400z" fill="#0B6469" />
          <text x="460" y="111" fill="#F1F4EA" stroke="none">Orders</text>
        </motion.g>
        <motion.g {...land(1.55)}>
          <path d="M400 260h120v72H400z" fill="#0B6469" />
          <text x="460" y="303" fill="#F1F4EA" stroke="none">Email</text>
        </motion.g>
        <motion.g {...land(2.1)}>
          <path d="M560 76c0-20 96-20 96 0v56c0 20-96 20-96 0z" fill="#F2B134" />
          <path d="M560 76c0 20 96 20 96 0" />
          <text x="608" y="122" fill="#0E2A2F" stroke="none">Data</text>
        </motion.g>
        <motion.g {...land(2.35)}>
          <path d="M560 268h96v56h-96z" fill="#F2B134" />
          <path d="M584 268v56M608 268v56M632 268v56" />
          <text x="608" y="350" fill="#0E2A2F" stroke="none">Queue</text>
        </motion.g>
      </g>

      <g stroke="#C4290F" strokeWidth="7">
        <motion.path d="M392 250c44 26 92 60 138 92" {...draw(KNOCKED - 0.35, 0.25)} />
        <motion.path d="M530 252c-46 24-96 62-136 90" {...draw(KNOCKED, 0.25)} />
      </g>
      <motion.g {...land(KNOCKED + 0.4)}>
        <path d="M168 318h196v52H168z" fill="#F2B134" stroke="#0E2A2F" strokeWidth="3" />
        <text x="266" y="351" textAnchor="middle" fill="#0E2A2F" className="text-[19px] font-bold">What if this dies?</text>
      </motion.g>

      <Hand name="Dev" className="fill-[#F2B134]" duration={3.2} times={[0, 0.1, 0.24, 0.42, 0.5, 0.68, 0.76, 1]} x={[60, 90, 264, 474, 474, 622, 622, 560]} y={[380, 216, 214, 116, 306, 116, 300, 196]} />
      <Hand name="Maya" className="fill-[#FF7A5E]" duration={KNOCKED + 0.9} times={[0, 0.68, 0.74, 0.81, 0.82, 0.88, 1]} x={[300, 330, 392, 530, 530, 394, 350]} y={[30, 60, 250, 342, 252, 342, 352]} />
    </svg>
  );
}

const STEPS = [
  { day: "Mon", label: "You set the task", tone: "bg-[#F1F4EA] text-[#0A2227]" },
  { day: "Thu", label: "They submit", tone: "bg-[#F2B134] text-[#0A2227]" },
  { day: "Fri", label: "You review", tone: "bg-[#F1F4EA] text-[#0A2227]" },
  { day: "Tue", label: "You talk it through", tone: "bg-[#F0492E] text-[#08191C]" },
];

/** Four steps up to the interview. */
export function TaskRuler() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  return (
    <div ref={ref} data-play={inView || undefined} className="week">
      <ol className="grid grid-cols-4 items-end">
        {STEPS.map((step, i) => (
          <li
            key={step.day}
            className={`week-step flex flex-col justify-between p-3 sm:p-4 ${step.tone}`}
            style={{ height: `calc(${i + 2} * clamp(3.1rem, 6.4svh, 4.4rem))`, "--from": `${0.15 + i * 0.4}s` } as CSSProperties}
          >
            <p className="measure">{step.day}</p>
            <p className="font-bold leading-tight sm:text-xl sm:leading-tight">{step.label}</p>
          </li>
        ))}
      </ol>
      <div className="ticks h-5" />
    </div>
  );
}
