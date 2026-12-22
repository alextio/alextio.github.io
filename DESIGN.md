---
version: alpha
name: alextio.github.io
description: >-
  Dark-only portfolio with quiet zinc surfaces, a single sky-to-cyan
  accent, light airy body type, and blur-based motion.
colors:
  # Surfaces
  background: "#09090b"        # zinc-950: body, footer
  surface-card: "#0e1218"      # hsl(215 26% 7.5%): bento card fill
  surface-nav: "#000000"       # bottom dock
  surface-chip: "#18181b"      # zinc-900: tags, tooltip fill
  surface-thumb: "#111114"     # empty post-row thumbnail, behind images
  # Text
  on-background: "#ffffff"     # headings, hero
  text-strong: "#e4e4e7"       # zinc-200: labels, footer titles, active TOC item
  text-muted: "#a1a1aa"        # zinc-400: descriptions, prose body, meta
  text-subtle: "#71717a"       # zinc-500: tags, copyright, "last updated"
  text-hero-muted: "#94a3b8"   # slate-400: hero subtitle
  # Lines
  divider: "#18181b"           # zinc-900: list row borders
  divider-strong: "#27272a"    # zinc-800: section rules, footer rule
  border-tooltip: "#3f3f46"    # zinc-700
  border-pill: "#52525b"       # zinc-600 (used at 75%)
  border-badge: "#334155"      # slate-700
  border-card: "#1e293b"       # slate-800: bento resting border
  border-card-glow: "#475569"  # slate-600: bento spotlight border
  border-card-mobile: "#1f2b3a"
  # Accent
  primary: "#38bdf8"           # sky-400: "See all" arrow and line, icon hover
  primary-soft: "#7dd3fc"      # sky-300: section index, post title hover, focus ring, active dot
  primary-container: "#082f49" # sky-950: translucent fills only
  accent-1: "#0ea5e9"          # gradient start
  accent-2: "#67e8f9"          # gradient end
  article-link: "#7dd3fc"      # sky-300
  border-dock: "#232b34"       # blue-grey: nav dock border, tooltip track
  # Scrollbar
  scrollbar-thumb: "#3f3f46"       # zinc-700
  scrollbar-thumb-hover: "#52525b" # zinc-600
  scrollbar-track: "#09090b"
  # Isometric diagrams (docs/design/diagrams.md): one fill per visible face
  iso:
    top: "#27272a"             # zinc-800, the lit face
    left: "#18181b"            # zinc-900
    right: "#111113"           # the shaded face
    line: "#52525b"            # zinc-600, outlines
    detail: "#a1a1aa"          # zinc-400, LEDs, vents, face labels
    hot-top: "#075985"         # sky-800, the actor in focus
    hot-left: "#0c4a6e"        # sky-900
    hot-right: "#083a56"
    hot-line: "#38bdf8"        # = primary
    hot-detail: "#bae6fd"      # sky-200, labels on hot faces
    floor: "#0c0c0f"
    grid: "#18181b"            # = divider
  # Packet and trail colors, one per kind of event
  flow:
    request: "#38bdf8"         # = primary
    data: "#2dd4bf"            # teal-400
    control: "#fbbf24"         # amber-400
    error: "#f87171"           # red-400
typography:
  hero:
    fontFamily: Switzer
    fontSize: 48px             # clamp(2rem, 7vw, 3rem)
    fontWeight: 500
    lineHeight: 1.05
    letterSpacing: -0.025em
  hero-subtitle:
    fontFamily: Switzer
    fontSize: 16px             # 14px below sm
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: 0.025em
  section-label:               # numbered eyebrow: "01  WRITING ———"
    fontFamily: DM Mono
    fontSize: 11px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0.14em      # uppercase
  article-title:
    fontFamily: Fustat
    fontSize: 32px             # clamp(1.8rem, 5vw, 2rem)
    fontWeight: 600
    lineHeight: 1.1            # 1.25 below md
    letterSpacing: -0.01em
  card-title:                  # project card
    fontFamily: Fustat
    fontSize: 20px             # 18px below sm
    fontWeight: 600
    lineHeight: 1.25
  post-title:                  # post row
    fontFamily: Fustat
    fontSize: 19px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  post-meta:                   # post row date and reading time
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: -0.01em
  post-description:            # post row
    fontFamily: Switzer
    fontSize: 14px
    fontWeight: 300
    lineHeight: 1.6
  body:
    fontFamily: Switzer
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0.025em
  prose:
    fontFamily: Switzer
    fontSize: 16px
    fontWeight: 300
    lineHeight: 1.8
    letterSpacing: 0.025em
  prose-sm:
    fontFamily: Switzer
    fontSize: 15.2px           # 0.95rem
    fontWeight: 400
    lineHeight: 1.8
    letterSpacing: 0.025em
  label:
    fontFamily: Switzer
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: 0.025em
  meta:
    fontFamily: Switzer
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.25
  caption:
    fontFamily: Switzer
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.5
  tag:
    fontFamily: DM Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: -0.025em
  code:
    fontFamily: DM Mono
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.7
    letterSpacing: 0px
