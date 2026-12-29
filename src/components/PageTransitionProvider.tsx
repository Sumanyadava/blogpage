"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { POSTS, getPostBySlug } from "@/data/posts";

type Direction = "forward" | "back";

interface RouteTheme {
  curtain: string;
  accent: string;
  ink: string;
  index: string;
  label: string;
}

interface TransitionContextValue {
  navigate: (href: string) => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function normalizePath(href: string): string {
  const [pathPart] = href.split(/[?#]/);
  if (!pathPart || pathPart === "/") return "/";
  return pathPart.replace(/\/+$/, "") || "/";
}

function getRouteTheme(href: string): RouteTheme {
  const path = normalizePath(href);

  if (path === "/test") {
    return {
      curtain: "#e7e0d2",
      accent: "#c5a97d",
      ink: "#18181b",
      index: "01 / 02",
      label: "Page One",
    };
  }

  if (path === "/test/newtest") {
    return {
      curtain: "#0e1e24",
      accent: "#4d8a96",
      ink: "#e8f1f2",
      index: "02 / 02",
      label: "Page Two",
    };
  }

  if (path.startsWith("/posts/")) {
    const slug = path.slice("/posts/".length).split("/")[0];
    const post = getPostBySlug(slug);
    if (post) {
      return {
        curtain: post.secondaryColor,
        accent: post.accentColor,
        ink: "#f4f4f5",
        index: `Issue ${post.issueNumber}`,
        label: post.title,
      };
    }
  }

  return {
    curtain: "#0c0c0f",
    accent: "#d4d4d8",
    ink: "#f4f4f5",
    index: "Index",
    label: "We Go Again",
  };
}

function getRouteRank(path: string): number {
  const normalized = normalizePath(path);
  if (normalized === "/") return 0;
  if (normalized === "/test") return 100;
  if (normalized === "/test/newtest") return 101;
  if (normalized.startsWith("/posts/")) {
    const slug = normalized.slice("/posts/".length).split("/")[0];
    const idx = POSTS.findIndex((p) => p.slug === slug);
    return idx >= 0 ? 10 + idx : 10;
  }
  return 1;
}

export function usePageTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error(
      "usePageTransition must be used inside PageTransitionProvider",
    );
  }
  return ctx;
}

export function PageTransitionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const stageRef = useRef<HTMLDivElement>(null);
  const accentCurtainRef = useRef<HTMLDivElement>(null);
  const mainCurtainRef = useRef<HTMLDivElement>(null);
  const labelWrapRef = useRef<HTMLDivElement>(null);
  const labelIndexRef = useRef<HTMLSpanElement>(null);
  const labelTextRef = useRef<HTMLSpanElement>(null);
  const labelRuleRef = useRef<HTMLDivElement>(null);

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const prevPathnameRef = useRef<string>(pathname);
  const isTransitioningRef = useRef<boolean>(false);
  const pendingNavRef = useRef<{ targetPath: string; direction: Direction } | null>(
    null,
  );
  const [isTransitioning, setIsTransitioning] = useState(false);

  const killActiveTimeline = useCallback(() => {
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
  }, []);

  const getDirection = useCallback((from: string, to: string): Direction => {
    const fromRank = getRouteRank(from);
    const toRank = getRouteRank(to);
    return toRank >= fromRank ? "forward" : "back";
  }, []);

  const applyOverlayTheme = useCallback((href: string) => {
    const theme = getRouteTheme(href);
    if (accentCurtainRef.current) {
      accentCurtainRef.current.style.backgroundColor = theme.accent;
    }
    if (mainCurtainRef.current) {
      mainCurtainRef.current.style.backgroundColor = theme.curtain;
    }
    if (labelWrapRef.current) {
      labelWrapRef.current.style.color = theme.ink;
    }
    if (labelRuleRef.current) {
      labelRuleRef.current.style.backgroundColor = theme.accent;
    }
    if (labelIndexRef.current) {
      labelIndexRef.current.textContent = theme.index;
    }
    if (labelTextRef.current) {
      labelTextRef.current.textContent = theme.label;
    }
  }, []);

  // Create a scoped GSAP context for this provider and clean up on unmount.
  useEffect(() => {
    const ctx = gsap.context(() => {}, stageRef);
    ctxRef.current = ctx;

    return () => {
      killActiveTimeline();
      ctx.revert();
      ctxRef.current = null;
    };
  }, [killActiveTimeline]);

