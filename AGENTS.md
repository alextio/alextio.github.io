This is an Astro personal portfolio site deployed to GitHub Pages.

@docs/common_instructions/commit-messages.md

## Dev server

- `pnpm dev` — local dev server on `http://localhost:4321`.
- `pnpm dev:tailscale` — same, also exposed over Tailscale HTTPS (tailnet only) at `https://<machine>.<tailnet>.ts.net:4321` via `scripts/dev-tailscale.sh`. It uses a dedicated HTTPS port so an existing `tailscale serve` on 443 is untouched, binds Astro to `127.0.0.1` (Tailscale proxies to IPv4 loopback), and removes the serve entry on exit. Override the port with `PORT=…`. `server.allowedHosts` in `astro.config.mjs` allows `.ts.net` hostnames.

---

## PR previews (Cloudflare)

Production is GitHub Pages (`.github/workflows/deploy.yml`, `main` → alextio.com). Pull requests also get a throwaway preview on Cloudflare Workers via `.github/workflows/preview.yml` and `wrangler.jsonc`:

- On each push to a PR from this repo, the site is built and published as a Worker Preview named `pr-<number>`; the URL is commented on the PR (one comment, updated in place). URLs are public.
- When the PR is closed or merged, the Preview is deleted. Cloudflare also drops the least recently used Preview when the per-Worker limit (100 on the free plan) is hit.
- Manual: Actions → "PR preview (Cloudflare)" → Run workflow, with a branch/SHA and a name, to preview any branch (e.g. a PR whose base branch doesn't have this workflow); tick "delete" to remove a Preview by name. Locally: `npx wrangler preview delete --name <name>`.
- Needs repo secrets `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`. If the Worker doesn't exist yet, the first run creates it with `wrangler deploy` (workers.dev only; no custom domain).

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
