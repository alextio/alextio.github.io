This is an Astro personal portfolio site deployed to GitHub Pages.

@docs/common_instructions/commit-messages.md

## Design system

Before changing styles, components, or layout, read `DESIGN.md` and follow its tokens: YAML frontmatter values are normative, and the prose explains how to apply them. Its sections stay short and link to details in `docs/design/` (e.g. `@docs/design/components.md#post-row`); open those only for the part you're changing. All tokens stay in `DESIGN.md`. Run `pnpm lint:design` after editing either; broken links show up as warnings.

## Dev server

- `pnpm dev` — local dev server on `http://localhost:4321`.
- `pnpm dev:tailscale` — same, also exposed over Tailscale HTTPS (tailnet only) at `https://<machine>.<tailnet>.ts.net:4321` via `scripts/dev-tailscale.sh`. It uses a dedicated HTTPS port so an existing `tailscale serve` on 443 is untouched, binds Astro to `127.0.0.1` (Tailscale proxies to IPv4 loopback), and removes the serve entry on exit. Override the port with `PORT=…`. `server.allowedHosts` in `astro.config.mjs` allows `.ts.net` hostnames.

---

## Project Reference

### Commands

Node and pnpm are installed through nvm and may not be on the default `PATH` in agent shells. Prefix commands if `pnpm` is not found:

```bash
PATH=/home/vscode/.nvm/versions/node/v26.14.0/bin:$PATH pnpm build
```

