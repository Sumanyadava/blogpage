"use client";

import { motion, AnimatePresence } from "framer-motion";

interface AmbientBackdropProps {
  accentColor: string;
  secondaryColor: string;
  activeSlug: string;
}

export function AmbientBackdrop({
  accentColor,
  secondaryColor,
  activeSlug,
}: AmbientBackdropProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-zinc-950"
    >
      <AnimatePresence mode="sync">
        <motion.div
          key={activeSlug}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
          style={{
            background: `
              radial-gradient(65% 55% at 50% 48%, ${accentColor}38 0%, transparent 72%),
              radial-gradient(80% 70% at 20% 85%, ${secondaryColor}88 0%, transparent 70%)
            `,
            filter: "saturate(0.65) blur(48px)",
          }}
        />
      </AnimatePresence>

      {/* Subtle vignette to anchor the 3-column HUD */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, transparent 30%, rgba(9, 9, 11, 0.72) 100%)",
        }}
      />
    </div>
  );
}
