"use client";

import { StreamCall, StreamVideo } from "@stream-io/video-react-sdk";
import { useMutation, useQuery } from "convex/react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Lobby } from "@/components/room/Lobby";
import { Logo } from "@/components/shell/Logo";
import { Loading } from "@/components/shell/States";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { Button } from "@/components/ui/button";
import { useCallConnection } from "@/hooks/useCallConnection";
import { api } from "../../../../convex/_generated/api";

const Room = dynamic(() => import("@/components/room/Room").then((m) => m.Room), {
  ssr: false,
  loading: () => <Loading full label="Setting up the room" />,
});

export function Meeting({ streamCallId }: { streamCallId: string }) {
  const interview = useQuery(api.interviews.getByCallId, { streamCallId });
  const markOpened = useMutation(api.interviews.markOpened);
  const router = useRouter();
  const [joined, setJoined] = useState<"video" | "plain" | null>(null);

  const interviewId = interview?._id;
  const status = interview?.status;
  const { connection, retry } = useCallConnection(streamCallId, status === "upcoming");

  useEffect(() => {
    if (interviewId) markOpened({ interviewId }).catch(() => {});
  }, [interviewId, markOpened]);

  // An interviewer ended it, from here or from another tab. Take everyone to the review.
  useEffect(() => {
    if (status && status !== "upcoming" && status !== "cancelled") router.replace(`/review/${streamCallId}`);
  }, [status, streamCallId, router]);

  if (interview === undefined) return <Loading full label="Finding your interview" />;

  if (interview === null || interview.status === "cancelled") {
    return (
      <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-6 py-8">
        <Logo />
        <div className="my-auto space-y-5">
          <h1 className="display text-4xl sm:text-5xl">
            {interview ? "This interview was cancelled" : "You are not on this interview"}
          </h1>
          <p className="text-lg text-muted-foreground">
            {interview
              ? "Get in touch with the person who invited you if you did not expect that."
              : "The link may be wrong, or you may be signed in with a different account than the one invited."}
          </p>
          <Button asChild>
            <Link href="/home">Go to your home page</Link>
          </Button>
        </div>
      </main>
    );
  }
  if (interview.status !== "upcoming") return <Loading full label="Opening the review" />;

  const join = async (withVideo: boolean) => {
    if (!withVideo || connection.state !== "ready") return setJoined("plain");
    try {
      await connection.call.join();
      setJoined("video");
    } catch (error) {
      console.error(error);
      toast.error("Video could not connect. You can still join without it.");
      retry();
    }
  };

  const content = joined ? (
    <Room interview={interview} withVideo={joined === "video" && connection.state === "ready"} />
  ) : (
    <div className="min-h-dvh">
      <header className="flex items-center justify-between border-b border-line px-4 py-3 sm:px-6">
        <Link href="/home" aria-label="CodeSync home">
          <Logo />
        </Link>
        <ThemeToggle />
      </header>
      <Lobby interview={interview} connection={connection} onRetry={retry} onJoin={join} />
    </div>
  );

  if (connection.state !== "ready") return content;
  return (
    <StreamVideo client={connection.client}>
      <StreamCall call={connection.call}>{content}</StreamCall>
    </StreamVideo>
  );
}
