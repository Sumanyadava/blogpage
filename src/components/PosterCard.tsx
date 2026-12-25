"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import type { Post } from "@/data/posts";

interface PosterCardProps {
  post: Post;
  isActive: boolean;
  isScrolling: boolean;
  index: number;
  activeIndex: number;
  cardRef: (el: HTMLDivElement | null) => void;
}

export function PosterCard({
  post,
  isActive,
  isScrolling,
  index,
  activeIndex,
  cardRef,
}: PosterCardProps) {
  const targetScale = isScrolling
    ? isActive
      ? 0.66
      : 0.58
    : isActive
      ? 1.12
      : 0.74;

  const targetOpacity = isScrolling
    ? isActive
      ? 0.75
      : 0.25
    : isActive
      ? 1
      : 0.3;

  const targetY =
    isScrolling || index === activeIndex
      ? 0
      : index < activeIndex
        ? -86
        : 86;

  return (
    <div
      ref={cardRef}
      data-index={index}
      className="-my-20 flex w-full justify-center"
    >
      <motion.div
        animate={{
          scale: targetScale,
          opacity: targetOpacity,
          y: targetY,
        }}
        transition={{
          duration: isScrolling ? 0.35 : 0.5,
          ease: [0.16, 1, 0.3, 1],
        }}
        className="relative w-full max-w-[320px] sm:max-w-[360px] md:max-w-[400px] bg-black"
      >
        <Link
          href={`/posts/${post.slug}`}
          className="group relative block aspect-[3/4] w-full overflow-hidden rounded-sm border border-white/10 bg-zinc-900/80 shadow-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          {/* Poster ambient gradient artwork */}
          <div
            className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105"
            style={{
              background: `
                radial-gradient(circle at 30% 25%, ${post.accentColor}cc 0%, transparent 55%),
                radial-gradient(circle at 75% 80%, ${post.secondaryColor}ee 0%, #09090b 85%)
              `,
            }}
          />

          {/* Editorial grid & geometric motif */}
          <div className="relative flex h-full flex-col justify-between p-6 text-zinc-100">
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-white/70">
              <span>ISSUE {post.issueNumber}</span>
              <span>{post.year}</span>
            </div>

            <div className="my-auto flex flex-col items-center text-center">
              <div
                className="mb-5 h-24 w-24 rounded-full border border-white/20 backdrop-blur-sm transition-transform duration-700 group-hover:scale-110"
                style={{
                  background: `linear-gradient(135deg, ${post.accentColor}88, transparent)`,
                }}
              />
              <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/60">
                {post.category}
              </span>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white">
                {post.displayTitle}
              </h2>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60">
              <span>{post.readTime}</span>
              <span className="transition-transform duration-300 group-hover:translate-x-1">
                Read Essay →
              </span>
            </div>
          </div>
        </Link>
      </motion.div>
    </div>
  );
}
