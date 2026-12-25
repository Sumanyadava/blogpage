import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { POSTS, getPostBySlug } from "@/data/posts";
import { TopBar } from "@/components/TopBar";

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

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <TopBar showFilter={false} />

      <main className="mx-auto max-w-2xl px-6 pb-24 pt-28 md:pt-36">
        <div className="mb-8 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.18em] text-zinc-400">
          <span>Issue {post.issueNumber}</span>
          <span aria-hidden="true">·</span>
          <span>{post.category}</span>
          <span aria-hidden="true">·</span>
          <span>{post.readTime}</span>
        </div>

        <h1 className="text-4xl font-bold uppercase leading-[0.95] tracking-tight text-white sm:text-5xl">
          {post.displayTitle}
        </h1>

        <p className="mt-5 text-lg leading-relaxed text-zinc-300">
          {post.excerpt}
        </p>

        <div
          aria-hidden="true"
          className="my-10 h-px w-full"
          style={{
            background: `linear-gradient(90deg, ${post.accentColor}, transparent)`,
          }}
        />

        <article className="space-y-8 text-base leading-8 text-zinc-300">
          {post.content.map((section, idx) => (
            <section key={idx} className="space-y-4">
              {section.heading && (
                <h2 className="pt-4 text-xl font-semibold tracking-tight text-white">
                  {section.heading}
                </h2>
              )}
              {section.paragraphs.map((paragraph, pIdx) => (
                <p key={pIdx}>{paragraph}</p>
              ))}
            </section>
          ))}
        </article>

        <footer className="mt-16 border-t border-white/10 pt-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.18em] text-zinc-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white/60"
          >
            ← Back to Index
          </Link>
        </footer>
      </main>
    </div>
  );
}
