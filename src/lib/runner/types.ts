import type { Json, Kind, LanguageId, TestCase } from "../../constants";

export interface RunRequest {
  language: LanguageId;
  code: string;
  entry?: string;
  tests?: TestCase[];
  kinds?: Kind[];
  returnKind?: Kind;
  compare?: "return" | "firstArg";
  unordered?: boolean | "deep";
}

export interface TestResult {
  pass: boolean;
  input: string;
  expected: string;
  actual: string;
  error?: string;
}

export interface RunResult {
  status: "ok" | "error" | "timeout" | "stopped";
  language: LanguageId;
  output: string;
  error?: string;
  tests: TestResult[];
  ms: number;
}

/** What the sandbox page receives. Everything is plain JSON. */
export interface SandboxJob {
  id: string;
  language: "javascript" | "python";
  code: string;
  entry?: string;
  tests: { args: Json[]; expected: Json }[];
  kinds: Kind[];
  returnKind: Kind;
  compare: "return" | "firstArg";
  unordered: boolean | "deep";
  timeoutMs: number;
}
