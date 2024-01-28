import { z } from "zod";

export const PostCategorySchema = z.enum([
  "Design",
  "Motion",
  "Engineering",
  "Essays",
]);

export type PostCategory = z.infer<typeof PostCategorySchema>;

export const ContentBlockSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("paragraph"),
    text: z.string(),
    emphasis: z.enum(["normal", "lead", "takeaway"]).optional(),
  }),
  z.object({
    type: z.literal("subheading"),
    text: z.string(),
  }),
  z.object({
    type: z.literal("code"),
    language: z.string().optional(),
    code: z.string(),
  }),
  z.object({
    type: z.literal("list"),
    items: z.array(z.string()),
  }),
  z.object({
    type: z.literal("table"),
    headers: z.array(z.string()),
    rows: z.array(z.array(z.string())),
  }),
]);

export type ContentBlock = z.infer<typeof ContentBlockSchema>;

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
      paragraphs: z.array(z.string()).default([]),
      blocks: z.array(ContentBlockSchema).optional(),
    })
  ),
});

export type Post = z.infer<typeof PostSchema>;

const rawPosts: Post[] = [
  {
    slug: "time-travel-in-git",
    title: "Timetraveling in Git",
    displayTitle: "TIME TRAVELING WITH GIT",
    category: "Engineering",
    year: "2026",
    readTime: "5 min read",
    excerpt:
      "We've all forgotten to commit yesterday's work. Here's how one Git flag changes the date—and whether GitHub actually buys it.",
    accentColor: "#3b6e8c",
    secondaryColor: "#0f202b",
    issueNumber: "01",
    content: [
      {
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            emphasis: "lead",
            text: "We've all done it: you finish something decent, close your laptop, and only realize the next day (or a few days later) that you never actually committed it.",
          },
          {
            type: "paragraph",
            text: "Turns out Git doesn't really care what day it is today. You can just tell it a date:",
          },
          {
            type: "code",
            language: "bash",
            code: `git commit --date="2025-07-21" -m "adding blog page"`,
          },
          {
            type: "paragraph",
            text: "That's literally it. One line, and Git stamps July 21, 2025 onto that commit.",
          },
          {
            type: "paragraph",
            text: "Here's what's actually going on under the hood—and whether GitHub buys it.",
          },
        ],
      },
      {
        heading: "1. What's happening in that command?",
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            text: "Usually, Git just looks at the clock and slaps the current time onto your commit. The --date flag lets you swap out the Author Date for whatever you want.",
          },
          {
            type: "list",
            items: [
              "git commit saves whatever you've staged.",
              "--date picks the date you want on the label.",
              "-m lets you write your message right there without getting thrown into a text editor.",
            ],
          },
          {
            type: "paragraph",
            text: "You aren't messing with your system clock or tricking anything fancy. Git just takes your word for it.",
          },
          {
            type: "subheading",
            text: "Want to be more specific?",
          },
          {
            type: "paragraph",
            text: "You can add an exact time and timezone if you want:",
          },
          {
            type: "code",
            language: "bash",
            code: `git commit --date="2025-07-21T18:30:00+05:30" -m "adding blog page"`,
          },
          {
            type: "paragraph",
            text: "Or just talk to it like a normal person:",
          },
          {
            type: "code",
            language: "bash",
            code: `git commit --date="yesterday" -m "adding blog page"`,
          },
          {
            type: "code",
            language: "bash",
            code: `git commit --date="3 days ago" -m "adding blog page"`,
          },
          {
            type: "paragraph",
            text: "Handy, right?",
          },
        ],
      },
      {
        heading: "2. The catch: Git keeps two dates",
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            text: "Every commit actually carries two separate timestamps:",
          },
          {
            type: "table",
            headers: ["Timestamp", "What it actually means"],
            rows: [
              ["Author Date", "When you wrote the work."],
              ["Committer Date", "When the commit actually got saved to the repo."],
            ],
          },
          {
            type: "paragraph",
            text: "When you pass --date, you're only changing the Author Date. The Committer Date is still right now.",
          },
          {
            type: "paragraph",
            text: "You can see both for yourself with:",
          },
          {
            type: "code",
            language: "bash",
            code: "git log -1 --format=fuller",
          },
          {
            type: "paragraph",
            text: "You'll get something like this:",
          },
          {
            type: "code",
            language: "text",
            code: "AuthorDate:    Mon Jul 21 18:30:00 2025 +0530\nCommitDate:    Tue Dec 29 14:00:00 2026 +0530",
          },
          {
            type: "paragraph",
            text: "That's how a single commit can live in two different days at the same time.",
          },
          {
            type: "subheading",
            text: "Want both dates to match?",
          },
          {
            type: "paragraph",
            text: "Set GIT_COMMITTER_DATE right in front of the command:",
          },
          {
            type: "code",
            language: "bash",
            code: `GIT_COMMITTER_DATE="2025-07-21T12:00:00+05:30" git commit --date="2025-07-21T12:00:00+05:30" -m "adding blog page"`,
          },
          {
            type: "paragraph",
            text: "Now both clocks agree.",
          },
        ],
      },
      {
        heading: "3. Does GitHub actually show it on the old date?",
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            text: "Usually, yes. GitHub's green contribution graph reads the Author Date, so your backdated commit can show up back on July 21, 2025—as long as:",
          },
          {
            type: "list",
            items: [
              "The email on your commit is verified on your GitHub account.",
              "The commit lands on your default branch (or gh-pages).",
              "It meets GitHub's usual contribution rules.",
            ],
          },
          {
            type: "paragraph",
            text: "That said, if someone digs into the commit history itself, the real Committer Date can still be sitting right there. It shifts the graph, it doesn't rewrite reality.",
          },
        ],
      },
      {
        heading: "4. Already hit commit? You can still fix it",
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            text: "If you already committed and just forgot the flag, you can patch the most recent commit without touching your files or message:",
          },
          {
            type: "code",
            language: "bash",
            code: `git commit --amend --no-edit --date="2025-07-21"`,
          },
          {
            type: "paragraph",
            text: "Just a heads-up: this creates a brand new commit hash. Totally fine locally, annoying if you've already pushed it to a shared branch with other people.",
          },
        ],
      },
      {
        heading: "5. So when is this actually useful?",
        paragraphs: [],
        blocks: [
          {
            type: "paragraph",
            text: "It sounds like a party trick, and honestly it kind of is—but there are real reasons it exists:",
          },
          {
            type: "list",
            items: [
              "You coded on a plane or offline and committed everything later.",
              "You're moving an old project into Git and want its real timeline intact.",
              "You're restoring old work from a backup or archive.",
              "You're just curious how Git stores history.",
            ],
          },
          {
            type: "paragraph",
            text: "On a team project, though? Just leave the clock alone. Accurate timestamps save everyone a headache when debugging or figuring out when something actually broke.",
          },
          {
            type: "paragraph",
            emphasis: "takeaway",
            text: "Bottom line: Git doesn't track one date per commit—it tracks two, and you can set both. It's not real time travel, just a neat reminder that Git history is way simpler under the hood than it looks.",
          },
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
