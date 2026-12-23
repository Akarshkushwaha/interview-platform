"use client";

import { useCallStateHooks, VideoPreview } from "@stream-io/video-react-sdk";
import { CameraIcon, CameraOffIcon, MicIcon, MicOffIcon } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { PhaseMark } from "@/components/interviews/PhaseMark";
import { SystemModel } from "@/components/landing/SystemModel";
import { Person } from "@/components/shell/Person";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Connection } from "@/hooks/useCallConnection";
import { useNow } from "@/hooks/useNow";
import { copyText } from "@/lib/browser";
import { dayLabel, type Interview, isJoinable, phaseOf, relative, timeLabel } from "@/lib/utils";

interface Props {
  interview: Interview;
  connection: Connection;
  onRetry: () => void;
  onJoin: (withVideo: boolean) => Promise<void>;
}

export function Lobby({ interview, connection, onRetry, onJoin }: Props) {
  const now = useNow(5000);
  const [joining, setJoining] = useState(false);
  const phase = phaseOf(interview, now);
  const host = interview.seat === "interviewer";
  // Interviewers can go in early to set up. Candidates wait until the room opens.
  const canJoin = host || isJoinable(phase);
  const people = host ? [interview.candidate].filter((p) => !!p) : interview.interviewers;

  const join = async (withVideo: boolean) => {
    setJoining(true);
    await onJoin(withVideo);
    setJoining(false);
  };

  return (
    <main className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:gap-14 lg:py-16">
      <div>
        {connection.state === "ready" ? (
          <DeviceCheck />
        ) : (
          <div className="grid aspect-video place-items-center border border-line bg-card p-6">
            {connection.state === "connecting" ? (
              <div className="size-full" role="status" aria-label="Connecting to video">
                <SystemModel compact />
              </div>
            ) : (
              <div className="max-w-sm space-y-3">
                <p className="text-lg font-semibold">Video is not available</p>
                <p className="text-muted-foreground">
                  You can try again, or go in without it. The editor and the board still work.
                </p>
                <Button variant="outline" onClick={onRetry}>
                  Try video again
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="space-y-6">
        <PhaseMark phase={phase} />
        <h1 className="display text-4xl sm:text-5xl">{interview.title}</h1>
        <p className="text-lg text-muted-foreground">
          {dayLabel(interview.startTime)} at {timeLabel(interview.startTime)}, {interview.durationMinutes} minutes
        </p>
        {interview.description && <p className="whitespace-pre-line border-l-2 border-line pl-4">{interview.description}</p>}
        <div className="space-y-2">
          <p className="text-sm font-semibold">{host ? "Candidate" : "You will meet"}</p>
          {people.length > 0 ? (
            people.map((p, i) => (
              <div key={p.id ?? i}>
                <Person name={p.name} image={p.image} />
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">Nobody yet. Send the invite link to your candidate.</p>
          )}
        </div>
        {interview.inviteToken && (
          <Button
            variant="outline"
            onClick={() => copyText(`${window.location.origin}/invite/${interview.inviteToken}`, "Invite link copied")}
          >
            Copy invite link
          </Button>
        )}
        <div className="border-t border-line pt-6">
          {canJoin ? (
            <Button
              size="lg"
              className="w-full sm:w-auto"
              disabled={joining || connection.state === "connecting"}
              onClick={() => join(connection.state === "ready")}
            >
              {joining
                ? "Joining"
                : connection.state === "connecting"
                  ? "Connecting"
                  : connection.state === "failed"
                    ? "Join without video"
                    : "Join the room"}
            </Button>
          ) : (
            <p className="text-lg">
              The room opens 15 minutes before the start.{" "}
              <span className="font-semibold">Your interview is {relative(interview.startTime, now)}.</span>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}

const deviceProblem = (device: string) =>
  `Your ${device} did not start. Check that it is connected, allowed in the browser, and not in use by another app.`;

function DeviceCheck() {
  const { useCameraState, useMicrophoneState, useSpeakerState } = useCallStateHooks();
  const cam = useCameraState();
  const mic = useMicrophoneState();
  const speaker = useSpeakerState();

  return (
    <div className="space-y-4">
      <div className="aspect-video overflow-hidden border border-line bg-[#08191c]">
        <VideoPreview DisabledVideoPreview={CameraOff} NoCameraPreview={NoCamera} StartingCameraPreview={Starting} />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button variant={cam.isMute ? "outline" : "secondary"} aria-pressed={!cam.isMute} onClick={() => cam.camera.toggle().catch(() => toast.error(deviceProblem("camera")))}>
          {cam.isMute ? <CameraOffIcon /> : <CameraIcon />} Camera {cam.isMute ? "off" : "on"}
        </Button>
        <Button variant={mic.isMute ? "outline" : "secondary"} aria-pressed={!mic.isMute} onClick={() => mic.microphone.toggle().catch(() => toast.error(deviceProblem("microphone")))}>
          {mic.isMute ? <MicOffIcon /> : <MicIcon />} Microphone {mic.isMute ? "off" : "on"}
        </Button>
      </div>
      {(cam.isPromptingPermission || mic.isPromptingPermission) && (
        <p role="status">Your browser is asking for access. Choose Allow to be seen and heard.</p>
      )}
      {(!cam.hasBrowserPermission || !mic.hasBrowserPermission) && (
        <p role="alert" className="border-l-4 border-primary pl-3">
          Your browser is blocking the {!cam.hasBrowserPermission ? "camera" : "microphone"}. Open the site settings next to
          the address bar, allow access, then reload. You can still join without it.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-3">
        <DevicePicker label="Camera" devices={cam.devices} selected={cam.selectedDevice} onSelect={(id) => cam.camera.select(id)} />
        <DevicePicker label="Microphone" devices={mic.devices} selected={mic.selectedDevice} onSelect={(id) => mic.microphone.select(id)} />
        {speaker.isDeviceSelectionSupported && (
          <DevicePicker label="Speaker" devices={speaker.devices} selected={speaker.selectedDevice} onSelect={(id) => speaker.speaker.select(id)} />
        )}
      </div>
    </div>
  );
}

const Note = ({ children }: { children: string }) => (
  <p className="grid size-full place-items-center text-[#e6ede4]">{children}</p>
);
const CameraOff = () => <Note>Your camera is off</Note>;
const NoCamera = () => <Note>No camera found</Note>;
const Starting = () => <Note>Starting your camera</Note>;

function DevicePicker({
  label,
  devices,
  selected,
  onSelect,
}: {
  label: string;
  devices: MediaDeviceInfo[] | undefined;
  selected: string | undefined;
  onSelect: (id: string) => unknown;
}) {
  const named = devices?.filter((d) => d.deviceId) ?? [];
  if (named.length === 0) return null;
  const value = named.some((d) => d.deviceId === selected) ? selected : named[0].deviceId;
  return (
    <Select value={value} onValueChange={onSelect}>
      <SelectTrigger aria-label={label} className="[&>span]:truncate">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {named.map((d) => (
          <SelectItem key={d.deviceId} value={d.deviceId}>
            {d.label || label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
