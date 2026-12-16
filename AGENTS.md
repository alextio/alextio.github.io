This is an Astro personal portfolio site deployed to GitHub Pages.

@docs/common_instructions/commit-messages.md

## Design system

Before changing styles, components, or layout, read `DESIGN.md` and follow its tokens: YAML frontmatter values are normative, and the prose explains how to apply them. Its sections stay short and link to details in `docs/design/` (e.g. `@docs/design/components.md#fancy-link`); open those only for the part you're changing. All tokens stay in `DESIGN.md`. Run `pnpm lint:design` after editing either; broken links show up as warnings.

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
| `pnpm e2e`   | Playwright end-to-end tests in `e2e/` (config: `playwright.config.ts`). Runs `pnpm build && pnpm preview` on port 4321 automatically; Chromium only |

Component tests live next to the component (e.g. `src/components/BlogCard.test.ts`). Shared Playwright helpers live in `e2e/fixtures.ts`. Run `pnpm exec playwright install chromium` once if the browser is missing.

### Blog posts

Posts are Markdown files in `src/content/blog/` (collection defined in `src/content.config.ts`). The filename is the slug (`hello-world.md` → `/blog/hello-world`).

| Field         | Type       | Required | Notes                                                                    |
| ------------- | ---------- | -------- | ------------------------------------------------------------------------ |
| `title`       | string     | yes      |                                                                          |
| `pubDate`     | date       | yes      | Unquoted YAML date, e.g. `2026-01-15`; formatted by `src/lib/formatDate.ts` |
| `description` | string     | no       | Shown on the blog card and post header                                   |
| `heroImage`   | string     | no       | Public path to a wide banner, e.g. `/blog/my-post.jpg` (file in `public/blog/`) |
| `tags`        | string[]   | no       | Defaults to `[]`; rendered by `src/components/TagList.astro`             |

The blog index (`src/pages/blog/index.astro`) renders each post with `src/components/BlogCard.astro`; the post page is `src/pages/blog/[slug].astro`.

The home page (`src/pages/index.astro`) also has a `<section id="blog">` that lists every post, newest first, using the same `BlogCard`. It has a `SectionHeader` and a "View all articles" `FancyLink` to `/blog`. On `lg`+ screens the link sits beside the header; below `lg` it moves under the list. This section is always rendered: there is no feature flag. It's covered by `e2e/home-blog.spec.ts`.

### Reusable components

| Component | Props / slots | Notes |
| --------- | ------------- | ----- |
| `src/components/SectionHeader.astro` | Props: `label` (string, required; text of the `h2` pill), `title` (string, required; rendered as an `h3`), `description` (string, optional; muted paragraph, omitted if empty), `class` (optional, merged onto the wrapper). Slot: `icon` (e.g. `<svg slot="icon" class="size-4" aria-hidden="true">`) shown before the label. | Emerald pill (icon + `h2`), large `h3` title, then the description. Use it for future home page sections so the heading hierarchy stays consistent. |
| `src/components/FancyLink.astro` | Takes any `<a>` attribute (`HTMLAttributes<'a'>`, e.g. `href`); `class` is merged onto the anchor. Default slot: the link label. | Outlined pill. On hover or `:focus-visible`, a circle fills it, the colors invert, and the arrows swap sides. It presses down on `:active`. Colors come from `--foreground`/`--background`. Under `prefers-reduced-motion: reduce`, transitions are effectively instant. It sets no `display` itself, so it's `block w-fit` by default and callers can hide it per breakpoint (e.g. `max-lg:hidden`). |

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
