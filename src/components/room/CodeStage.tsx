"use client";

import { useMutation, useQuery } from "convex/react";
import { PlayIcon, SquareIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Loading } from "@/components/shell/States";
import { Button } from "@/components/ui/button";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { type CodeQuestion, LANGUAGES, type LanguageId } from "@/constants";
import useIsMobile from "@/hooks/useIsMobile";
import type { Peer } from "@/hooks/usePresence";
import { useRunner } from "@/hooks/useRunner";
import type { SaveState } from "@/hooks/useSharedDoc";
import type { RunResult } from "@/lib/runner/types";
import { cn, errorMessage } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { parseResult } from "@/lib/runner/parse";
import { RunPanel } from "./RunPanel";

const SharedEditor = dynamic(() => import("./SharedEditor"), {
  ssr: false,
  loading: () => <Loading label="Opening the editor" />,
});

const SAVE_LABEL: Record<SaveState, string> = {
  loading: "Opening",
  saved: "Saved",
  saving: "Saving",
  failed: "Not saved",
};

interface Props {
  interviewId?: Id<"interviews">;
  assignmentId?: Id<"assignments">;
  docName: string;
  language: LanguageId;
  onLanguage: (language: LanguageId) => void;
  editable: boolean;
  question?: CodeQuestion;
  /** Left-hand panel: the problem statement or the assignment brief. */
  brief: React.ReactNode;
  toolbar?: React.ReactNode;
  me?: { id: string; name: string };
  peers?: Peer[];
  publish?: (doc: string | undefined, awareness?: Uint8Array) => void;
}

export function CodeStage(props: Props) {
  const { interviewId, assignmentId, docName, language, onLanguage, editable, question, brief, toolbar } = props;
  const isMobile = useIsMobile();
  const [pane, setPane] = useState<"brief" | "code" | "result">("code");
  const [saveState, setSaveState] = useState<SaveState>("loading");
  const read = useRef<() => string>(() => "");
  const onReader = useCallback((reader: () => string) => {
    read.current = reader;
  }, []);

  const { run, stop, phase } = useRunner();
  const shareRun = useMutation(api.rooms.shareRun);
  const shared = useQuery(api.rooms.lastRun, interviewId ? { interviewId, doc: docName } : "skip");
  const [local, setLocal] = useState<{ doc: string; result: RunResult } | null>(null);
  const result = interviewId ? parseResult(shared?.result) : local?.doc === docName ? local.result : null;

  const runnable = LANGUAGES.find((l) => l.id === language)?.runnable ?? false;
  const scope = interviewId ? { interviewId } : { assignmentId: assignmentId! };

  const onRun = async () => {
    setPane("result");
    const outcome = await run({
      language,
      code: read.current(),
      entry: question && (language === "python" ? question.entry.python : question.entry.js),
      tests: question?.tests,
      kinds: question?.kinds,
      returnKind: question?.returnKind,
      compare: question?.compare,
      unordered: question?.unordered,
    });
    if (outcome.status === "stopped") return;
    if (!interviewId || !editable) return setLocal({ doc: docName, result: outcome });
    try {
      await shareRun({ interviewId, doc: docName, result: JSON.stringify(outcome) });
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const editorNode = (
    <SharedEditor
      key={docName}
      scope={scope}
      name={docName}
      language={language}
      editable={editable}
      me={props.me}
      peers={props.peers}
      publish={props.publish}
      onReader={onReader}
      onSaveState={setSaveState}
    />
  );
  const resultNode = (
    <div className="h-full overflow-y-auto bg-card">
      <RunPanel result={result} by={interviewId ? shared?.by : undefined} />
    </div>
  );
  const briefNode = <div className="h-full overflow-y-auto p-5">{brief}</div>;

  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        {toolbar}
        <Select value={language} onValueChange={(v) => onLanguage(v as LanguageId)} disabled={!editable}>
          <SelectTrigger className="h-9 w-36" aria-label="Language">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {LANGUAGES.map((l) => (
              <SelectItem key={l.id} value={l.id}>
                {l.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {editable && (
          <span
            role="status"
            className={cn("text-sm", saveState === "failed" ? "text-vermilion" : "text-muted-foreground")}
          >
            {SAVE_LABEL[saveState]}
          </span>
        )}
        <div className="ml-auto flex items-center gap-3">
          {!runnable && <span className="text-sm text-muted-foreground">Java can be edited here, but not run</span>}
          {phase === "idle" ? (
            <Button size="sm" onClick={onRun} disabled={!runnable || saveState === "loading"}>
              <PlayIcon /> Run
            </Button>
          ) : (
            <Button size="sm" variant="outline" onClick={stop}>
              <SquareIcon /> {phase === "preparing" ? "Preparing, stop" : "Stop"}
            </Button>
          )}
        </div>
      </div>

      {isMobile ? (
        <>
          <div role="tablist" className="grid grid-cols-3 border-b border-line">
            {(["brief", "code", "result"] as const).map((p) => (
              <button
                key={p}
                role="tab"
                aria-selected={pane === p}
                onClick={() => setPane(p)}
                className={cn("py-2.5 text-sm font-semibold", pane === p ? "bg-secondary" : "text-muted-foreground")}
              >
                {{ brief: "Task", code: "Code", result: "Results" }[p]}
              </button>
            ))}
          </div>
          <div className="relative min-h-0 flex-1">
            {pane === "brief" && briefNode}
            {pane === "result" && resultNode}
            {/* Kept mounted so switching tabs does not drop the connection. */}
            <div className={cn("h-full", pane !== "code" && "hidden")}>{editorNode}</div>
          </div>
        </>
      ) : (
        <ResizablePanelGroup direction="horizontal" className="min-h-0 flex-1">
          <ResizablePanel defaultSize={32} minSize={18} maxSize={50}>
            {briefNode}
          </ResizablePanel>
          <ResizableHandle className="bg-line" />
          <ResizablePanel defaultSize={68}>
            <ResizablePanelGroup direction="vertical">
              <ResizablePanel defaultSize={66} minSize={25}>
                {editorNode}
              </ResizablePanel>
              <ResizableHandle className="bg-line" />
              <ResizablePanel defaultSize={34} minSize={10}>
                {resultNode}
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
        </ResizablePanelGroup>
      )}
    </div>
  );
}

export function QuestionBrief({ question }: { question: CodeQuestion }) {
  return (
    <article className="space-y-6">
      <header>
        <h2 className="display text-2xl">{question.title}</h2>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {question.difficulty}, about {question.minutes} minutes
        </p>
      </header>
      <p className="whitespace-pre-line">
        {question.description.split("`").map((part, i) =>
          i % 2 ? (
            <code key={i} className="measure bg-secondary px-1 py-0.5">
              {part}
            </code>
          ) : (
            part
          )
        )}
      </p>
      {question.examples.map((example, i) => (
        <div key={i} className="border-l-2 border-line pl-4">
          <h3 className="text-sm font-semibold">Example {i + 1}</h3>
          <p className="measure mt-1.5 break-words leading-relaxed">
            {example.input}
            <br />
            returns {example.output}
          </p>
          {example.explanation && <p className="mt-1.5 text-sm text-muted-foreground">{example.explanation}</p>}
        </div>
      ))}
      {question.constraints && (
        <div>
          <h3 className="text-sm font-semibold">Limits</h3>
          <ul className="measure mt-1.5 space-y-1 text-muted-foreground">
            {question.constraints.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
