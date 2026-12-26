import { cn } from "@/lib/utils";
import { allPassed } from "@/lib/runner/parse";
import type { RunResult } from "@/lib/runner/types";

const HEADLINE: Record<RunResult["status"], string> = {
  ok: "Finished",
  error: "Stopped with an error",
  timeout: "Ran out of time",
  stopped: "Stopped",
};

export function RunPanel({ result, by, alone }: { result: RunResult | null; by?: string; alone?: boolean }) {
  if (!result) {
    return (
      <p className="p-4 text-muted-foreground">
        Press Run to see output and test results.{!alone && " Everyone in the room sees them."}
      </p>
    );
  }
  const passed = result.tests.filter((t) => t.pass).length;

  return (
    <div className="space-y-4 p-4" data-testid="run-result" aria-live="polite">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className={cn("font-semibold", allPassed(result) ? "text-moss" : result.status !== "ok" && "text-vermilion")}>
          {result.tests.length > 0 ? `${passed} of ${result.tests.length} tests pass` : HEADLINE[result.status]}
        </span>
        <span className="text-sm text-muted-foreground">
          {result.ms > 0 && <span className="measure">{result.ms < 10 ? result.ms.toFixed(1) : Math.round(result.ms)} ms</span>}
          {by && ` run by ${by}`}
        </span>
      </p>

      {result.error && (
        <pre className="measure overflow-x-auto whitespace-pre-wrap border-l-4 border-primary pl-3 text-vermilion">{result.error}</pre>
      )}

      {result.tests.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {result.tests.map((t, i) => (
            <li key={i} className="grid grid-cols-[4.5rem_1fr] gap-x-3 py-2.5">
              <span className={cn("text-sm font-semibold", t.pass ? "text-moss" : "text-vermilion")}>
                {t.pass ? "Pass" : "Fail"}
              </span>
              <div className="measure min-w-0 space-y-1 break-words">
                <p>{t.input}</p>
                {!t.pass && (
                  <>
                    <p className="text-muted-foreground">expected {t.expected}</p>
                    <p className="text-vermilion">{t.error ?? `got ${t.actual}`}</p>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      {result.output && (
        <div>
          <h4 className="text-sm font-semibold">Output</h4>
          <pre className="measure mt-1.5 max-h-72 overflow-auto whitespace-pre-wrap bg-secondary p-3">{result.output}</pre>
        </div>
      )}
    </div>
  );
}

