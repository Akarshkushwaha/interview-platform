"use client";

import { useEffect, useRef, useState } from "react";
import { QUEUE_SIZE, SERVICES, type Sim } from "./sim";

const READINGS = ["in", "out", "queue", "rerouted", "refused"] as const;

/** The controls for the system behind the headline. Figures are written straight to the page, not through React. */
export function Toy({ sim, onKnock, onBurst }: { sim: Sim; onKnock: (service: number) => void; onBurst: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const cells = useRef<(HTMLElement | null)[]>([]);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const [status, setStatus] = useState("Every service is keeping up.");

  useEffect(() => {
    let visible = true;
    const observer = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    if (root.current) observer.observe(root.current);
    const id = setInterval(() => {
      if (!visible) return;
      const values = [
        `${sim.arriving.toFixed(1)}/s`,
        `${sim.finishing.toFixed(1)}/s`,
        `${sim.queued}/${QUEUE_SIZE}`,
        `${sim.rerouted}`,
        `${sim.refused}`,
      ];
      values.forEach((value, i) => {
        const cell = cells.current[i];
        if (cell && cell.textContent !== value) cell.textContent = value;
      });
      buttons.current.forEach((button, i) => button?.setAttribute("aria-disabled", String(!sim.up[i])));
      // Only renders when the sentence changes.
      setStatus(sim.status());
    }, 200);
    return () => {
      clearInterval(id);
      observer.disconnect();
    };
  }, [sim]);

  return (
    <div ref={root} className="pointer-events-auto w-full border border-line bg-background sm:w-[32rem]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-3 pt-2.5 sm:px-4 sm:pt-3">
        <p className="font-bold">What breaks first?</p>
        <p role="status" className="text-sm text-muted-foreground max-sm:min-h-10">
          {status}
        </p>
      </div>
      <div className="mt-2 grid grid-cols-4 border-y border-line sm:mt-3">
        {SERVICES.map((name, i) => (
          <button
            key={name}
            ref={(el) => void (buttons.current[i] = el)}
            type="button"
            onClick={() => onKnock(i)}
            aria-label={`Knock out ${name}`}
            className="knock h-12 border-r border-line px-1 text-sm font-semibold focus-visible:z-10 sm:text-base"
          >
            <span className="max-sm:hidden">Drop </span>
            {name}
          </button>
        ))}
        <button
          type="button"
          onClick={onBurst}
          className="h-12 bg-foreground px-1 text-sm font-semibold text-background transition-colors hover:bg-marigold focus-visible:z-10 sm:text-base"
        >
          Send a burst
        </button>
      </div>
      <dl className="measure grid grid-cols-5 px-3 py-2 sm:px-4">
        {READINGS.map((name, i) => (
          <div key={name}>
            <dt className="text-[0.6rem] text-muted-foreground sm:text-[0.68rem]">{name}</dt>
            <dd ref={(el) => void (cells.current[i] = el)}>{i < 2 ? "0.0/s" : i === 2 ? `0/${QUEUE_SIZE}` : "0"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
