# Tech Stack

## Core Framework & Styling

- **Next.js (App Router)** — Server-first rendering, built-in SEO metadata API (`generateMetadata`, `sitemap.ts`, `robots.ts`), static/ISR support, and automatic code splitting.
- **TypeScript** — Strict type safety across routes, components, content schemas, and animation configs.
- **Tailwind CSS** — Utility-first styling for rapid, consistent layout and responsive design.

## Motion & Interactive Graphics

- **Framer Motion** (`framer-motion`) — The practical default for UI transitions, layout animations, shared element transitions, and scroll-triggered reveals (`whileInView`).
- **GSAP + ScrollTrigger** (`gsap`) — Paired or swapped in **only on components that earn it**: pinned timelines, scroll-scrubbed sequences, and complex multi-step choreography.
- **Three.js** (`three`, `@types/three`) — Used **only on components that earn it** for custom WebGL scenes, interactive 3D canvases, and shader beats.

## Guidelines

1. **SEO & Performance First**: Keep blog content server-rendered in App Router Server Components. Isolate client-side motion (`"use client"`) to leaf components.
2. **Progressive Motion**: Default to Framer Motion for standard transitions. Reach for GSAP ScrollTrigger or Three.js only when a post specifically requires pinning, scrubbing, or WebGL/shaders.
3. **Dynamic Imports**: Lazy-load heavy Three.js or GSAP-driven components with `next/dynamic` (`ssr: false` where needed) to protect Core Web Vitals.
