"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { SystemDrawing } from "./SystemDrawing";

const Scene = dynamic(() => import("./SystemScene"), { ssr: false, loading: () => null });

export function hasWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

/**
 * The 3D model of a running system. `progress` (0 to 1) assembles it. Falls back to a line drawing
 * without WebGL, holds still for people who prefer less motion, and stops rendering off screen.
 */
export function SystemModel({
  progress,
  compact = false,
  className,
}: {
  progress?: React.RefObject<number>;
  compact?: boolean;
  className?: string;
}) {
  const holder = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"pending" | "live" | "still" | "drawing">("pending");
  const [visible, setVisible] = useState(false);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const decide = () => setMode(!hasWebGL() ? "drawing" : media.matches ? "still" : "live");
    // Let the text paint first.
    const id = setTimeout(decide, 150);
    media.addEventListener("change", decide);
    return () => {
      clearTimeout(id);
      media.removeEventListener("change", decide);
    };
  }, []);

  useEffect(() => {
    if (!holder.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(holder.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={holder} aria-hidden className={cn("relative size-full", className)}>
      <SystemDrawing
        className={cn("absolute inset-0 size-full transition-opacity duration-700", drawn ? "opacity-0" : "opacity-60")}
      />
      {(mode === "live" || mode === "still") && (
        <div className={cn("absolute inset-0 transition-opacity duration-700", drawn ? "opacity-100" : "opacity-0")}>
          <Scene progress={progress} compact={compact} still={mode === "still"} active={visible} onDrawn={() => setDrawn(true)} />
        </div>
      )}
    </div>
  );
}
