"use client";

import { useMutation, useQuery } from "convex/react";
import { NotebookPenIcon, PanelBottomIcon, PanelRightIcon, VideoOffIcon } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { closeCall } from "@/actions/stream.actions";
import { AssignmentBrief } from "@/components/assignments/AssignmentBrief";
import { useAccount } from "@/components/providers/AccountProvider";
import { Confirm } from "@/components/shell/Confirm";
import { Logo } from "@/components/shell/Logo";
import { Loading } from "@/components/shell/States";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { CODING_QUESTIONS, DESIGN_PROMPTS, isOwnQuestion, type LanguageId, OPEN_BOARD, OWN_QUESTIONS } from "@/constants";
import useIsMobile from "@/hooks/useIsMobile";
import { colorFor, usePresence } from "@/hooks/usePresence";
import { cn, errorMessage, type Interview } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import { CodeStage, QuestionBrief } from "./CodeStage";
import { Board, DesignStage } from "./DesignStage";
import { OwnQuestion } from "./OwnQuestion";
import { Picker } from "./Picker";
import { HostPanel } from "./HostPanel";
import { RoomTimer } from "./RoomTimer";
import { CallAudio, CallButtons, VideoTiles } from "./VideoRail";

type Stage = "code" | "design" | "assignment";
type Dock = "right" | "bottom" | "hidden";
const STAGES: { id: Stage; label: string }[] = [
  { id: "code", label: "Code" },
  { id: "design", label: "Design" },
  { id: "assignment", label: "Assignment" },
];