rounded:
  sm: 4px        # tag chips
  lg: 8px        # images, thumbnails, tooltips
  3xl: 24px      # bento cards
  dock: 32px     # bottom nav container
  full: 9999px   # badges, chips, dock items
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 32px
  xl: 48px
  page-gutter: 48px          # px-12
  page-gutter-mobile: 16px   # px-4 below sm
  content-max: 1200px
  article-max: 840px
  section-gap: 160px         # mt-40 between home sections
  header-to-content: 20px    # mt-5, section label row to list
  hero-to-writing: 48px      # pt-12 on #blog (32px, pt-8, below sm); no rule between
  section-label-gap: 10px    # index, label and rule
  list-row: 22px             # py-[22px] per post row
  post-row-gap: 24px         # thumbnail to text
  post-thumb: 132px          # thumbnail width, 3:2
  post-thumb-mobile: 92px    # below xs (480px)
  card-grid-gap: 48px        # project grid
  bento-gap: 16px
  footer-top: 80px
  dock-offset: 32px          # 16px below 480px
  top-overlay: 112px         # 64px below sm
  iso-unit: 4.6px            # screen pixels per ground unit at 1× zoom
  iso-stroke: 1.15px         # face outlines
  iso-detail-stroke: 1px     # details; non-scaling
motion:
  enter:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.39, 0.575, 0.565, 1)
  exit:
    duration: 450ms
    delay: 0ms
    timingFunction: cubic-bezier(0.55, 0.085, 0.68, 0.53)
  springy:
    duration: 800ms
    delay: 0ms
    timingFunction: cubic-bezier(0.23, 1, 0.32, 1)
  popover:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  image-zoom:
    duration: 800ms
    delay: 0ms
    timingFunction: ease
  article-link:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  card-spotlight:
    duration: 500ms
    delay: 0ms
    timingFunction: ease
  tooltip-slide:
    duration: 250ms
    delay: 0ms
    timingFunction: ease
  image-load:
    duration: 300ms
    delay: 0ms
    timingFunction: ease-in-out
  packet-travel:              # minimum; real duration = route length / 0.2px per ms, max 3s
    duration: 800ms
    delay: 0ms
    timingFunction: cubic-bezier(0.45, 0, 0.55, 1)
  marker-pulse:
    duration: 750ms
    delay: 0ms
    timingFunction: ease-out
  diagram-zoom:
    duration: 900ms
    delay: 0ms
    timingFunction: cubic-bezier(0.65, 0, 0.35, 1)
  scroll-reveal:              # home writing rows; fade-in-bottom, 80ms stagger
    duration: 600ms
    delay: 0ms
    timingFunction: cubic-bezier(0.39, 0.575, 0.565, 1)
  level-enter:
    duration: 700ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0.7, 0.2, 1)
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.on-background}"
    typography: "{typography.body}"
    width: "{spacing.content-max}"
    padding: "{spacing.page-gutter}"
  section-label:
    textColor: "{colors.text-subtle}"
    typography: "{typography.section-label}"
  section-label-index:
    textColor: "{colors.primary-soft}"
    typography: "{typography.section-label}"
  see-all-link:
    textColor: "{colors.text-muted}"
    typography: "{typography.meta}"
  see-all-link-hover:
    textColor: "{colors.on-background}"
  social-link:
    textColor: "{colors.on-background}"
    typography: "{typography.meta}"
  post-row:
    padding: 22px 0
  post-thumb:
    backgroundColor: "{colors.surface-thumb}"
    rounded: "{rounded.lg}"
    width: "{spacing.post-thumb}"
  post-meta:
    textColor: "{colors.text-subtle}"
    typography: "{typography.post-meta}"
  post-title:
    textColor: "{colors.on-background}"
    typography: "{typography.post-title}"
  post-title-hover:
    textColor: "{colors.primary-soft}"
  post-description:
    textColor: "{colors.text-muted}"
    typography: "{typography.post-description}"
  tag-chip:
    backgroundColor: "{colors.surface-chip}"
    textColor: "{colors.text-muted}"  # not text-subtle: 3.67:1 fails AA
    typography: "{typography.tag}"
    rounded: "{rounded.sm}"
    padding: 4px 8px
  bento-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.3xl}"
  bento-badge:
    backgroundColor: "#020617"
    textColor: "{colors.text-strong}"
    typography: "{typography.meta}"
    rounded: "{rounded.full}"
    padding: 8px 16px 8px 12px
  nav-dock:
    backgroundColor: "{colors.surface-nav}"
    textColor: "{colors.on-background}"
    rounded: "{rounded.dock}"
    padding: 4px
  nav-dock-item:
    rounded: "{rounded.full}"
    height: 40px
    width: 48px
  nav-dock-item-hover:
    width: 60px
  nav-active-dot:
    backgroundColor: "{colors.primary-soft}"
    size: 3.5px
  tooltip:
    backgroundColor: "{colors.surface-chip}"
    textColor: "{colors.text-muted}"
    rounded: "{rounded.lg}"
    padding: 8px 16px
  toc-current-chip:
    backgroundColor: "rgba(2, 44, 34, 0.75)"
    textColor: "{colors.primary}"
    rounded: "{rounded.full}"
    padding: 4px 10px 4px 8px
  iso-face-top:
    backgroundColor: "{colors.iso.top}"
    textColor: "{colors.iso.detail}"
  iso-face-left:
    backgroundColor: "{colors.iso.left}"
  iso-face-right:
    backgroundColor: "{colors.iso.right}"
  iso-face-top-hot:
    backgroundColor: "{colors.iso.hot-top}"
    textColor: "{colors.iso.hot-detail}"
  iso-face-left-hot:
    backgroundColor: "{colors.iso.hot-left}"
  iso-face-right-hot:
    backgroundColor: "{colors.iso.hot-right}"
  diagram-floor:
    backgroundColor: "{colors.iso.floor}"
  packet:
    backgroundColor: "{colors.flow.request}"
    rounded: "{rounded.full}"
    size: 9px
  diagram-caption:
    textColor: "{colors.text-muted}"
    typography: "{typography.meta}"
