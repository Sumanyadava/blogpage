"use client";

import { SplitText } from "@/components/SplitText";
import { usePageTransition } from "@/components/PageTransitionProvider";

export default function NewTestPage() {
  const { navigate, isTransitioning } = usePageTransition();

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0f1f24] px-6 py-16 text-[#e8f1f2]">
      <div className="w-full max-w-xl text-center">
        <p
          data-tx-line
          className="mb-4 font-mono text-xs uppercase tracking-[0.26em] text-[#7ea4ad] will-change-transform"
        >
          GSAP Transition Lab · 02 / 02
        </p>

        <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-7xl">
          <SplitText text="Page Two" />
        </h1>

        <p
          data-tx-line
          className="mx-auto mt-6 max-w-md text-base leading-relaxed text-[#b2c9ce] will-change-transform"
        >
          A deep slate canvas on the second route. Heading back reverses the
          character stagger, motion direction, and double-curtain wipe origin.
        </p>

        <div
          data-tx-line
          className="mt-10 flex items-center justify-center gap-4 will-change-transform"
        >
          <button
            type="button"
            disabled={isTransitioning}
            onClick={() => navigate("/test")}
            className="group cursor-pointer rounded-full bg-[#e8f1f2] px-8 py-3.5 text-sm font-medium text-[#0f1f24] transition-all duration-300 hover:bg-white hover:shadow-lg disabled:cursor-wait disabled:opacity-60"
          >
            <span className="inline-flex items-center gap-2">
              <span className="transition-transform duration-300 group-hover:-translate-x-1">
                ←
              </span>
              Back to Page One
            </span>
          </button>
        </div>

        <p
          data-tx-line
          className="mt-8 font-mono text-xs text-[#61828a] will-change-transform"
        >
          Route: /test/newtest · Try browser back &amp; forward too
        </p>
      </div>
    </main>
  );
}
