import { z } from "zod";

export const PostCategorySchema = z.enum([
  "Design",
  "Motion",
  "Engineering",
  "Essays",
]);

export type PostCategory = z.infer<typeof PostCategorySchema>;

export const PostSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  displayTitle: z.string().min(1),
  category: PostCategorySchema,
  year: z.string(),
  readTime: z.string(),
  excerpt: z.string().min(1),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/),
  issueNumber: z.string(),
  content: z.array(
    z.object({
      heading: z.string().optional(),
      paragraphs: z.array(z.string()),
    })
  ),
});

export type Post = z.infer<typeof PostSchema>;

const rawPosts: Post[] = [
  {
    slug: "time-travel-in-git",
    title: "Time Travel in Git",
    displayTitle: "TIME TRAVEL IN GIT",
    category: "Engineering",
    year: "2026",
    readTime: "6 min read",
    excerpt:
      "How a single flag lets you backdate commits to yesterday—and what GitHub actually reads when it paints your contribution graph.",
    accentColor: "#3b6e8c",
    secondaryColor: "#0f202b",
    issueNumber: "01",
    content: [
      {
        paragraphs: [
          "Git is famously immutable, yet its clock is completely voluntary. If you forget to commit your work yesterday—or simply want to understand how Git records history—one line lets you place a commit on any day you choose: git commit --date=\"2025-07-21\" -m \"adding blog page\".",
          "It feels like time travel, because the moment you push it to GitHub, that date lights up in your commit log and contribution graph as if you shipped it back on July 21, 2025. The trick works because Git does not ask a central server what time it is; it simply trusts the timestamp written into the commit object on your own machine.",
        ],
      },
      {
        heading: "How the Command Works",
        paragraphs: [
          "Every piece of git commit --date=\"2025-07-21\" -m \"adding blog page\" has a direct job. The git commit subcommand packages your staged changes into a permanent snapshot. The -m flag attaches the commit message inline so Git does not open your editor. And --date=\"2025-07-21\" overrides the Author Date stored inside that commit header.",
          "Git accepts more than just bare YYYY-MM-DD strings. You can pass full ISO timestamps with a timezone offset like \"2025-07-21T18:30:00+05:30\", or natural relative formats such as \"yesterday\" or \"3 days ago\". When you omit the time and timezone, Git fills them in from your current local clock and offset.",
        ],
      },
      {
        heading: "The Two Clocks Inside Every Commit",
        paragraphs: [
          "Most developers assume a commit has a single timestamp. In reality, Git stores two completely separate dates on every commit object: the Author Date (when the code was originally written) and the Committer Date (when the commit was actually applied to the branch).",
          "Passing --date=\"2025-07-21\" only rewrites the Author Date. Your Committer Date remains right now. Because GitHub's contribution graph and default log view primarily read the Author Date, that single flag is enough to shift the commit to July 21, 2025 on your profile—even though inspecting git log --format=fuller will still show the true time it was committed.",
          "If you ever want both timestamps to match—for instance, when migrating an old local archive cleanly—you can pass the environment variable alongside the command: GIT_COMMITTER_DATE=\"2025-07-21T12:00:00\" git commit --date=\"2025-07-21T12:00:00\" -m \"adding blog page\".",
        ],
      },
      {
        heading: "Editing a Commit You Already Made",
        paragraphs: [
          "If the commit is already sitting at the top of your branch and you haven't pushed it to a shared repo, you don't need to redo the work. Running git commit --amend --no-edit --date=\"2025-07-21\" rewrites only the Author Date of the latest commit while keeping its files and message intact.",
          "Once pushed, the timeline updates on GitHub as long as the commit lives on your default branch (or a merged branch) and the email attached to the commit matches an email verified on your GitHub account.",
        ],
      },
      {
        heading: "When You Should—and Shouldn't—Touch the Clock",
        paragraphs: [
          "Backdating commits is genuinely useful when importing legacy project notes, preserving the real completion date of offline work, or learning how Git's internals separate authorship from recording.",
          "On production teams, though, leave the clock alone. Honest timestamps make incident response, bisecting regressions, and release audits trustworthy. Treat Git's timeline flag like a lens for understanding how commits work—not a shortcut for rewriting team history.",
        ],
      },
    ],
  },
  {
    slug: "never-say-never",
    title: "Never Say Never",
    displayTitle: "NEVER SAY NEVER",
    category: "Essays",
    year: "2026",
    readTime: "6 min read",
    excerpt:
      "Why tactile web experiences still matter in an era of templated feeds and sterile SaaS grids.",
    accentColor: "#6e5a8c",
    secondaryColor: "#1b1426",
    issueNumber: "02",
    content: [
      {
        paragraphs: [
          "Most web interfaces treat scrolling as a mechanical scrollbar event—a discrete jump from one static rectangle to the next.",
          "When we designed this index, we wanted the opposite: a continuous, weightless field where typography, color, and focus respond to momentum.",
        ],
      },
    ],
  },
  {
    slug: "undisputed",
    title: "Undisputed",
    displayTitle: "WE GO AGAIN",
    category: "Motion",
    year: "2026",
    readTime: "6 min read",
    excerpt:
      "An independent design & engineering journal exploring momentum, tactile interfaces, and quiet web architecture.",
    accentColor: "#c85a32",
    secondaryColor: "#2a1810",
    issueNumber: "03",
    content: [
      {
        paragraphs: [
          "By pairing Lenis for inertia-driven scrolling with a fixed three-column HUD, the viewport becomes a quiet stage. The center column holds the visual artifact; the left column anchors the editorial voice; the right column acts as a living table of contents.",
        ],
      },
      {
        heading: "Why Drop the HUD on Article Routes",
        paragraphs: [
          "Choreography belongs on the index. Once a reader commits to a long-form essay, persistent sidebars and scroll-jacking become friction. Article routes strip away the fixed HUD in favor of clean server-rendered typography, generous line-height, and standard keyboard navigation.",
        ],
      },
    ],
  },
  {
    slug: "watch-the-throne",
    title: "Watch The Throne",
    displayTitle: "WATCH THE THRONE",
    category: "Engineering",
    year: "2025",
    readTime: "7 min read",
    excerpt:
      "Sampling dominant muted swatches from poster art to cross-fade full-bleed radial washes at 60fps.",
    accentColor: "#4f7a5a",
    secondaryColor: "#112115",
    issueNumber: "04",
    content: [
      {
        paragraphs: [
          "Pure black (#000000) often feels sterile on calibrated displays. Introducing a desaturated, heavily blurred radial wash sampled from the active poster softens the canvas and ties the HUD to the artwork.",
        ],
      },
    ],
  },
  {
    slug: "wild-champions-of-change",
    title: "Wild x Champions Of Change",
    displayTitle: "WILD × CHAMPIONS",
    category: "Motion",
    year: "2025",
    readTime: "4 min read",
    excerpt:
      "Knowing when CSS gradients are enough—and when to reach for a lightweight Three.js fragment shader.",
    accentColor: "#9e6b43",
    secondaryColor: "#24170d",
    issueNumber: "05",
    content: [
      {
        paragraphs: [
          "WebGL is a sharp tool. On an archive index, a subtle film-grain or fluid distortion shader can elevate a hero poster, but running full-screen fragment shaders on every route drains battery and hurts accessibility.",
        ],
      },
    ],
  },
  {
    slug: "midnight-grid",
    title: "Midnight Grid",
    displayTitle: "MIDNIGHT GRID",
    category: "Design",
    year: "2025",
    readTime: "5 min read",
    excerpt:
      "Structuring dark-mode editorial layouts around hairline rhythm and negative space.",
    accentColor: "#4a6fa5",
    secondaryColor: "#0e1726",
    issueNumber: "06",
    content: [
      {
        paragraphs: [
          "In dark-mode interfaces, contrast is currency. Instead of heavy borders, we rely on subtle opacity steps and generous margins to separate the HUD from the center stage.",
        ],
      },
    ],
  },
  {
    slug: "zero-latency",
    title: "Zero Latency",
    displayTitle: "ZERO LATENCY",
    category: "Engineering",
    year: "2025",
    readTime: "6 min read",
    excerpt:
      "Keeping Next.js App Router bundles lean while delivering 60fps scroll choreography.",
    accentColor: "#2e8b78",
    secondaryColor: "#0b241f",
    issueNumber: "07",
    content: [
      {
        paragraphs: [
          "Server Components handle routing, metadata, and long-form content, leaving the client bundle focused strictly on Lenis momentum and GPU-composited transforms.",
        ],
      },
    ],
  },
  {
    slug: "paper-and-grain",
    title: "Paper & Grain",
    displayTitle: "PAPER & GRAIN",
    category: "Essays",
    year: "2025",
    readTime: "7 min read",
    excerpt:
      "Translating print zine pacing and tactile imperfections to the modern browser.",
    accentColor: "#a65d7a",
    secondaryColor: "#26121b",
    issueNumber: "08",
    content: [
      {
        paragraphs: [
          "Print magazines have an innate sense of pacing—covers, spreads, and quiet colophons. Bringing that cadence to the web means giving each post room to breathe.",
        ],
      },
    ],
  },
  {
    slug: "velocity-curve",
    title: "Velocity Curve",
    displayTitle: "VELOCITY CURVE",
    category: "Motion",
    year: "2024",
    readTime: "5 min read",
    excerpt:
      "Why expo-out easing and scroll-velocity scaling make digital stacks feel physical.",
    accentColor: "#b5843d",
    secondaryColor: "#261b0b",
    issueNumber: "09",
    content: [
      {
        paragraphs: [
          "When a user flicks a trackpad, cards should subtly compress to signal motion, then bloom into focus the moment momentum settles.",
        ],
      },
    ],
  },
  {
    slug: "quiet-signal",
    title: "Quiet Signal",
    displayTitle: "QUIET SIGNAL",
    category: "Design",
    year: "2024",
    readTime: "6 min read",
    excerpt:
      "Designing calm, high-contrast reading environments that respect attention.",
    accentColor: "#5c6b9c",
    secondaryColor: "#131726",
    issueNumber: "10",
    content: [
      {
        paragraphs: [
          "The best editorial tools disappear when you start reading. Once you click into an essay, the HUD steps aside so the words can take over.",
        ],
      },
    ],
  },
];

export const POSTS: Post[] = z.array(PostSchema).parse(rawPosts);

export const CATEGORIES: Array<"All" | PostCategory> = [
  "All",
  "Design",
  "Motion",
  "Engineering",
  "Essays",
];

export function getPostBySlug(slug: string): Post | undefined {
  return POSTS.find((post) => post.slug === slug);
}
