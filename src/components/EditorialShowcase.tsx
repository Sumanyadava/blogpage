"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import Lenis from "lenis";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { POSTS, type PostCategory } from "@/data/posts";
import { TopBar } from "./TopBar";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { PosterCard } from "./PosterCard";

type EntrancePhase = "flash" | "entering" | "ready";

const DOLLY_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const FLASH_HOLD_MS = 220;
const DOLLY_DURATION_S = 3.2;

// Persists across client-side route changes, resets only on full page load/refresh
let hasPlayedEntrance = false;
let savedCategory: "All" | PostCategory = "All";
let savedPostSlug: string | null = null;

function getSavedTargetIndex(posts: typeof POSTS, fallbackIndex: number) {
  if (!hasPlayedEntrance || !savedPostSlug) return fallbackIndex;
  const idx = posts.findIndex((post) => post.slug === savedPostSlug);
  return idx >= 0 ? idx : fallbackIndex;
}

export function EditorialShowcase() {
  const prefersReducedMotion = useReducedMotion();
  const [activeCategory, setActiveCategory] = useState<"All" | PostCategory>(
    hasPlayedEntrance ? savedCategory : "All"
  );
  const skipEntrance = Boolean(prefersReducedMotion || hasPlayedEntrance);
  const [phase, setPhase] = useState<EntrancePhase>(
    skipEntrance ? "ready" : "flash"
  );

  const filteredPosts = useMemo(() => {
    if (activeCategory === "All") return POSTS;
    return POSTS.filter((post) => post.category === activeCategory);
  }, [activeCategory]);

  // Default hero poster is the first item
  const defaultHeroIndex = 0;

  // 3x looped list for seamless infinite scrolling
  const loopedPosts = useMemo(
    () => [...filteredPosts, ...filteredPosts, ...filteredPosts],
    [filteredPosts]
  );

  const [activeLoopIndex, setActiveLoopIndex] = useState(() => {
    if (!skipEntrance) return 0;
    const targetIndex = getSavedTargetIndex(filteredPosts, defaultHeroIndex);
    return filteredPosts.length + targetIndex;
  });
  const [isScrolling, setIsScrolling] = useState(!skipEntrance);
  const [isRestoring, setIsRestoring] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const snapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isSnappingRef = useRef(false);

  const safeActiveIndex = activeLoopIndex % filteredPosts.length;
  const activePost = filteredPosts[safeActiveIndex] ?? filteredPosts[0];

  const handleRegisterRef = useCallback(
    (index: number, el: HTMLDivElement | null) => {
      cardRefs.current[index] = el;
    },
    []
  );

  const handleCardSelect = useCallback(
    (slug: string, e: MouseEvent<HTMLAnchorElement>) => {
      if (
        !e.metaKey &&
        !e.ctrlKey &&
        !e.shiftKey &&
        !e.altKey &&
        e.button === 0
      ) {
        savedPostSlug = slug;
        isSnappingRef.current = true;
        if (snapTimeoutRef.current) {
          clearTimeout(snapTimeoutRef.current);
        }
        snapTimeoutRef.current = setTimeout(() => {
          isSnappingRef.current = false;
        }, 400);
      }
    },
    []
  );

  const getCardCenterY = useCallback((el: HTMLElement) => {
    let top = 0;
    let curr: HTMLElement | null = el;
    while (curr) {
      top += curr.offsetTop;
      curr = curr.offsetParent as HTMLElement | null;
    }
    return top - window.innerHeight / 2 + el.offsetHeight / 2;
  }, []);

  const scrollToCard = useCallback(
    (index: number, immediate = false) => {
      // Target the middle copy in the 3x looped list
      const targetLoopIndex = filteredPosts.length + index;
      const el = cardRefs.current[targetLoopIndex];
      if (!el) return;
      const targetY = getCardCenterY(el);

      if (immediate) {
        window.scrollTo({ top: targetY, behavior: "instant" });
        lenisRef.current?.scrollTo(targetY, { immediate: true, force: true });
      } else if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { immediate: false });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [filteredPosts.length, getCardCenterY]
  );

  // Persist category across client-side route changes
  useEffect(() => {
    savedCategory = activeCategory;
  }, [activeCategory]);

  // Trim stale refs when switching to a shorter filtered category
  useLayoutEffect(() => {
    if (cardRefs.current.length > loopedPosts.length) {
      cardRefs.current.length = loopedPosts.length;
    }
  }, [loopedPosts.length]);

  // Restore exact saved card synchronously before paint on return (and <Activity> re-show) or filter switch
  useLayoutEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (!prefersReducedMotion && !hasPlayedEntrance) return;

    const targetIndex = getSavedTargetIndex(filteredPosts, defaultHeroIndex);
    isSnappingRef.current = true;
    scrollToCard(targetIndex, true);

    let clearRestoreRaf = 0;
    const assertScrollRaf = requestAnimationFrame(() => {
      scrollToCard(targetIndex, true);
      clearRestoreRaf = requestAnimationFrame(() => {
        setIsRestoring(false);
      });
    });

    const snapClearTimer = setTimeout(() => {
      isSnappingRef.current = false;
    }, 250);

    return () => {
      cancelAnimationFrame(assertScrollRaf);
      cancelAnimationFrame(clearRestoreRaf);
      clearTimeout(snapClearTimer);
      isSnappingRef.current = false;

      // Next.js 16 <Activity> keeps this component mounted while hidden.
      // Snap React state to the clicked card offscreen so returning shows zero slide/flash.
      if (hasPlayedEntrance && savedPostSlug) {
        const nextTargetIndex = getSavedTargetIndex(
          filteredPosts,
          defaultHeroIndex
        );
        setIsRestoring(true);
        setIsScrolling(false);
        setPhase("ready");
        setActiveLoopIndex(filteredPosts.length + nextTargetIndex);
      }
    };
  }, [
    activeCategory,
    defaultHeroIndex,
    filteredPosts,
    prefersReducedMotion,
    scrollToCard,
  ]);

  // Initialize Lenis for smooth momentum scrolling (syncs to current scrollY immediately)
  useEffect(() => {
    const lenis = new Lenis({
      duration: 0.95,
      wheelMultiplier: 2.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenisRef.current = lenis;

    // Ensure Lenis starts synced to the restored card position after <Activity> re-show / mount
    if (hasPlayedEntrance || prefersReducedMotion) {
      const targetIndex = getSavedTargetIndex(filteredPosts, defaultHeroIndex);
      const el = cardRefs.current[filteredPosts.length + targetIndex];
      if (el) {
        const targetY = getCardCenterY(el);
        window.scrollTo({ top: targetY, behavior: "instant" });
        lenis.scrollTo(targetY, { immediate: true, force: true });
      }
    }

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
    // Re-sync cleanly when Activity hides/shows or category changes
  }, [defaultHeroIndex, filteredPosts, getCardCenterY, prefersReducedMotion]);

  // One-shot initial page load / browser refresh entrance animation
  useEffect(() => {
    if (prefersReducedMotion || hasPlayedEntrance) return;

    let scrollRafId = 0;
    let settleRafId = 0;
    let lastApproxIdx = 0;
    const centerFrame = requestAnimationFrame(() => {
      const startEl = cardRefs.current[0];
      if (startEl) {
        window.scrollTo({ top: getCardCenterY(startEl), behavior: "instant" });
      }
    });

    const flashTimer = setTimeout(() => {
      setPhase("entering");

      const startEl = cardRefs.current[0];
      const endEl = cardRefs.current[filteredPosts.length * 2 + defaultHeroIndex];
      const startY = startEl ? getCardCenterY(startEl) : 0;
      const endY = endEl ? getCardCenterY(endEl) : startY;
      const durationMs = DOLLY_DURATION_S * 1000;
      const startTime = performance.now();

      const animateScroll = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(elapsed / durationMs, 1);
        // Start slow, pick up pace in the middle, and decelerate smoothly to a stop
        const eased =
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const currentY = startY + (endY - startY) * eased;
        window.scrollTo({ top: currentY, behavior: "instant" });

        const approxIdx = Math.min(
          Math.round(eased * (filteredPosts.length * 2 + defaultHeroIndex)),
          filteredPosts.length * 2 + defaultHeroIndex
        );
        if (approxIdx !== lastApproxIdx) {
          lastApproxIdx = approxIdx;
          setActiveLoopIndex(approxIdx);
        }

        if (t < 1) {
          scrollRafId = requestAnimationFrame(animateScroll);
        }
      };

      scrollRafId = requestAnimationFrame(animateScroll);
    }, FLASH_HOLD_MS);

    const readyTimer = setTimeout(() => {
      cancelAnimationFrame(scrollRafId);
      hasPlayedEntrance = true;
      savedPostSlug = filteredPosts[defaultHeroIndex]?.slug ?? null;
      setActiveLoopIndex(filteredPosts.length + defaultHeroIndex);
      scrollToCard(defaultHeroIndex, true);
      setPhase("ready");
      // Let the wrap settle for one frame before zooming the selected card in
      settleRafId = requestAnimationFrame(() => {
        setIsScrolling(false);
      });
    }, FLASH_HOLD_MS + DOLLY_DURATION_S * 1000);

    return () => {
      cancelAnimationFrame(centerFrame);
      cancelAnimationFrame(scrollRafId);
      cancelAnimationFrame(settleRafId);
      clearTimeout(flashTimer);
      clearTimeout(readyTimer);
    };
  }, [
    defaultHeroIndex,
    filteredPosts,
    getCardCenterY,
    prefersReducedMotion,
    scrollToCard,
  ]);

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
    let measureRafId = 0;

    const updateActiveCard = () => {
      measureRafId = 0;
      if (phase !== "ready") return;

      // Ignore scroll events caused by our own snap-to-center animation
      if (isSnappingRef.current) return;

      // Mark actively scrolling and debounce settle
      setIsScrolling((prev) => (prev ? prev : true));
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
              force: true,
            });
          } else {
            window.scrollTo({
              top: window.scrollY + setHeight,
              behavior: "instant",
            });
          }
        } else if (window.scrollY > firstSetStart + setHeight * 1.75) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(window.scrollY - setHeight, {
              immediate: true,
              force: true,
            });
          } else {
            window.scrollTo({
              top: window.scrollY - setHeight,
              behavior: "instant",
            });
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
      const settledPost = filteredPosts[closestIdx % filteredPosts.length];
      if (settledPost) {
        savedPostSlug = settledPost.slug;
      }

      // When user stops scrolling, wait 300ms, then glide to center and zoom in simultaneously (0.5s)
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

    const scheduleUpdate = () => {
      if (measureRafId) return;
      measureRafId = requestAnimationFrame(updateActiveCard);
    };

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (measureRafId) {
        cancelAnimationFrame(measureRafId);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      if (snapTimeoutRef.current) {
        clearTimeout(snapTimeoutRef.current);
      }
    };
  }, [filteredPosts, loopedPosts.length, phase]);

  const isHudVisible = phase === "ready";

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

      <motion.div
        initial={skipEntrance ? false : { opacity: 0 }}
        animate={{ opacity: isHudVisible ? 1 : 0 }}
        transition={
          isRestoring
            ? { duration: 0 }
            : { duration: 0.9, ease: DOLLY_EASE }
        }
      >
        <AmbientBackdrop
          accentColor={activePost.accentColor}
          secondaryColor={activePost.secondaryColor}
          activeSlug={activePost.slug}
          skipMountAnimation={skipEntrance}
          disableTransition={isRestoring}
        />
      </motion.div>

      <motion.div
        initial={
          skipEntrance
            ? false
            : { opacity: 0, y: -16, filter: "blur(6px)" }
        }
        animate={
          isHudVisible
            ? { opacity: 1, y: 0, filter: "blur(0px)" }
            : { opacity: 0, y: -16, filter: "blur(6px)" }
        }
        transition={
          isRestoring
            ? { duration: 0 }
            : { duration: 0.75, delay: 0.05, ease: DOLLY_EASE }
        }
      >
        <TopBar
          activeCategory={activeCategory}
          onSelectCategory={(cat) => {
            savedPostSlug = null;
            const nextPosts =
              cat === "All"
                ? POSTS
                : POSTS.filter((post) => post.category === cat);
            setIsRestoring(true);
            setIsScrolling(false);
            setPhase("ready");
            setActiveCategory(cat);
            setActiveLoopIndex(nextPosts.length + defaultHeroIndex);
          }}
          showFilter
        />
      </motion.div>

      {/* Fixed Left HUD: Bold uppercase display title + studio description */}
      <aside className="pointer-events-none fixed bottom-8 left-6 z-30 max-w-xs md:bottom-10 md:left-10 md:max-w-sm">
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" initial={!skipEntrance}>
            {isHudVisible && (
              <motion.h1
                key={activePost.slug}
                initial={{
                  y: "100%",
                  opacity: 0,
                  clipPath: "inset(0 0 100% 0)",
                }}
                animate={{
                  y: "0%",
                  opacity: 1,
                  clipPath: "inset(0 0 0% 0)",
                }}
                exit={
                  isRestoring
                    ? { opacity: 0, transition: { duration: 0 } }
                    : {
                        y: "-100%",
                        opacity: 0,
                        clipPath: "inset(100% 0 0 0)",
                      }
                }
                transition={
                  isRestoring
                    ? { duration: 0 }
                    : { duration: 0.55, ease: DOLLY_EASE }
                }
                className="text-4xl font-bold uppercase leading-[0.92] tracking-tighter text-white sm:text-5xl md:text-6xl"
              >
                {activePost.displayTitle}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        <div className="overflow-hidden">
          <AnimatePresence mode="wait" initial={!skipEntrance}>
            {isHudVisible && (
              <motion.p
                key={`${activePost.slug}-desc`}
                initial={{
                  opacity: 0,
                  y: "60%",
                  filter: "blur(4px)",
                  clipPath: "inset(0 0 100% 0)",
                }}
                animate={{
                  opacity: 1,
                  y: "0%",
                  filter: "blur(0px)",
                  clipPath: "inset(0 0 0% 0)",
                }}
                exit={
                  isRestoring
                    ? { opacity: 0, transition: { duration: 0 } }
                    : { opacity: 0, y: -6, filter: "blur(3px)" }
                }
                transition={
                  isRestoring
                    ? { duration: 0 }
                    : { duration: 0.5, delay: 0.06, ease: DOLLY_EASE }
                }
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
            skipEntrance
              ? false
              : { opacity: 0, x: 20, clipPath: "inset(0 0 100% 0)" }
          }
          animate={
            isHudVisible
              ? { opacity: 1, x: 0, clipPath: "inset(0 0 0% 0)" }
              : { opacity: 0, x: 20, clipPath: "inset(0 0 100% 0)" }
          }
          transition={
            isRestoring
              ? { duration: 0 }
              : { duration: 0.9, delay: 0.15, ease: DOLLY_EASE }
          }
        >
          <motion.ul
            initial={skipEntrance ? false : undefined}
            animate={{ y: -(safeActiveIndex * 28) + 40 }}
            transition={
              isRestoring
                ? { duration: 0 }
                : { duration: 0.55, ease: DOLLY_EASE }
            }
            className="flex flex-col items-end gap-2.5"
          >
            {filteredPosts.map((post, idx) => {
              const isCurrent = idx === safeActiveIndex;
              return (
                <motion.li
                  key={post.slug}
                  initial={
                    skipEntrance
                      ? false
                      : { opacity: 0, x: 24, filter: "blur(4px)" }
                  }
                  animate={
                    isHudVisible
                      ? { opacity: 1, x: 0, filter: "blur(0px)" }
                      : { opacity: 0, x: 24, filter: "blur(4px)" }
                  }
                  transition={
                    isRestoring
                      ? { duration: 0 }
                      : {
                          duration: 0.55,
                          delay: isHudVisible ? 0.12 + idx * 0.045 : 0,
                          ease: DOLLY_EASE,
                        }
                  }
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (phase === "ready") {
                        savedPostSlug = post.slug;
                        scrollToCard(idx);
                      }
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
                </motion.li>
              );
            })}
          </motion.ul>
        </motion.div>
      </aside>

      {/* Fixed Bottom-Right UX Affordance: quiet issue counter + scroll cue */}
      <motion.div
        aria-live="polite"
        initial={skipEntrance ? false : { opacity: 0, y: 12 }}
        animate={isHudVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
        transition={
          isRestoring
            ? { duration: 0 }
            : { duration: 0.7, delay: 0.2, ease: DOLLY_EASE }
        }
        className="pointer-events-none fixed bottom-8 right-6 z-30 flex items-center gap-3 text-[11px] uppercase tracking-[0.2em] text-zinc-400 md:bottom-10 md:right-10"
      >
        <span className="hidden sm:inline text-zinc-500">Scroll</span>
        <span
          aria-hidden="true"
          className="hidden h-px w-6 bg-white/20 sm:inline-block"
        />
        <span className="font-mono tabular-nums text-zinc-200">
          {String(safeActiveIndex + 1).padStart(2, "0")} /{" "}
          {String(filteredPosts.length).padStart(2, "0")}
        </span>
      </motion.div>

      {/* Center Column: Miniature stack pull-back -> Dolly-zoom settle */}
      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-col items-center px-6 py-[28vh]">
        <motion.div
          initial={
            skipEntrance
              ? false
              : { y: "50vh", opacity: 0.4 }
          }
          animate={
            phase === "flash"
              ? { y: "50vh", opacity: 0 }
              : { y: 0, opacity: 1 }
          }
          transition={
            isRestoring || prefersReducedMotion
              ? { duration: 0 }
              : { duration: DOLLY_DURATION_S, ease: [0.65, 0, 0.35, 1] }
          }
          className="w-full"
        >
          {loopedPosts.map((post, idx) => {
            const position: -1 | 0 | 1 =
              idx < activeLoopIndex ? -1 : idx > activeLoopIndex ? 1 : 0;
            return (
              <PosterCard
                key={`${post.slug}-${idx}`}
                post={post}
                index={idx}
                position={position}
                isActive={position === 0}
                isScrolling={isScrolling}
                isEntering={phase === "entering"}
                skipMountAnimation={skipEntrance}
                disableTransition={isRestoring}
                onRegisterRef={handleRegisterRef}
                onSelect={handleCardSelect}
              />
            );
          })}
        </motion.div>
      </main>
    </div>
  );
}