---

# alextio.github.io Design System

## Overview

The design language for this site. The frontmatter tokens are the
normative values; the sections below say how to apply them. This repo uses
Tailwind v4, so implement tokens as `@theme` variables (see Do's and
Don'ts). Where this design came from is under Inspiration, at the end.

The overall mood: a quiet, near-black page lit by soft ambient color.

1. **Dark only.** There's one theme (`color-scheme: dark`) and no light
   mode.
2. **Quiet surfaces, one loud accent.** Almost everything is zinc or slate.
   Color comes only from the sky-to-cyan accent, used for links
   and the current state.
3. **Light, airy type.** Body copy is light weight, widely tracked, with
   tall line height. Headings use a separate display face, set tight.
4. **Motion with blur.** Elements fade up from below going from blurred to
   sharp, and leave by blurring out. Hovers are slow and springy.
5. **Ambient light, not decoration.** Depth comes from spotlight hovers,
   blurred overlays and blurred image placeholders, never from drop shadows
   on surfaces. The hero has no background effect.

## Colors

- `background` (zinc-950) is the page. `surface-card` is slightly
  blue-black and is only for bento cards. The nav dock is pure black.
- Text has four steps: `on-background` for headings, `text-strong` for
  labels, `text-muted` for descriptions and prose, and `text-subtle` for
  the least important metadata.
- Lines are 1px and low contrast. Section rules are a horizontal gradient,
  `zinc-900 → zinc-800 → zinc-900`.
- **Accent:** `primary` (sky-400) is for text links and icon hover.
  `primary-soft` (sky-300) is for small marks: the section-label index,
  a hovered post title, the focus ring, the active nav dot. `primary-container` is only ever translucent.
- `accent-1` → `accent-2` is a gradient, never a flat fill:
  `@docs/design/effects.md#accent-gradient`.
- `border-dock` is the one blue-grey line: the dock border and the
  tooltip track. `surface-thumb` fills post-row thumbnails. Scrollbars are thin: `scrollbar-thumb` on
  `scrollbar-track`.

## Typography

| Role | Family | Source |
| ---- | ------ | ------ |
| Body / UI | **Switzer** (variable 300–700, self-hosted woff2) | Fontshare, free license |
| Display / headings | **Fustat** (variable, used at 600) | Google Fonts, OFL |
| Code and tags | **DM Mono** (300/400 plus italics) | Google Fonts |

- Fixed sizes in the tokens are maximums; large titles are fluid (the
  `clamp()` is in each token's comment).
- `main` sets `tracking-wide`. Fustat headings tighten it
  (`.font-heading`); card titles reset it (`.font-display`). The hero `h1`
  is Switzer at 500.
- Meta lines read `MMMM D, YYYY · N min read` (`post-meta`, DM Mono).
  Reading time is `src/lib/readingTime.ts`: words / 200, rounded up, at
  least 1.
- Section labels are the only uppercase text (`section-label`).
- **Prose** uses the `prose` token in `prose prose-invert` (`prose-sm`
  below `sm`), with 12px between paragraphs. Emphasis comes from weight (400), not color. Headings use
  Fustat with a 4rem scroll margin (6rem from `sm`). Code uses the Shiki
  theme `poimandres`.

## Layout

- **Page shell:** `main` is `content-max` wide with `page-gutter` padding
  (`page-gutter-mobile` below `sm`). Articles narrow to `article-max`.
- **Section rhythm:** home sections are `section-gap` apart. The writing
  section sits `hero-to-writing` below the hero, with no rule between them
  (the gradient `section-rule` is only used on post pages). Content starts
  `header-to-content` below the header. A section header is one row: a
  numbered `section-label` that stretches to fill it, then a "See all" link
  on the right when the section shows only part of its list.
- **Hero:** full viewport, centered vertically from `sm` up.
- **Grids:** projects go 1 → 2 (`sm`) → 3 (`lg`) columns,
  `card-grid-gap` apart. Bento is 36 columns, 6 below `lg`, stacked below
  `md`, `bento-gap` apart. Post rows are one column, with a `divider`
  rule between rows only.
- **Breakpoints:** Tailwind's, plus `xs` at 480px.

## Elevation & Depth

There are no surface shadows. Depth comes from light and blur: a dotted blur overlay at the top of the viewport, blurred
image placeholders and glows, and the bento spotlight. Isometric diagrams
are the one exception: their boxes are shaded face by face. Post-row
thumbnails get a 1px inset white ring at 6%, not a shadow.

Details: `@docs/design/effects.md`.

## Shapes

- Pills everywhere small: badges, dock items and the "Current" chip are
  `full`.
- Containers are soft: bento cards are `3xl`, the dock is `dock`, and
  images, post-row thumbnails and tooltips are `lg`. Images get
  `overflow-clip`.
- Tag chips are the only near-square element (`sm`).
- Borders are always 1px and translucent or low contrast.

## Motion & Micro-interaction

- Things enter by fading up from blurred to sharp (`motion.enter`) and
  leave by blurring out (`motion.exit`). On `/blog` the label enters on
  page load and the list 0.15s later.
- **Hero entrance:** phrase by phrase, each an `inline-block` span with
  its own delay: "Hi," → "I'm Alex." → each subtitle sentence → the
  "Say hi" line → GitHub → LinkedIn, finishing by about 1s
  (`@docs/design/motion.md#stagger`).
- **Scroll reveal (home writing):** the header row and then each row
  (80ms apart) fade up (`motion.scroll-reveal`) the first time the section
  scrolls into view, once per page load; if it's already in view on load,
  it reveals at once. Items are hidden only after the script marks them
  pending, so without JS, or under `reduce`, everything is simply visible.
- Hovers are slow and springy (`motion.springy`, 500–800ms); popovers are
  quick (`motion.popover`).
- **Post-row hover:** text never moves. The title turns `primary-soft` and
  a 1px underline draws in left to right (600ms springy); the thumbnail
  zooms to 1.08 (700ms springy) and saturates.
- Respect `prefers-reduced-motion`: no transforms or blurs under `reduce`.

Keyframes, page transitions and the dock spring:
`@docs/design/motion.md`. Diagram packets and zoom:
`@docs/design/diagrams.md#animation`.

## Voice & Content Strategy

- Short, friendly, first person: "Hi, I'm …".
- Sentence case for headings and labels. Section labels are the only
  uppercase text, set by CSS (write "Writing", not "WRITING").
- Fixed link labels: "See all" for section links (shown only when a
  section lists part of a collection; on home, more than 3 posts),
  "Explore more articles" at the end of a post. Post rows have no
  "Read more": the whole row is the link.
- External links get a 12px ↗ icon. Internal links don't. The exception is
  the hero social links, which lead with a brand icon instead.

## Components

Static values are in the component tokens. Behavior and composition are in
`@docs/design/components.md`, one heading per component:

- **Section label:** numbered mono eyebrow with a fading rule →
  `@docs/design/components.md#section-label`
- **See-all link:** label, a line that stretches on hover, an arrow →
  `@docs/design/components.md#see-all-link`
- **Social links:** inline hero links, white until hovered, then the
  accent gradient → `@docs/design/components.md#social-link`
- **Post row:** thumbnail on the left, meta, title, description; the whole
  row is one link → `@docs/design/components.md#post-row`
- **Cards:** project cards; the whole card is one link, no border or
  shadow →
  `@docs/design/components.md#cards`
- **Bento card:** pointer spotlight on a 1px frame →
  `@docs/design/components.md#bento-card`
- **Nav dock:** floating, magnifying, persists across pages →
  `@docs/design/components.md#nav-dock`
- Also: bento badge, tooltip, table of contents, article
  links and footer, in the same file.
- **Isometric diagrams:** SVG boxes drawn as three shaded faces, with
  packets that travel cables between them → `@docs/design/diagrams.md`

## Do's and Don'ts

- **Do** map these tokens onto this repo's existing CSS variables rather
  than hard-coding hex values: `--background` ≈ `background`,
  `--foreground` ≈ `on-background`, `--muted-foreground` ≈ `text-muted`,
  `--border` ≈ `divider-strong`.
- **Do** switch `--primary` from blue to `primary` (sky), and add
  `--accent-color-1` and `--accent-color-2` for the gradient.
- **Do** register the fonts in `@theme` as `--font-sans` (Switzer),
  `--font-secondary` (Fustat) and `--font-mono` (DM Mono), self-hosting
  Switzer and Fustat with `@font-face`.
- **Do** keep the global focus ring:
  `outline 2px solid primary-soft; outline-offset: 2px` on
  `:focus-visible`.
- **Do** keep the accent rare: one sky index per section label, and one
  accent mark per link (the "See all" arrow, a hovered title).
- **Do** keep tag-chip text at `text-muted`. `text-subtle` on
  `surface-chip` is 3.67:1, below WCAG AA (4.5:1).
- **Don't** add a light theme or drop shadows on cards; depth comes from
  blur and light.
- **Don't** use Fustat for body copy or Switzer for section titles.
- **Don't** use bright accent fills behind text; the sky container is
  only ever translucent.
- **Don't** copy an inspiration site's content, name, bio or signature
  visuals. Borrow the system, not the identity.

## Inspiration

Sources of patterns and values, not sites to clone: keep this site's own
content, copy and identity.

- **v1.jestsee.com**: an early influence. This site started as a port of
  it, and its signature pieces (ray lights, keycap social links, the pill
  section header, the fill-on-hover link, thumbnail-left rows with "Read
  more" and tags) have since been replaced. What remains is the general
  feel: blur-to-sharp entrances, slow springy easing and dark zinc
  surfaces. Local copy at `inspiration-board/jestsee.com`, commit
  `0617a28`.
- **kubelearn.joesabbagh.com**: isometric SVG diagrams and packet animation,
  redrawn in zinc and sky. Local copy at `inspiration-board/kubelearn`,
  commit `5f03ee9` (MIT; see `src/iso/iso.ts`).
