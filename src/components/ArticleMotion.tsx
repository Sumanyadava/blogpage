"use client";

import { useEffect, useState } from "react";

interface ReadingProgressProps {
  accentColor: string;
}

/**
 * Razor-thin scroll-linked reading progress bar pinned to the top viewport edge.
 */
export function ReadingProgressBar({ accentColor }: ReadingProgressProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const next = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 1;
      setProgress(next);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-white/[0.06]"
    >
      <div
        className="h-full w-full origin-left will-change-transform"
        style={{
          backgroundColor: accentColor,
          transform: `scaleX(${progress})`,
        }}
      />
    </div>
  );
}

/**
 * Compact reading progress readout + bar for the sticky desktop rail.
 */
export function RailReadingMeter({ accentColor }: ReadingProgressProps) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 1;
      setPercent(Math.round(ratio * 100));
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] text-zinc-400">
        <span>Reading</span>
        <span className="font-mono tabular-nums text-zinc-200">{percent}%</span>
      </div>
      <div className="h-px w-full bg-white/10">
        <div
          className="h-full w-full origin-left will-change-transform"
          style={{
            backgroundColor: accentColor,
            transform: `scaleX(${percent / 100})`,
          }}
        />
      </div>
    </div>
  );
}

/**
 * Whisper-quiet vertical parallax wrapper for the cover poster specimen only.
 */
export function CoverParallax({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafId = 0;
    const update = () => {
      const clamped = Math.min(48, Math.max(0, window.scrollY * 0.08));
      setOffsetY(clamped);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      className={`will-change-transform ${className}`}
      style={{ transform: `translate3d(0, ${offsetY}px, 0)` }}
    >
      {children}
    </div>
  );
}
