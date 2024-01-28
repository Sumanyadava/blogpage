import { Suspense, type CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, getPostBySlug } from "@/data/posts";
import { TopBar } from "@/components/TopBar";
import { SplitText } from "@/components/SplitText";
import {
  CoverParallax,
  RailReadingMeter,
  ReadingProgressBar,
} from "@/components/ArticleMotion";

function slugifyHeading(heading: string): string {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: "Post Not Found" };
  }
  return {
    title: post.title,
    description: post.excerpt,
  };
}

export default function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="relative min-h-screen bg-zinc-950 text-zinc-100">
      <TopBar showFilter={false} />
      <Suspense
        fallback={
          <main className="mx-auto min-h-screen max-w-6xl px-6 pb-24 pt-32 md:px-10 md:pt-40" />
        }
      >
        <PostContent params={params} />
      </Suspense>
    </div>
  );
}

async function PostContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const currentIndex = POSTS.findIndex((p) => p.slug === slug);

  if (currentIndex === -1) {
    notFound();
  }

  const post = POSTS[currentIndex];
  const prevPost = POSTS[(currentIndex - 1 + POSTS.length) % POSTS.length];
  const nextPost = POSTS[(currentIndex + 1) % POSTS.length];

  const sectionAnchors = post.content
    .filter((section): section is { heading: string; paragraphs: string[] } =>
      Boolean(section.heading),
    )
    .map((section) => ({
      heading: section.heading,
      id: slugifyHeading(section.heading),
    }));

  return (
    <div
      className="relative isolate min-h-screen"
      style={
        {
          "--post-accent": post.accentColor,
        } as CSSProperties
      }
    >
      <ReadingProgressBar accentColor={post.accentColor} />

      {/* Muted atmospheric wash continuous with the home index */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-x-0 top-0 h-[85vh]"
          style={{
            background: `
              radial-gradient(62% 58% at 76% 24%, ${post.accentColor}2e 0%, transparent 72%),
              radial-gradient(75% 65% at 18% 12%, ${post.secondaryColor}b8 0%, transparent 74%)
            `,
            filter: "saturate(0.72)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(9,9,11,0.1) 0%, rgba(9,9,11,0.88) 58%, #09090b 100%)",
          }}
        />
      </div>

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-28 md:px-10 md:pt-36 lg:pt-40">
        {/* Split editorial cover */}
        <header className="grid grid-cols-1 items-end gap-12 pb-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(280px,360px)] lg:gap-16 lg:pb-24">
          <div className="min-w-0">
            <h1 className="text-balance text-4xl font-semibold leading-[0.94] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.75rem]">
              <SplitText text={post.displayTitle} />
            </h1>

            <p
              data-tx-line
              className="mt-7 max-w-[56ch] text-lg leading-relaxed text-zinc-300 sm:text-xl sm:leading-[1.6] will-change-transform"
            >
              {post.excerpt}
            </p>

            {/* Hairline metadata ledger below the headline */}
            <dl
              data-tx-line
              className="mt-10 grid grid-cols-2 gap-x-8 gap-y-5 border-t border-white/12 pt-6 sm:grid-cols-4 will-change-transform"
            >
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  Issue
                </dt>
                <dd className="mt-1.5 font-mono text-sm tabular-nums text-zinc-100">
                  {post.issueNumber}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  Discipline
                </dt>
                <dd className="mt-1.5 text-sm text-zinc-100">{post.category}</dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  Year
                </dt>
                <dd className="mt-1.5 font-mono text-sm tabular-nums text-zinc-100">
                  {post.year}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  Length
                </dt>
                <dd className="mt-1.5 font-mono text-sm tabular-nums text-zinc-100">
                  {post.readTime}
                </dd>
              </div>
            </dl>
          </div>

          {/* Framed poster artifact specimen echoing the index card */}
          <CoverParallax className="w-full max-w-[340px] lg:ml-auto lg:max-w-none">
            <div
              data-tx-line
              className="relative aspect-[3/4] w-full overflow-hidden rounded-sm border border-white/12 bg-zinc-950 shadow-[0_32px_64px_-24px_rgba(0,0,0,0.85)] will-change-transform"
            >
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background: `
                    radial-gradient(circle at 30% 24%, ${post.accentColor}cc 0%, transparent 56%),
                    radial-gradient(circle at 76% 82%, ${post.secondaryColor}f2 0%, #09090b 86%)
                  `,
                }}
              />

              <div className="relative flex h-full flex-col justify-between p-6 text-zinc-100">
                <div className="flex items-center justify-between font-mono text-[11px] uppercase tabular-nums tracking-[0.2em] text-white/75">
                  <span>{post.issueNumber}</span>
                  <span>{post.year}</span>
                </div>

                <div className="my-auto flex flex-col items-center text-center">
                  <div
                    aria-hidden="true"
                    className="mb-5 h-24 w-24 rounded-full border border-white/25 backdrop-blur-sm"
                    style={{
                      background: `linear-gradient(135deg, ${post.accentColor}99, transparent)`,
                    }}
                  />
                  <span className="text-[11px] uppercase tracking-[0.22em] text-white/70">
                    {post.category}
                  </span>
                  <p className="mt-2 text-2xl font-semibold tracking-tight text-white">
                    {post.title}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-white/12 pt-4 text-[11px] uppercase tracking-[0.18em] text-white/65">
                  <span>We Go Again</span>
                  <span className="font-mono tabular-nums">{post.readTime}</span>
                </div>
              </div>
            </div>
          </CoverParallax>
        </header>

        {/* Subtle divider */}
        <div
          aria-hidden="true"
          className="h-px w-full"
          style={{
            background: `linear-gradient(90deg, ${post.accentColor}aa 0%, rgba(255,255,255,0.1) 45%, transparent 100%)`,
          }}
        />

        {/* Asymmetric editorial reading body with sticky right Issue Index */}
        <div className="grid grid-cols-1 gap-12 pt-14 lg:grid-cols-[190px_minmax(0,68ch)] lg:gap-14 lg:pt-20 xl:grid-cols-[190px_minmax(0,1fr)_220px]">
          {/* Quiet sticky desktop rail */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <div className="space-y-8">
              <Link
                href="/"
                scroll={false}
                className="group inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
              >
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:-translate-x-1"
                >
                  ←
                </span>
                Back to Index
              </Link>

              <RailReadingMeter accentColor={post.accentColor} />

              {sectionAnchors.length > 0 && (
                <nav aria-label="Article sections" className="hidden lg:block">
                  <p className="mb-3 text-[11px] uppercase tracking-[0.16em] text-zinc-500">
                    Sections
                  </p>
                  <ul className="space-y-2.5 border-l border-white/10 pl-4">
                    {sectionAnchors.map((section) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="block text-sm leading-snug text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
                        >
                          {section.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </div>
          </aside>

          {/* High-contrast, distraction-free essay column */}
          <article className="space-y-10 text-[1.0625rem] leading-[1.82] text-zinc-200/90 selection:bg-[var(--post-accent)] selection:text-white">
            {post.content.map((section, idx) => {
              const headingId = section.heading
                ? slugifyHeading(section.heading)
                : undefined;

              return (
                <section key={idx} className="space-y-6">
                  {section.heading && (
                    <h2
                      id={headingId}
                      className="scroll-mt-28 pt-6 text-balance text-2xl font-semibold tracking-[-0.02em] text-white sm:text-[1.75rem]"
                    >
                      {section.heading}
                    </h2>
                  )}
                  {section.blocks ? (
                    <div className="space-y-6">
                      {section.blocks.map((block, bIdx) => {
                        if (block.type === "paragraph") {
                          if (block.emphasis === "lead") {
                            return (
                              <p
                                key={bIdx}
                                className="text-xl leading-[1.68] text-zinc-100 sm:text-[1.32rem]"
                              >
                                {block.text}
                              </p>
                            );
                          }
                          if (block.emphasis === "takeaway") {
                            return (
                              <div
                                key={bIdx}
                                className="mt-8 border-t border-white/12 pt-7"
                              >
                                <p className="text-lg leading-[1.72] text-zinc-100">
                                  {block.text}
                                </p>
                              </div>
                            );
                          }
                          return (
                            <p key={bIdx} className="text-zinc-300">
                              {block.text}
                            </p>
                          );
                        }

                        if (block.type === "subheading") {
                          return (
                            <h3
                              key={bIdx}
                              className="pt-4 text-lg font-semibold tracking-[-0.015em] text-zinc-100 sm:text-xl"
                            >
                              {block.text}
                            </h3>
                          );
                        }

                        if (block.type === "code") {
                          return (
                            <div
                              key={bIdx}
                              className="overflow-hidden rounded-sm border border-white/10 bg-zinc-900/90"
                            >
                              {block.language && (
                                <div className="border-b border-white/10 px-4 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                                  {block.language}
                                </div>
                              )}
                              <pre className="overflow-x-auto px-4 py-4 font-mono text-sm leading-relaxed text-zinc-100">
                                <code>{block.code}</code>
                              </pre>
                            </div>
                          );
                        }

                        if (block.type === "list") {
                          return (
                            <ul key={bIdx} className="space-y-3 pl-1">
                              {block.items.map((item, iIdx) => (
                                <li
                                  key={iIdx}
                                  className="flex items-start gap-3.5 text-zinc-300"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full"
                                    style={{ backgroundColor: post.accentColor }}
                                  />
                                  <span>{item}</span>
                                </li>
                              ))}
                            </ul>
                          );
                        }

                        if (block.type === "table") {
                          return (
                            <div
                              key={bIdx}
                              className="overflow-x-auto border-y border-white/10"
                            >
                              <table className="w-full border-collapse text-left text-sm">
                                <thead>
                                  <tr className="border-b border-white/10">
                                    {block.headers.map((header, hIdx) => (
                                      <th
                                        key={hIdx}
                                        className="py-3 pr-6 text-xs font-medium uppercase tracking-[0.14em] text-zinc-400"
                                      >
                                        {header}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.06]">
                                  {block.rows.map((row, rIdx) => (
                                    <tr key={rIdx}>
                                      {row.map((cell, cIdx) => (
                                        <td
                                          key={cIdx}
                                          className={
                                            cIdx === 0
                                              ? "py-3.5 pr-6 font-medium text-zinc-100"
                                              : "py-3.5 pr-6 text-zinc-300"
                                          }
                                        >
                                          {cell}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          );
                        }

                        return null;
                      })}
                    </div>
                  ) : (
                    section.paragraphs.map((paragraph, pIdx) => {
                      const isOpeningLead = idx === 0 && pIdx === 0;
                      return (
                        <p
                          key={pIdx}
                          className={
                            isOpeningLead
                              ? "text-xl leading-[1.68] text-zinc-100 sm:text-[1.32rem]"
                              : "text-zinc-300"
                          }
                        >
                          {paragraph}
                        </p>
                      );
                    })
                  )}
                </section>
              );
            })}

            {/* Quiet end-of-essay colophon mark */}
            <div className="flex items-center gap-4 pt-6">
              <span
                aria-hidden="true"
                className="h-px w-10"
                style={{ backgroundColor: post.accentColor }}
              />
              <span className="text-xs uppercase tracking-[0.18em] text-zinc-400">
                End of Issue {post.issueNumber}
              </span>
            </div>
          </article>

          {/* Sticky Right Issue Index — echoes the home showcase list */}
          <aside
            aria-label="All issues"
            className="border-t border-white/10 pt-10 lg:col-span-2 lg:border-t lg:pt-12 xl:sticky xl:top-28 xl:col-span-1 xl:self-start xl:border-t-0 xl:pt-0 xl:text-right"
          >
            <p className="mb-4 text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              All Issues
            </p>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:flex xl:flex-col xl:items-end">
              {POSTS.map((item) => {
                const isCurrent = item.slug === post.slug;
                return (
                  <li key={item.slug}>
                    <Link
                      href={`/posts/${item.slug}`}
                      aria-current={isCurrent ? "page" : undefined}
                      className={`group inline-flex items-center gap-3 text-xs uppercase tracking-[0.14em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60 xl:flex-row-reverse ${
                        isCurrent
                          ? "font-semibold text-white"
                          : "text-zinc-500 hover:text-zinc-200"
                      }`}
                    >
                      <span
                        className="font-mono text-[10px] tabular-nums transition-colors"
                        style={isCurrent ? { color: post.accentColor } : undefined}
                      >
                        {item.issueNumber}
                      </span>
                      <span className="transition-transform duration-200 group-hover:translate-x-0.5 xl:group-hover:-translate-x-0.5">
                        {item.title}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </aside>
        </div>

        {/* Expressive Previous / Next Issue split footer */}
        <footer className="mt-24 border-t border-white/12 pt-12 lg:mt-32">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Link
              href={`/posts/${prevPost.slug}`}
              className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-sm border border-white/10 bg-zinc-900/50 p-7 transition-colors duration-300 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:p-8"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(85% 90% at 15% 85%, ${prevPost.accentColor}44 0%, ${prevPost.secondaryColor}80 55%, transparent 100%)`,
                }}
              />

              <div className="relative flex items-center justify-between text-xs uppercase tracking-[0.16em] text-zinc-400">
                <span className="inline-flex items-center gap-2 transition-transform duration-300 group-hover:-translate-x-1">
                  ← Previous Issue
                </span>
                <span className="font-mono tabular-nums">
                  {prevPost.issueNumber}
                </span>
              </div>

              <div className="relative mt-10">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                  {prevPost.category}
                </p>
                <p className="mt-2 text-balance text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                  {prevPost.displayTitle}
                </p>
              </div>
            </Link>

            <Link
              href={`/posts/${nextPost.slug}`}
              className="group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-sm border border-white/10 bg-zinc-900/50 p-7 text-left transition-colors duration-300 hover:border-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 sm:p-8 md:text-right"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                style={{
                  background: `radial-gradient(85% 90% at 85% 85%, ${nextPost.accentColor}44 0%, ${nextPost.secondaryColor}80 55%, transparent 100%)`,
                }}
              />

              <div className="relative flex items-center justify-between text-xs uppercase tracking-[0.16em] text-zinc-400 md:flex-row-reverse">
                <span className="inline-flex items-center gap-2 transition-transform duration-300 group-hover:translate-x-1">
                  Next Issue →
                </span>
                <span className="font-mono tabular-nums">
                  {nextPost.issueNumber}
                </span>
              </div>

              <div className="relative mt-10">
                <p className="text-xs uppercase tracking-[0.16em] text-zinc-400">
                  {nextPost.category}
                </p>
                <p className="mt-2 text-balance text-2xl font-semibold tracking-[-0.02em] text-white sm:text-3xl">
                  {nextPost.displayTitle}
                </p>
              </div>
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
