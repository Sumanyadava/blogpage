"use client";

import { SplitText } from "@/components/SplitText";
import { usePageTransition } from "@/components/PageTransitionProvider";

export default function TestPageOne() {
  const { navigate, isTransitioning } = usePageTransition();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#f4f1ea] px-6 py-16 text-zinc-900">
      <div className="w-full max-w-xl text-center">
        <p
          data-tx-line
          className="mb-4 font-mono text-xs uppercase tracking-[0.26em] text-zinc-500 will-change-transform"
        >
          GSAP Transition Lab · 01 / 02
        </p>

        <h1 className="text-5xl font-semibold tracking-tight text-zinc-950 sm:text-7xl">
          <SplitText text="Page One" />
        </h1>

        <p
          data-tx-line
          className="mx-auto mt-6 max-w-md text-base leading-relaxed text-zinc-600 will-change-transform"
        >
          A warm paper canvas to test directional GSAP timelines with masked
          character reveals, blur-to-sharp copy, and a layered curtain wipe.
        </p>

        <div
          data-tx-line
          className="mt-10 flex items-center justify-center gap-4 will-change-transform"
        >
          <button
            type="button"
            disabled={isTransitioning}
            onClick={() => navigate("/test/newtest")}
            className="group cursor-pointer rounded-full bg-zinc-950 px-8 py-3.5 text-sm font-medium text-[#f4f1ea] transition-all duration-300 hover:bg-zinc-800 hover:shadow-lg disabled:cursor-wait disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-2">
              Go to Page Two
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </span>
          </button>
        </div>

        <p
          data-tx-line
          className="mt-8 font-mono text-xs text-zinc-400 will-change-transform"
        >
          Route: /test · Try browser back &amp; forward too
        </p>
      </div>
    </main>
  );
}
