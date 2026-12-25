# Commands Log

A running log of all shell commands executed in this project.

| #   | Command                                                                                                              | Purpose                                                                                | Status |
| --- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------ |
| 1   | `Get-ChildItem -Force`                                                                                               | Inspect initial workspace contents                                                     | Exit 0 |
| 2   | `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes` | Initialize Next.js (App Router) + TypeScript + Tailwind CSS                            | Exit 0 |
| 3   | `npm install framer-motion gsap three && npm install -D @types/three`                                                | Install motion & 3D packages (failed due to PowerShell `&&` syntax)                    | Exit 1 |
| 4   | `npm install framer-motion gsap three; if ($LASTEXITCODE -eq 0) { npm install -D @types/three }`                     | Install `framer-motion`, `gsap`, `three`, and `@types/three`                           | Exit 0 |
| 5   | `npm install lenis zod`                                                                                              | Install `lenis` and `zod`                                                              | Exit 0 |
| 6   | `npm run build`                                                                                                      | Verify initial production build                                                        | Exit 0 |
| 7   | `Remove-Item package-lock.json -ErrorAction SilentlyContinue; pnpm install`                                          | Switch lockfile from npm to `pnpm` (`pnpm-lock.yaml`)                                  | Exit 0 |
| 8   | `pnpm build`                                                                                                         | Verify production build with `pnpm`                                                    | Exit 0 |
| 9   | `pnpm build`                                                                                                         | Verify production build after dolly-zoom entrance & post updates                       | Exit 0 |
| 10  | `pnpm build`                                                                                                         | Verify production build after adding 5 cards, infinite loop, & scroll-reactive scaling | Exit 0 |
| 11  | `pnpm build`                                                                                                         | Verify production build after scroll sensitivity & card scale tuning                   | Exit 0 |
| 12  | `pnpm build`                                                                                                         | Verify production build after middle-only active card zoom fix                         | Exit 0 |
| 13  | `pnpm build`                                                                                                         | Verify production build after center-snap-then-zoom behavior                           | Exit 0 |
| 14  | `pnpm build`                                                                                                         | Verify production build after 1.5s settle delay & smoother center/zoom easing          | Exit 0 |
| 15  | `pnpm build`                                                                                                         | Verify production build after combining center-glide & zoom into 0.5s                  | Exit 0 |
| 16  | `pnpm build`                                                                                                         | Verify production build after tighter poster spacing while scrolling                   | Exit 0 |
| 17  | `pnpm build`                                                                                                         | Verify production build after fixing center-snap layout alignment                      | Exit 0 |
| 18  | `pnpm build`                                                                                                         | Verify production build after reducing zoomed-out poster gap (`-my-6`)                 | Exit 0 |
| 19  | `pnpm build`                                                                                                         | Verify production build after `-my-20` + neighbor `y` transform spacing                | Exit 0 |
| 20  | `pnpm build`                                                                                                         | Verify production build after reducing scrolling card scale (`0.66` / `0.58`)          | Exit 0 |
| 21 | `pnpm build` | Verify production build after fixing reload centering (`window.scrollTo` on immediate) | Exit 0 |
