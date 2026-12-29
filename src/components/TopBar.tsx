"use client";

import Link from "next/link";
import { CATEGORIES, type PostCategory } from "@/data/posts";

interface TopBarProps {
  activeCategory?: "All" | PostCategory;
  onSelectCategory?: (category: "All" | PostCategory) => void;
  showFilter?: boolean;
}

export function TopBar({
  activeCategory = "All",
  onSelectCategory,
  showFilter = true,
}: TopBarProps) {
  const handleCycleFilter = () => {
    if (!onSelectCategory) return;
    const currentIndex = CATEGORIES.indexOf(activeCategory);
    const nextIndex = (currentIndex + 1) % CATEGORIES.length;
    onSelectCategory(CATEGORIES[nextIndex]);
  };

  return (
    <header className="fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-5 text-xs uppercase tracking-[0.18em] text-zinc-300 md:px-10">
      <nav aria-label="Primary" className="flex items-center gap-6">
        <Link
          href="/"
          scroll={false}
          className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
        >
          Home
        </Link>
        <Link
          href="/#work"
          scroll={false}
          className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
        >
          Work
        </Link>
        <a
          href="mailto:studio@wegoagain.example"
          className="transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
        >
          Contact
        </a>
      </nav>

      {showFilter && (
        <button
          type="button"
          onClick={handleCycleFilter}
          className="group flex items-center gap-2 text-right uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          title="Click to cycle category filter"
        >
          <span className="text-zinc-500">Filter:</span>
          <span className="text-zinc-100">{activeCategory}</span>
        </button>
      )}
    </header>
  );
}