| Command      | What it does                                                                                   |
| ------------ | ---------------------------------------------------------------------------------------------- |
| `pnpm dev`   | Start the Astro dev server                                                                     |
| `pnpm build` | Production build into `dist/` (also type-checks content collections)                          |
| `pnpm test`  | Vitest unit/component tests: `src/**/*.test.ts` (config: `vitest.config.ts`, uses Astro's Vite config) |
| `pnpm lint:design` | Lint `DESIGN.md` with `@google/design.md`; fails on errors; warnings are printed but don't fail. Also runs as a pre-commit hook (`.githooks/pre-commit`, enabled by `pnpm install` via the `prepare` script) whenever `DESIGN.md` or anything in `docs/design/` is staged; the hook lists errors only and shows warnings as a count |
| `pnpm e2e`   | Playwright end-to-end tests in `e2e/` (config: `playwright.config.ts`). Runs `pnpm build && pnpm preview` on port 4321 automatically; desktop Chromium only |
| `pnpm e2e:mobile` | Mobile smoke tests (`e2e/mobile.spec.ts`) in WebKit (iPhone 14) and Chromium (Pixel 7). On GitHub, `.github/workflows/mobile-e2e.yml` runs them for PRs that change an `.astro`, `.css` or `.ts` file, or manually from the Actions tab. Linux WebKit doesn't reproduce every iOS paint bug, so still check animation and filter changes on a real iPhone |

Component tests live next to the component (e.g. `src/components/BlogCard.test.ts`). Shared Playwright helpers live in `e2e/fixtures.ts`. Run `pnpm exec playwright install chromium` once if the browser is missing (`pnpm e2e:mobile` also needs `pnpm exec playwright install --with-deps webkit`).

### Blog posts

Posts are Markdown files in `src/content/blog/` (collection defined in `src/content.config.ts`). The filename is the slug (`hello-world.md` → `/blog/hello-world`).

| Field         | Type       | Required | Notes                                                                    |
| ------------- | ---------- | -------- | ------------------------------------------------------------------------ |
| `title`       | string     | yes      |                                                                          |
| `pubDate`     | date       | yes      | Unquoted YAML date, e.g. `2026-01-15`; formatted by `src/lib/formatDate.ts` |
| `description` | string     | no       | Shown on the blog card and post header                                   |
| `heroImage`   | string     | no       | Public path to a wide banner, e.g. `/blog/my-post.jpg` (file in `public/blog/`) |
| `tags`        | string[]   | no       | Defaults to `[]`; rendered by `src/components/TagList.astro`             |
| `socialLinks` | boolean    | no       | Defaults to `false`; `true` shows `src/components/SocialLinks.astro` under the body |

The blog index (`src/pages/blog/index.astro`) renders each post with `src/components/BlogCard.astro`; the post page is `src/pages/blog/[slug].astro`.

The home page (`src/pages/index.astro`) also has a `<section id="blog">`, rendered by `src/components/WritingSection.astro` from `getCollection('blog')`, that lists the newest 3 posts using the same `BlogCard` (with `headingAs="h3"`). Its header row is a `SectionLabel` (`01` / "Writing", the `h2`) and, only when there are more than 3 posts, a "See all" link to `/blog`. `recentPosts()` in `src/lib/recentPosts.ts` picks the posts and sets `hasMore`; `/blog` lists every post with `newestFirst()` from the same file. Each row shows a reading time from `src/lib/readingTime.ts`. This section is always rendered: there is no feature flag. It's covered by `e2e/home-blog.spec.ts`; `/blog` by `e2e/blog-list.spec.ts`. The site has too few real posts to show "See all", so `src/components/WritingSection.test.ts` covers it (and the 3-row limit) by rendering the component with fake posts; don't add fake posts to `src/content/blog/`.

### Reusable components

| Component | Props / slots | Notes |
| --------- | ------------- | ----- |
| `src/components/SectionLabel.astro` | Props: `index` (string, required; e.g. `"01"`, `aria-hidden`), `label` (string, required; the heading text), `as` (`h1`–`h6`, default `h2`), `class` (optional, merged onto the wrapper). | Numbered section eyebrow: DM Mono, uppercase, the index in `primary-soft`, then a 1px rule that fills the row. Only the label is the heading. Use `h2` for home sections and `h1` on a section's own page. Details: `docs/design/components.md#section-label`. |
| `src/components/BlogCard.astro` | Props: `post` (`CollectionEntry<'blog'>`, required), `headingAs` (`'h2' \| 'h3'`, default `h2`; use `h3` under an `h2` section label). | One post row: the whole row is a single link. Thumbnail on the left (empty box if no `heroImage`), then date · reading time, title and description. No tags or "Read more". Put rows in a `<ul class="divide-y divide-divider">`. Details: `docs/design/components.md#post-row`. |
| `src/components/WritingSection.astro` | Props: `posts` (`CollectionEntry<'blog'>[]`, required, any order), `limit` (number, default 3), `class` (optional, merged onto the `<section>`). | Home "Writing" section (`<section id="blog">`): `SectionLabel` `01` / "Writing" plus a "See all" link to `/blog` when `recentPosts(posts, limit).hasMore`, then the newest `limit` posts as `BlogCard` rows (`h3`). Takes data only from props (never calls `getCollection`), so tests can pass fake posts. An inline script reveals the header and rows on first scroll into view (no page-load `.enter`); without JS or under reduced motion they're just visible. Details: `docs/design/components.md#see-all-link`, `docs/design/motion.md#scroll-reveal`. |
| `src/components/SocialIcon.astro` | Props: `id` (`SocialId`, required), plus any `<svg>` attribute (e.g. `class`). | Decorative brand icon (`aria-hidden`), so the link around it needs a label. Used by the home hero and `SocialLinks`. |
| `src/components/SocialLinks.astro` | Props: `class` (optional, merged onto the wrapper). | Row of icon-only links to every profile. Shown on posts with `socialLinks: true`. Details: `docs/design/components.md#social-links-row`. |
| `src/lib/socials.ts` | `socials` (`name`, `href`, `path` by id), type `SocialId`. | The one place to add or change a social profile or its icon. |
| `src/lib/recentPosts.ts` | `newestFirst(posts)`, `recentPosts(posts, limit = 3)` → `{ posts, hasMore }`. | Sorts by `pubDate`, newest first, without mutating the input. `hasMore` is `posts.length > limit`; use it to decide whether to show "See all". |
| `src/lib/readingTime.ts` | `readingTime(text)` → minutes. | Words (whitespace-separated) / 200, rounded up, at least 1; `undefined` or empty gives 1. |

### Markdown typography and heading anchors

- **Typography:** `@tailwindcss/typography` is loaded via `@plugin` in `src/styles/global.css`. The post body is wrapped in `prose prose-invert` in `[slug].astro`; tweak body styling with `prose-*` modifiers there rather than custom CSS.
- **Heading anchors:** `astro.config.mjs` sets `markdown.processor` to a `unified()` pipeline (from `@astrojs/markdown-remark`) with `rehype-slug` (adds `id`s to headings) and `rehype-autolink-headings` (appends a `#` link with class `heading-anchor` to h2/h3 only). The `.prose .heading-anchor` rules in `global.css` keep the `#` hidden until the heading is hovered or the link is focused.

---

## Workflow: Quick Changes

For typo fixes, style tweaks, or single-file edits:

1. **Make the change** in the appropriate files.
2. **Test it** — run `pnpm build` and confirm no type errors or build failures. For UI changes, run `pnpm dev` and manually verify the affected pages in a browser.
3. **Update documentation** — if the change affects how the codebase works, update the relevant `AGENTS.md` in the affected directory.
4. **Open a PR** — commit your changes and open a pull request against `main`.

---

## Workflow: Multi-Agent Feature Development

**REQUIRED for any task that adds or changes a page, component, or feature: you MUST NOT implement it directly. You MUST spawn the agents below using the Agent tool with `isolation: "worktree"`. Do not write implementation code yourself.**

Use this decision rule:

- Typo fix, single CSS tweak, one-line config change → Quick Changes workflow above
- Everything else (new page, new component, changed behavior, new route) → Multi-Agent workflow below, no exceptions

### How to invoke

Spawn each agent by calling the Agent tool with `isolation: "worktree"` and the contents of the corresponding prompt file. Pass the feature spec and the branch name from the previous agent as context.

**Agent 1 — Test Writer**

```
subagent_type: claude
isolation: worktree
prompt: <contents of docs/agent_instructions/test-writer.md> + feature spec from the user
```

Wait for Agent 1 to complete and report the branch name and which tests are failing.

**Agent 2 — Implementer**

```
subagent_type: claude
isolation: worktree
prompt: <contents of docs/agent_instructions/implementer.md> + branch name from Agent 1 + feature spec
```

Wait for Agent 2 to complete and confirm all tests pass.

**Agent 3 — Docs + PR**

```
subagent_type: claude
isolation: worktree
prompt: <contents of docs/agent_instructions/docs-pr.md> + branch name from Agent 2
```

Report the PR URL to the user when Agent 3 completes.

### Agent role summaries

| Agent           | File                                     | Responsibility                              |
| --------------- | ---------------------------------------- | -------------------------------------------- |
| 1 — Test Writer | `docs/agent_instructions/test-writer.md` | Write failing tests only, no implementation |
| 2 — Implementer | `docs/agent_instructions/implementer.md` | Make tests pass, no test modifications      |
| 3 — Docs + PR   | `docs/agent_instructions/docs-pr.md`     | Update docs, open the pull request          |
</content>
