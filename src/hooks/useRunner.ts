import { useCallback, useEffect, useRef, useState } from "react";
import { LANGUAGES } from "@/constants";
import { checkResult } from "@/lib/runner/parse";
import type { RunRequest, RunResult, SandboxJob } from "@/lib/runner/types";

const TIMEOUT_MS = { javascript: 5000, python: 10_000 };

/**
 * Runs code inside /sandbox/runner.html. That page has no access to this site's origin, cookies
 * or storage, and its content policy stops it from calling any other server.
 */
export function useRunner() {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const loaded = useRef<Promise<void> | null>(null);
  const [phase, setPhase] = useState<"idle" | "preparing" | "running">("idle");
  const stopper = useRef<(() => void) | null>(null);

  const ensureFrame = useCallback(() => {
    loaded.current ??= new Promise<void>((resolve) => {
      const iframe = document.createElement("iframe");
      iframe.setAttribute("sandbox", "allow-scripts");
      iframe.title = "Code sandbox";
      iframe.hidden = true;
      iframe.src = "/sandbox/runner.html";
      iframe.addEventListener("load", () => resolve(), { once: true });
      frame.current = iframe;
      document.body.append(iframe);
    });
    return loaded.current;
  }, []);

  useEffect(
    () => () => {
      stopper.current?.();
      frame.current?.remove();
      frame.current = null;
      loaded.current = null;
    },
    []
  );

  const run = useCallback(
    async (request: RunRequest): Promise<RunResult> => {
      const failed = (error: string): RunResult => ({
        status: "error",
        language: request.language,
        output: "",
        error,
        tests: [],
        ms: 0,
      });
      if (!LANGUAGES.some((l) => l.id === request.language && l.runnable)) {
        return failed("This language cannot run in the browser.");
      }

      setPhase("preparing");
      let code = request.code;
      if (request.language === "typescript") {
        try {
          const { transform } = await import("sucrase");
          code = transform(code, { transforms: ["typescript"], disableESTransforms: true }).code;
        } catch (error) {
          setPhase("idle");
          return failed(error instanceof Error ? error.message : "TypeScript could not be read.");
        }
      }
      await ensureFrame();

      const language = request.language === "python" ? "python" : "javascript";
      const job: SandboxJob = {
        id: crypto.randomUUID(),
        language,
        code,
        entry: request.entry,
        tests: request.tests ?? [],
        kinds: request.kinds ?? [],
        returnKind: request.returnKind ?? "json",
        compare: request.compare ?? "return",
        unordered: request.unordered ?? false,
        timeoutMs: TIMEOUT_MS[language],
      };

      return await new Promise<RunResult>((resolve) => {
        const target = frame.current?.contentWindow;
        const finish = (result: Omit<RunResult, "language">) => {
          window.removeEventListener("message", onMessage);
          stopper.current = null;
          setPhase("idle");
          resolve({ ...result, language: request.language });
        };
        const onMessage = (event: MessageEvent) => {
          if (event.source !== target || event.data?.id !== job.id) return;
          if (event.data.type === "running") setPhase("running");
          if (event.data.type === "done") {
            finish(checkResult(event.data.result) ?? { ...failed("The code sent back something unreadable."), status: "error" });
          }
        };
        window.addEventListener("message", onMessage);
        stopper.current = () => {
          target?.postMessage({ type: "stop", id: job.id }, "*");
          finish({ status: "stopped", output: "", tests: [], ms: 0 });
        };
        // The sandbox has a throwaway origin, so there is no origin to name here.
        target?.postMessage({ type: "run", job }, "*");
      });
    },
    [ensureFrame]
  );

  const stop = useCallback(() => stopper.current?.(), []);
  return { run, stop, phase };
}