export function Room({ interview, withVideo }: { interview: Interview; withVideo: boolean }) {
  const interviewId = interview._id;
  const host = interview.seat === "interviewer";
  const account = useAccount();
  const router = useRouter();
  const isMobile = useIsMobile();
  const room = useQuery(api.rooms.get, { interviewId });
  const updateRoom = useMutation(api.rooms.update);
  const setStatus = useMutation(api.interviews.setStatus);
  const { peers, publish } = usePresence(interviewId);

  const [dock, setDock] = useState<Dock>("right");
  const [tools, setTools] = useState(false);
  const [ending, setEnding] = useState(false);
  const [assignmentView, setAssignmentView] = useState<"code" | "board">("code");

  useEffect(() => {
    const saved = localStorage.getItem("codesync-dock");
    if (saved === "right" || saved === "bottom" || saved === "hidden") setDock(saved);
  }, []);
  const chooseDock = (next: Dock) => {
    setDock(next);
    localStorage.setItem("codesync-dock", next);
  };

  if (!room) return <Loading full label="Setting up the room" />;

  const change = (patch: Partial<{ stage: Stage; questionId: string; language: string; designPromptId: string }>) =>
    updateRoom({ interviewId, ...patch }).catch((e) => toast.error(errorMessage(e)));

  const end = async () => {
    try {
      await setStatus({ interviewId, status: "completed" });
      await closeCall(interview.streamCallId);
      router.push(`/review/${interview.streamCallId}`);
    } catch (error) {
      toast.error(errorMessage(error));
    }
  };

  const own = isOwnQuestion(room.questionId);
  const question = own ? undefined : (CODING_QUESTIONS.find((q) => q.id === room.questionId) ?? CODING_QUESTIONS[0]);
  const prompt = DESIGN_PROMPTS.find((p) => p.id === room.designPromptId) ?? DESIGN_PROMPTS[0];
  const language = room.language as LanguageId;
  const me = { id: account.clerkId, name: account.name };
  const scope = { interviewId };
  const stages = STAGES.filter((s) => s.id !== "assignment" || interview.hasAssignment);
  const others = [...new Map(peers.filter((p) => p.userId !== account.clerkId).map((p) => [p.userId, p])).values()];

  const codeProps = {
    interviewId,
    language,
    onLanguage: (l: LanguageId) => change({ language: l }),
    editable: true,
    me,
    peers,
    publish,
  };

  const bottom = isMobile || dock === "bottom";
  const showVideo = withVideo && dock !== "hidden";
  const showSide = (host && tools) || (showVideo && !bottom);

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {withVideo && <CallAudio />}
      <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-3 py-2">
        <Logo className="hidden xl:inline-flex" />

        {host ? (
          <div role="tablist" aria-label="What everyone sees" className="flex border border-line">
            {stages.map(({ id, label }) => (
              <button
                key={id}
                role="tab"
                aria-selected={room.stage === id}
                onClick={() => change({ stage: id })}
                className="relative px-3.5 py-1.5 text-sm font-semibold"
              >
                {room.stage === id && (
                  <motion.span layoutId="stage" className="absolute inset-0 bg-foreground" transition={{ type: "spring", stiffness: 420, damping: 38 }} />
                )}
                <span className={cn("relative", room.stage === id ? "text-background" : "text-muted-foreground hover:text-foreground")}>
                  {label}
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="font-semibold">{STAGES.find((s) => s.id === room.stage)?.label}</p>
        )}

        <RoomTimer interviewId={interviewId} room={room} host={host} />

        <ul className="flex items-center gap-3 text-sm" aria-label="Also in the room" data-testid="people">
          {others.length === 0 ? (
            <li className="text-muted-foreground">Waiting for {host ? "the candidate" : "your interviewer"}</li>
          ) : (
            others.map((p) => (
              <li key={p.userId} className="flex items-center gap-1.5">
                <span aria-hidden className="size-2.5" style={{ background: colorFor(p.userId) }} />
                {p.name}
              </li>
            ))
          )}
        </ul>

        <div className="ml-auto flex items-center gap-1.5">
          {withVideo && <CallButtons host={host} />}
          {withVideo && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="size-9" aria-label="Video position">
                  {dock === "hidden" ? <VideoOffIcon /> : bottom ? <PanelBottomIcon /> : <PanelRightIcon />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {!isMobile && <DropdownMenuItem onSelect={() => chooseDock("right")}>Video on the right</DropdownMenuItem>}
                <DropdownMenuItem onSelect={() => chooseDock("bottom")}>Video along the bottom</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => chooseDock("hidden")}>Hide video, keep sound</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
          {host && (
            <Button variant={tools ? "secondary" : "ghost"} size="icon" className="size-9" aria-label="Notes and feedback" aria-pressed={tools} onClick={() => setTools(!tools)}>
              <NotebookPenIcon />
            </Button>
          )}
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={() => router.push("/home")}>
            Leave
          </Button>
          {host && (
            <Button size="sm" onClick={() => setEnding(true)}>
              End
            </Button>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        <main className="relative min-w-0 flex-1 overflow-hidden">
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div
              key={room.stage}
              className="absolute inset-0 bg-background"
              initial={{ x: "6%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-6%", opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.1, 1] }}
            >
              {room.stage === "code" && (
                <CodeStage
                  {...codeProps}
                  docName={`code:${question?.id ?? room.questionId}:${language}`}
                  question={question}
                  fillBrief={own}
                  brief={
                    question ? (
                      <QuestionBrief question={question} />
                    ) : (
                      <OwnQuestion interviewId={interviewId} id={room.questionId} host={host} />
                    )
                  }
                  toolbar={
                    host && (
                      <>
                        <Picker
                          label="Question"
                          items={[...OWN_QUESTIONS, ...CODING_QUESTIONS]}
                          value={question?.id ?? room.questionId}
                          onPick={(id) => change({ questionId: id })}
                        />
                        {!own && (
                          <Button size="sm" variant="outline" className="h-9" onClick={() => change({ questionId: OWN_QUESTIONS[0].id })}>
                            Ask your own
                          </Button>
                        )}
                      </>
                    )
                  }
                />
              )}

              {room.stage === "design" && (
                <DesignStage
                  scope={scope}
                  prompt={prompt}
                  editable
                  probes={host ? "interviewer" : "none"}
                  question={prompt.id === OPEN_BOARD && <OwnQuestion interviewId={interviewId} id={OPEN_BOARD} host={host} bare />}
                  toolbar={
                    host && (
                      <div className="flex flex-wrap items-center gap-2">
                        <Picker
                          label="Design prompt"
                          items={DESIGN_PROMPTS}
                          value={prompt.id}
                          onPick={(id) => change({ designPromptId: id })}
                        />
                        {prompt.id !== OPEN_BOARD && (
                          <Button size="sm" variant="outline" className="h-9" onClick={() => change({ designPromptId: OPEN_BOARD })}>
                            Ask your own
                          </Button>
                        )}
                      </div>
                    )
                  }
                />
              )}

              {room.stage === "assignment" && (
                <div className="flex h-full flex-col">
                  <div role="tablist" className="flex shrink-0 border-b border-line">
                    {(["code", "board"] as const).map((v) => (
                      <button
                        key={v}
                        role="tab"
                        aria-selected={assignmentView === v}
                        onClick={() => setAssignmentView(v)}
                        className={cn("px-4 py-2 text-sm font-semibold", assignmentView === v ? "bg-secondary" : "text-muted-foreground")}
                      >
                        {v === "code" ? "Submitted code" : "Submitted board"}
                      </button>
                    ))}
                  </div>
                  <div className="min-h-0 flex-1">
                    {assignmentView === "code" ? (
                      <CodeStage {...codeProps} docName={`assignment:${language}`} brief={<AssignmentBrief interviewId={interviewId} />} />
                    ) : (
                      <Board scope={scope} board="assignment" editable />
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        {showSide && (
          <aside
            className={cn(
              "flex shrink-0 flex-col border-l border-line bg-background",
              host && tools ? "w-80 max-lg:absolute max-lg:bottom-0 max-lg:right-0 max-lg:top-24 max-lg:z-30" : "w-56"
            )}
          >
            {showVideo && !bottom && (
              <div className="max-h-[45%] shrink-0 overflow-y-auto">
                <VideoTiles horizontal={false} />
              </div>
            )}
            {host && tools && (
              <div className="min-h-0 flex-1 border-t border-line">
                <HostPanel interviewId={interviewId} />
              </div>
            )}
          </aside>
        )}
      </div>

      {showVideo && bottom && (
        <div className="shrink-0 border-t border-line">
          <VideoTiles horizontal />
        </div>
      )}

      <Confirm
        open={ending}
        onOpenChange={setEnding}
        title="End this interview for everyone?"
        body="The room closes, and the code and board become read-only. To step out for a moment, choose Leave instead."
        action="End interview"
        dismiss="Keep going"
        onConfirm={end}
      />
    </div>
  );
}
