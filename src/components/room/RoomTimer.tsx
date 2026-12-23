"use client";

import { useMutation } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNow } from "@/hooks/useNow";
import { clock, cn, errorMessage } from "@/lib/utils";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

type RoomState = FunctionReturnType<typeof api.rooms.get>;

/** A ruler that shortens as time runs out. Interviewers drive it; everyone sees it. */
export function RoomTimer({ interviewId, room, host }: { interviewId: Id<"interviews">; room: RoomState; host: boolean }) {
  const now = useNow(500);
  const timer = useMutation(api.rooms.timer);
  const total = room.timerMinutes * 60_000;
  const left = room.timerEndsAt ? Math.max(0, room.timerEndsAt - now) : (room.timerRemainingMs ?? total);
  const running = !!room.timerEndsAt && left > 0;
  const used = running || left < total;
  const low = used && left < 5 * 60_000;

  const act = (action: "start" | "pause" | "reset", minutes?: number) =>
    timer({ interviewId, action, minutes }).catch((e) => toast.error(errorMessage(e)));

  if (!host && !used) return null;

  return (
    <div className="flex items-center gap-1.5">
      <div className="w-28" role="timer" aria-label={`${clock(left)} left`}>
        <p className={cn("measure text-sm font-semibold", low && "text-vermilion")}>{clock(left)}</p>
        <div className="relative h-2">
          <div className="ticks absolute inset-0 opacity-50" style={{ "--gap": "5.6px" } as React.CSSProperties} />
          <div
            className={cn("absolute bottom-0 left-0 h-1 transition-[width] duration-500 ease-linear", low ? "bg-primary" : "bg-marigold")}
            style={{ width: `${Math.min(100, (left / total) * 100)}%` }}
          />
        </div>
      </div>
      {host && (
        <>
          <Button variant="ghost" size="icon" className="size-8" aria-label={running ? "Pause timer" : "Start timer"} disabled={left === 0} onClick={() => act(running ? "pause" : "start")}>
            {running ? <PauseIcon /> : <PlayIcon />}
          </Button>
          {used ? (
            <Button variant="ghost" size="icon" className="size-8" aria-label="Reset timer" onClick={() => act("reset")}>
              <RotateCcwIcon />
            </Button>
          ) : (
            <Select value={String(room.timerMinutes)} onValueChange={(m) => act("reset", Number(m))}>
              <SelectTrigger className="h-8 w-[5.5rem]" aria-label="Timer length">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 15, 20, 30, 45, 60, 90].map((m) => (
                  <SelectItem key={m} value={String(m)}>
                    {m} min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </>
      )}
    </div>
  );
}