  // Programmatic + intercepted route transition trigger.
  const navigate = useCallback(
    (href: string) => {
      const targetPath = normalizePath(href);
      const currentPath = normalizePath(pathname);

      if (targetPath === currentPath) {
        if (href.includes("#")) {
          router.push(href);
        }
        return;
      }

      if (isTransitioningRef.current) return;

      // Respect user reduced-motion preference.
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        router.push(href);
        return;
      }

      const stage = stageRef.current;
      const accentCurtain = accentCurtainRef.current;
      const mainCurtain = mainCurtainRef.current;
      const labelWrap = labelWrapRef.current;
      const labelIndex = labelIndexRef.current;
      const labelText = labelTextRef.current;
      const labelRule = labelRuleRef.current;

      if (
        !stage ||
        !accentCurtain ||
        !mainCurtain ||
        !labelWrap ||
        !labelIndex ||
        !labelText ||
        !labelRule
      ) {
        router.push(href);
        return;
      }

      const direction = getDirection(currentPath, targetPath);
      const isForward = direction === "forward";
      const exitY = isForward ? -30 : 30;
      const charExitY = isForward ? -115 : 115;
      const wipeOrigin = isForward ? "bottom center" : "top center";
      const labelInY = isForward ? 115 : -115;

      applyOverlayTheme(targetPath);

      isTransitioningRef.current = true;
      setIsTransitioning(true);
      pendingNavRef.current = { targetPath, direction };

      killActiveTimeline();

      const chars = stage.querySelectorAll<HTMLElement>("[data-tx-char]");
      const lines = stage.querySelectorAll<HTMLElement>("[data-tx-line]");

      ctxRef.current?.add(() => {
        gsap.set(stage, { willChange: "transform, opacity" });
        gsap.set([accentCurtain, mainCurtain], {
          transformOrigin: wipeOrigin,
          scaleY: 0,
        });
        gsap.set(labelWrap, { autoAlpha: 1 });
        gsap.set([labelIndex, labelText], { yPercent: labelInY });
        gsap.set(labelRule, { scaleX: 0, transformOrigin: "left center" });

        const tl = gsap.timeline({
          onComplete: () => {
            router.push(href);
          },
        });

        if (chars.length > 0) {
          tl.to(
            chars,
            {
              yPercent: charExitY,
              opacity: 0,
              rotate: isForward ? -3 : 3,
              duration: 0.34,
              stagger: { amount: 0.12, from: isForward ? "start" : "end" },
              ease: "power3.in",
            },
            0,
          );
        }

        if (lines.length > 0) {
          tl.to(
            lines,
            {
              y: isForward ? -18 : 18,
              opacity: 0,
              filter: "blur(5px)",
              duration: 0.3,
              stagger: 0.03,
              ease: "power2.in",
            },
            0,
          );
        }

        tl.to(
          stage,
          {
            scale: 0.95,
            y: exitY,
            opacity: 0,
            duration: 0.42,
            ease: "power3.inOut",
          },
          0.04,
        )
          .to(
            accentCurtain,
            {
              scaleY: 1,
              duration: 0.42,
              ease: "power4.inOut",
            },
            0.06,
          )
          .to(
            mainCurtain,
            {
              scaleY: 1,
              duration: 0.44,
              ease: "power4.inOut",
            },
            0.12,
          )
          .to(
            labelIndex,
            {
              yPercent: 0,
              duration: 0.34,
              ease: "expo.out",
            },
            0.28,
          )
          .to(
            labelText,
            {
              yPercent: 0,
              duration: 0.38,
              ease: "expo.out",
            },
            0.32,
          )
          .to(
            labelRule,
            {
              scaleX: 1,
              duration: 0.32,
              ease: "power3.out",
            },
            0.34,
          );

        timelineRef.current = tl;
      });
    },
    [applyOverlayTheme, getDirection, killActiveTimeline, pathname, router],
  );

  // Intercept internal same-origin <a> clicks so every <Link> gets the transition automatically.
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;

      if (
        anchor.target &&
        anchor.target !== "_self"
      ) {
        return;
      }
      if (anchor.hasAttribute("download")) return;
      if (anchor.dataset.noTransition !== undefined) return;

      const rawHref = anchor.getAttribute("href");
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const targetPath = normalizePath(url.pathname);
      const currentPath = normalizePath(window.location.pathname);

      // Same-route hash/query links behave natively.
      if (targetPath === currentPath) return;

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [navigate]);

  // Runs only when pathname changes AFTER initial mount (never on first load).
  // Handles both intercepted/button navigations and browser back/forward (popstate).
  useIsomorphicLayoutEffect(() => {
    const previousPath = normalizePath(prevPathnameRef.current);
    const currentPath = normalizePath(pathname);
    if (previousPath === currentPath) return;

    prevPathnameRef.current = pathname;

    const stage = stageRef.current;
    const accentCurtain = accentCurtainRef.current;
    const mainCurtain = mainCurtainRef.current;
    const labelWrap = labelWrapRef.current;
    const labelIndex = labelIndexRef.current;
    const labelText = labelTextRef.current;
    const labelRule = labelRuleRef.current;

    if (
      !stage ||
      !accentCurtain ||
      !mainCurtain ||
      !labelWrap ||
      !labelIndex ||
      !labelText ||
      !labelRule ||
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    ) {
      isTransitioningRef.current = false;
      setIsTransitioning(false);
      pendingNavRef.current = null;
      return;
    }

    const pending = pendingNavRef.current;
    const isProgrammatic = pending?.targetPath === currentPath;
    const direction = isProgrammatic
      ? pending.direction
      : getDirection(previousPath, currentPath);
    const isForward = direction === "forward";

    pendingNavRef.current = null;

    const enterY = isForward ? 28 : -28;
    const charEnterY = isForward ? 115 : -115;
    const revealOrigin = isForward ? "top center" : "bottom center";
    const labelOutY = isForward ? -115 : 115;

    applyOverlayTheme(currentPath);

    // Ensure new article pages start at the top before the curtain lifts.
    if (currentPath.startsWith("/posts/") || currentPath.startsWith("/test")) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }

    isTransitioningRef.current = true;
    setIsTransitioning(true);
    killActiveTimeline();

    const chars = stage.querySelectorAll<HTMLElement>("[data-tx-char]");
    const lines = stage.querySelectorAll<HTMLElement>("[data-tx-line]");

    ctxRef.current?.add(() => {
      gsap.set(stage, {
        opacity: 0,
        scale: 0.96,
        y: enterY,
        willChange: "transform, opacity",
      });

      if (chars.length > 0) {
        gsap.set(chars, {
          yPercent: charEnterY,
          opacity: 0,
          rotate: isForward ? 3 : -3,
        });
      }

      if (lines.length > 0) {
        gsap.set(lines, {
          y: isForward ? 20 : -20,
          opacity: 0,
          filter: "blur(6px)",
        });
      }

      gsap.set([accentCurtain, mainCurtain], {
        transformOrigin: revealOrigin,
        scaleY: 1,
      });
      gsap.set(labelWrap, { autoAlpha: 1 });
      gsap.set([labelIndex, labelText], { yPercent: 0 });
      gsap.set(labelRule, { scaleX: 1, transformOrigin: "right center" });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(stage, { clearProps: "transform,opacity,willChange" });
          if (chars.length > 0) {
            gsap.set(chars, { clearProps: "transform,opacity" });
          }
          if (lines.length > 0) {
            gsap.set(lines, { clearProps: "transform,opacity,filter" });
          }
          gsap.set([accentCurtain, mainCurtain], { scaleY: 0 });
          gsap.set(labelWrap, { autoAlpha: 0 });
          isTransitioningRef.current = false;
          setIsTransitioning(false);
          timelineRef.current = null;
        },
      });

      const leadDelay = isProgrammatic ? 0.08 : 0.14;

      tl.to(
        labelRule,
        {
          scaleX: 0,
          duration: 0.24,
          ease: "power3.in",
        },
        leadDelay,
      )
        .to(
          [labelIndex, labelText],
          {
            yPercent: labelOutY,
            duration: 0.3,
            stagger: 0.04,
            ease: "power3.in",
          },
          leadDelay + 0.02,
        )
        .to(
          mainCurtain,
          {
            scaleY: 0,
            duration: 0.5,
            ease: "power4.inOut",
          },
          leadDelay + 0.12,
        )
        .to(
          accentCurtain,
          {
            scaleY: 0,
            duration: 0.5,
            ease: "power4.inOut",
          },
          leadDelay + 0.19,
        )
        .to(
          stage,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.52,
            ease: "power3.out",
          },
          leadDelay + 0.22,
        );

      if (chars.length > 0) {
        tl.to(
          chars,
          {
            yPercent: 0,
            opacity: 1,
            rotate: 0,
            duration: 0.56,
            stagger: { amount: 0.18, from: isForward ? "start" : "end" },
            ease: "expo.out",
          },
          leadDelay + 0.3,
        );
      }

      if (lines.length > 0) {
        tl.to(
          lines,
          {
            y: 0,
            opacity: 1,
            filter: "blur(0px)",
            duration: 0.48,
            stagger: 0.055,
            ease: "power3.out",
          },
          leadDelay + 0.36,
        );
      }

      timelineRef.current = tl;
    });
  }, [applyOverlayTheme, getDirection, killActiveTimeline, pathname]);

  return (
    <TransitionContext.Provider value={{ navigate, isTransitioning }}>
      <div className="relative min-h-screen overflow-x-clip">
        <div ref={stageRef} className="min-h-screen">
          {children}
        </div>

        {/* Trailing accent blade for depth */}
        <div
          ref={accentCurtainRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-80 scale-y-0 will-change-transform"
        />

        {/* Primary directional curtain */}
        <div
          ref={mainCurtainRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-90 scale-y-0 will-change-transform"
        />

        {/* Centered editorial title revealed during the curtain pass */}
        <div
          ref={labelWrapRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-100 flex flex-col items-center justify-center px-6 text-center opacity-0"
        >
          <div className="overflow-hidden">
            <span
              ref={labelIndexRef}
              className="block font-mono text-xs uppercase tracking-[0.32em] opacity-75 will-change-transform"
            >
              Index
            </span>
          </div>

          <div
            ref={labelRuleRef}
            className="my-3.5 h-px w-16 will-change-transform"
          />

          <div className="overflow-hidden py-1">
            <span
              ref={labelTextRef}
              className="block text-4xl font-semibold tracking-tight sm:text-5xl will-change-transform"
            >
              We Go Again
            </span>
          </div>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
