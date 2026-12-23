"use client";

import {
  CallingState,
  hasAudio,
  hasScreenShare,
  ParticipantsAudio,
  ParticipantView,
  type StreamVideoParticipant,
  useCall,
  useCallStateHooks,
} from "@stream-io/video-react-sdk";
import {
  CameraIcon,
  CameraOffIcon,
  CircleDotIcon,
  Maximize2Icon,
  MicIcon,
  MicOffIcon,
  Minimize2Icon,
  MonitorUpIcon,
  XIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { cn, initials } from "@/lib/utils";

function Tile({ participant, share }: { participant: StreamVideoParticipant; share?: boolean }) {
  return (
    <div className="relative size-full overflow-hidden bg-[#08191c]">
      <ParticipantView
        participant={participant}
        trackType={share ? "screenShareTrack" : "videoTrack"}
        ParticipantViewUI={null}
        muteAudio
        VideoPlaceholder={Placeholder}
      />
      <p className="absolute bottom-0 left-0 flex max-w-full items-center gap-1.5 bg-[#08191c] px-2 py-1 text-xs font-semibold text-[#e6ede4]">
        {!hasAudio(participant) && !share && <MicOffIcon className="size-3 shrink-0" aria-label="Muted" />}
        <span className="truncate">
          {participant.name || "Guest"}
          {participant.isLocalParticipant && " (you)"}
          {share && ", sharing"}
        </span>
      </p>
      {participant.isSpeaking && !share && <span aria-hidden className="pointer-events-none absolute inset-0 border-2 border-[#f2b134]" />}
    </div>
  );
}

function Placeholder({ participant }: { participant: StreamVideoParticipant }) {
  return (
    <div className="absolute inset-0 grid place-items-center bg-[#123238]">
      <span className="display text-2xl text-[#e6ede4]">{initials(participant.name || "Guest")}</span>
    </div>
  );
}

/** Always mounted, so hiding the video never cuts the sound. */
export function CallAudio() {
  const { useRemoteParticipants } = useCallStateHooks();
  return <ParticipantsAudio participants={useRemoteParticipants()} />;
}

export function VideoTiles({ horizontal }: { horizontal: boolean }) {
  const { useParticipants, useCallCallingState } = useCallStateHooks();
  const participants = useParticipants();
  const state = useCallCallingState();
  const [expanded, setExpanded] = useState(false);
  const sharing = participants.find(hasScreenShare);

  return (
    <div className="room-video">
      {state !== CallingState.JOINED && (
        <p role="status" className="px-3 py-2 text-sm text-marigold">
          {state === CallingState.OFFLINE ? "You are offline" : state === CallingState.RECONNECTING_FAILED ? "Video was lost. Reload to reconnect." : "Reconnecting video"}
        </p>
      )}
      <ul className={cn("flex gap-px", horizontal ? "no-scrollbar overflow-x-auto" : "flex-col")}>
        {sharing && !expanded && (
          <li className={cn("relative", horizontal ? "h-28 w-48 shrink-0" : "aspect-video")}>
            <Tile participant={sharing} share />
            <Button size="icon" className="absolute right-1 top-1 size-7" aria-label="Enlarge shared screen" onClick={() => setExpanded(true)}>
              <Maximize2Icon />
            </Button>
          </li>
        )}
        {participants.map((p) => (
          <li key={p.sessionId} data-testid="video-tile" className={cn(horizontal ? "h-28 w-40 shrink-0" : "aspect-[4/3]")}>
            <Tile participant={p} />
          </li>
        ))}
      </ul>
      {sharing && expanded && (
        <div className="fixed inset-4 z-50 border border-line bg-[#08191c] [&_video]:!object-contain">
          <Tile participant={sharing} share />
          <Button size="sm" className="absolute right-2 top-2" onClick={() => setExpanded(false)}>
            <Minimize2Icon /> Shrink
          </Button>
        </div>
      )}
    </div>
  );
}

export function CallButtons({ host }: { host: boolean }) {
  const call = useCall();
  const { useMicrophoneState, useCameraState, useScreenShareState, useIsCallRecordingInProgress } = useCallStateHooks();
  const mic = useMicrophoneState();
  const cam = useCameraState();
  const share = useScreenShareState();
  const recording = useIsCallRecordingInProgress();
  const [busy, setBusy] = useState(false);

  // Candidates must be told they are being recorded, so do not rely on one live message arriving.
  useEffect(() => {
    if (host) return;
    const id = setInterval(() => void call?.get().catch(() => {}), 10_000);
    return () => clearInterval(id);
  }, [call, host]);

  const canShare = typeof navigator !== "undefined" && !!navigator.mediaDevices?.getDisplayMedia;

  const guard = (action: () => Promise<unknown>, problem: string) => async () => {
    try {
      await action();
    } catch (error) {
      // Closing the browser's own picker is a choice, not a fault.
      if (error instanceof DOMException && error.name === "NotAllowedError" && problem === SHARE_PROBLEM) return;
      toast.error(problem);
    }
  };

  const toggleRecording = async () => {
    if (!call) return;
    setBusy(true);
    try {
      if (recording) await call.stopRecording();
      else await call.startRecording();
      toast.success(recording ? "Recording stopped" : "Recording starts in a few seconds");
    } catch {
      toast.error(recording ? "The recording could not be stopped" : "The recording could not be started");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {recording && !host && (
        <span className="flex items-center gap-1.5 pr-2 text-sm font-semibold text-vermilion">
          <span className="size-2.5 rounded-full bg-primary" /> Recording
        </span>
      )}
      <Button
        variant={mic.isMute ? "outline" : "secondary"}
        size="icon"
        className="size-9"
        aria-label={mic.isMute ? "Turn microphone on" : "Turn microphone off"}
        onClick={guard(() => mic.microphone.toggle(), "Your microphone could not be reached. Check the browser permission.")}
      >
        {mic.isMute ? <MicOffIcon className="text-vermilion" /> : <MicIcon />}
      </Button>
      <Button
        variant={cam.isMute ? "outline" : "secondary"}
        size="icon"
        className="size-9"
        aria-label={cam.isMute ? "Turn camera on" : "Turn camera off"}
        onClick={guard(() => cam.camera.toggle(), "Your camera could not be reached. Check the browser permission.")}
      >
        {cam.isMute ? <CameraOffIcon className="text-vermilion" /> : <CameraIcon />}
      </Button>
      {canShare && (
        <Button
          variant={share.isMute ? "outline" : "default"}
          size="icon"
          className="size-9"
          aria-label={share.isMute ? "Share your screen" : "Stop sharing your screen"}
          onClick={guard(() => share.screenShare.toggle(), SHARE_PROBLEM)}
        >
          {share.isMute ? <MonitorUpIcon /> : <XIcon />}
        </Button>
      )}
      {host && (
        <Button
          variant={recording ? "default" : "outline"}
          size="icon"
          className="size-9"
          disabled={busy}
          aria-label={recording ? "Stop recording" : "Record this interview"}
          onClick={toggleRecording}
        >
          <CircleDotIcon />
        </Button>
      )}
    </div>
  );
}

const SHARE_PROBLEM = "Your screen could not be shared.";
