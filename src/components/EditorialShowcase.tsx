"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { POSTS, type PostCategory } from "@/data/posts";
import { TopBar } from "./TopBar";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { PosterCard } from "./PosterCard";

type EntrancePhase = "flash" | "entering" | "ready";

const DOLLY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const FLASH_HOLD_MS = 220;
const DOLLY_DURATION_S = 1.85;

export function EditorialShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<"All" | PostCategory>(
    "All"
  );
  const [phase, setPhase] = useState<EntrancePhase>(
    prefersReducedMotion ? "ready" : "flash"
  );

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return POSTS;
    return POSTS.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  // Default hero poster is "Undisputed" when viewing All, otherwise first item
  const defaultHeroIndex = useMemo(() => {
    const idx = filteredPosts.findIndex((p) => p.slug === "undisputed");
    return idx >= 0 ? idx : 0;
  }, [filteredPosts]);

  // 3x looped list for seamless infinite scrolling
  const loopedPosts = useMemo(
    () => [...filteredPosts, ...filteredPosts, ...filteredPosts],
    [filteredPosts]
  );

  const [activeLoopIndex, setActiveLoopIndex] = useState(
    filteredPosts.length + defaultHeroIndex
  );
  const [isScrolling, setIsScrolling] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSnappingRef = useRef(false);

  const safeActiveIndex = activeLoopIndex % filteredPosts.length;
  const activePost = filteredPosts[safeActiveIndex] ?? filteredPosts[0];

  const scrollToCard = useCallback(
    (index: number, immediate = false) => {
      // Target the middle copy in the 3x looped list
      const targetLoopIndex = filteredPosts.length + index;
      const el = cardRefs.current[targetLoopIndex];
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const targetY =
        window.scrollY + rect.top - window.innerHeight / 2 + rect.height / 2;

      if (!immediate && lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: false });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: immediate ? "auto" : "smooth",
        });
      }
    },
    [filteredPosts.length]
  );

  // Initialize Lenis for smooth momentum scrolling
  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.95,
      wheelMultiplier: 2.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }
    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // One-shot reload / filter reset dolly-zoom entrance
  useEffect(() => {
    setActiveLoopIndex(filteredPosts.length + defaultHeroIndex);

    // Center the hero poster immediately in scroll space
    const centerFrame = requestAnimationFrame(() => {
      scrollToCard(defaultHeroIndex, true);
    });

    if (prefersReducedMotion) {
      setPhase("ready");
      return () => cancelAnimationFrame(centerFrame);
    }

    setPhase("flash");

    const flashTimer = setTimeout(() => {
      setPhase("entering");
    }, FLASH_HOLD_MS);

    const readyTimer = setTimeout(() => {
      setPhase("ready");
    }, FLASH_HOLD_MS + DOLLY_DURATION_S * 1000);

    return () => {
      cancelAnimationFrame(centerFrame);
      clearTimeout(flashTimer);
      clearTimeout(readyTimer);
    };
  }, [activeCategory, defaultHeroIndex, prefersReducedMotion, scrollToCard]);

  // Lock scroll during flash/entering, hand off to Lenis when ready
  useEffect(() => {
    if (!lenisRef.current) return;
    if (phase === "ready") {
      lenisRef.current.start();
    } else {
      lenisRef.current.stop();
    }
  }, [phase]);

  // Track which poster card is closest to viewport center + infinite wrap + scroll-reactive state
  useEffect(() => {
    const updateActiveCard = () => {
      if (phase !== "ready") return;

      // Ignore scroll events caused by our own snap-to-center animation
      if (isSnappingRef.current) return;

      // Mark actively scrolling and debounce settle
      setIsScrolling(true);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (snapTimeoutRef.current) {
        clearTimeout(snapTimeoutRef.current);
      }

      // Seamless infinite wrap across the 3x looped list
      const firstSetStart = cardRefs.current[0]?.offsetTop ?? 0;
      const secondSetStart =
        cardRefs.current[filteredPosts.length]?.offsetTop ?? 0;
      const setHeight = secondSetStart - firstSetStart;

      if (setHeight > 0) {
        if (window.scrollY < firstSetStart + setHeight * 0.25) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(window.scrollY + setHeight, {
              immediate: true,
            });
          } else {
            window.scrollTo(0, window.scrollY + setHeight);
          }
        } else if (window.scrollY > firstSetStart + setHeight * 1.75) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(window.scrollY - setHeight, {
              immediate: true,
            });
          } else {
            window.scrollTo(0, window.scrollY - setHeight);
          }
        }
      }

      const viewportCenter = window.innerHeight / 2;
      let closestIdx = 0;
      let minDistance = Infinity;
      let closestOffset = 0;

      cardRefs.current.forEach((el, idx) => {
        if (!el || idx >= loopedPosts.length) return;
        const rect = el.getBoundingClientRect();
        const cardCenter = rect.top + rect.height / 2;
        const offset = cardCenter - viewportCenter;
        const distance = Math.abs(offset);
        if (distance < minDistance) {
          minDistance = distance;
          closestIdx = idx;
          closestOffset = offset;
        }
      });

      setActiveLoopIndex(closestIdx);

      // When user stops scrolling, wait 1s, then glide to center and zoom in simultaneously (0.5s)
      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
        if (Math.abs(closestOffset) > 8 && lenisRef.current) {
          isSnappingRef.current = true;
          lenisRef.current.scrollTo(window.scrollY + closestOffset, {
            duration: 0.5,
            easing: (t) => 1 - Math.pow(1 - t, 4),
          });
          snapTimeoutRef.current = setTimeout(() => {
            isSnappingRef.current = false;
          }, 520);
        }
      }, 300);
    };

    window.addEventListener("scroll", updateActiveCard, { passive: true });
    window.addEventListener("resize", updateActiveCard, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateActiveCard);
      window.removeEventListener("resize", updateActiveCard);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (snapTimeoutRef.current) {
        clearTimeout(snapTimeoutRef.current);
      }
    };
  }, [filteredPosts.length, loopedPosts.length, phase]);

  const isHudVisible = phase !== "flash";

  return (
    <div id="work" className="relative min-h-screen w-full bg-[#050505]">
      {/* Dark #050505 flash hold overlay */}
      <AnimatePresence>
        {phase === "flash" && (
          <motion.div
            key="flash-hold"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="fixed inset-0 z-50 bg-[#050505]"
          />
        )}
      </AnimatePresence>

      <AmbientBackdrop
        accentColor={activePost.accentColor}
        secondaryColor={activePost.secondaryColor}
        activeSlug={activePost.slug}
      />

      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: isHudVisible ? 1 : 0, y: isHudVisible ? 0 : -8 }}
        transition={{ duration: 0.7, delay: 0.1, ease: DOLLY_EASE }}
      >
        <TopBar
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          showFilter
        />
      </motion.div>

      {/* Fixed Left HUD: Bold uppercase display title + studio description */}
      <aside className="pointer-events-none fixed bottom-8 left-6 z-30 max-w-xs md:bottom-10 md:left-10 md:max-w-sm">
        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            {isHudVisible && (
              <motion.h1
                key={activePost.slug}
                initial={
                  prefersReducedMotion
                    ? false
                    : { y: "100%", clipPath: "inset(0 0 100% 0)" }
                }
                animate={{ y: "0%", clipPath: "inset(0 0 0% 0)" }}
                exit={{ y: "-100%", clipPath: "inset(100% 0 0 0)" }}
                transition={{ duration: 0.5, ease: DOLLY_EASE }}
                className="text-4xl font-bold uppercase leading-[0.92] tracking-tighter text-white sm:text-5xl md:text-6xl"
              >
                {activePost.displayTitle}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        <div className="overflow-hidden">
          <AnimatePresence mode="wait">
            {isHudVisible && (
              <motion.p
                key={`${activePost.slug}-desc`}
                initial={
                  prefersReducedMotion
                    ? false
                    : { opacity: 0, y: "100%", clipPath: "inset(0 0 100% 0)" }
                }
                animate={{ opacity: 1, y: "0%", clipPath: "inset(0 0 0% 0)" }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.45, delay: 0.08, ease: DOLLY_EASE }}
                className="mt-3 text-xs leading-relaxed text-zinc-400 md:text-sm"
              >
                {activePost.excerpt}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </aside>

      {/* Fixed Right HUD: Right-aligned project index list */}
      <aside
        aria-label="Article index"
        className="fixed right-6 top-1/2 z-30 hidden -translate-y-1/2 text-right md:block lg:right-10"
      >
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { opacity: 0, x: 20, clipPath: "inset(0 0 100% 0)" }
          }
          animate={
            isHudVisible
              ? { opacity: 1, x: 0, clipPath: "inset(0 0 0% 0)" }
              : { opacity: 0, x: 20, clipPath: "inset(0 0 100% 0)" }
          }
          transition={{ duration: 0.9, delay: 0.15, ease: DOLLY_EASE }}
        >
          <motion.ul
            animate={{ y: -(safeActiveIndex * 28) + 40 }}
            transition={{ duration: 0.55, ease: DOLLY_EASE }}
            className="flex flex-col items-end gap-2.5"
          >
            {filteredPosts.map((post, idx) => {
              const isCurrent = idx === safeActiveIndex;
              return (
                <li key={post.slug}>
                  <button
                    type="button"
                    onClick={() => {
                      if (phase === "ready") scrollToCard(idx);
                    }}
                    className={`flex items-center gap-3 text-xs uppercase tracking-[0.16em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 ${
                      isCurrent
                        ? "font-semibold text-white"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    <span className="font-mono text-[10px] text-zinc-600">
                      {post.issueNumber}
                    </span>
                    <span>{post.title}</span>
                  </button>
                </li>
              );
            })}
          </motion.ul>
        </motion.div>
      </aside>

      {/* Center Column: Miniature stack pull-back -> Dolly-zoom settle */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-[28vh]">
        <motion.div
          initial={
            prefersReducedMotion
              ? false
              : { scale: 0.28, opacity: 0.65 }
          }
          animate={
            phase === "flash"
              ? { scale: 0.28, opacity: 0 }
              : { scale: 1, opacity: 1 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : DOLLY_DURATION_S,
            ease: DOLLY_EASE,
          }}
          className="w-full origin-center"
        >
          {loopedPosts.map((post, idx) => (
            <PosterCard
              key={`${post.slug}-${idx}`}
              post={post}
              index={idx}
              activeIndex={activeLoopIndex}
              isActive={idx === activeLoopIndex}
              isScrolling={isScrolling}
              cardRef={(el) => {
                cardRefs.current[idx] = el;
              }}
            />
          ))}
        </motion.div>
      </main>
    </div>
  );
}
