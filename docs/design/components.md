# Components

Behavior the component tokens in `DESIGN.md` can't express. Static values
(colors, type, radius, padding) live in the tokens; this file says how each
component moves and composes. Token names in backticks refer to
`DESIGN.md`.

## section-label

- One row: the index (e.g. `01`) in `primary-soft`, the label, then a 1px
  rule that fills the rest of the row (`flex: 1`), fading from
  `divider-strong` to transparent. `section-label-gap` apart.
- Only the label is the heading. The index is `aria-hidden`, so the
  heading's accessible name is just the label ("Writing").
- Heading level comes from `as` (default `h2`): `h2` on the home page,
  `h1` on a section's own page (`/blog`).
- On home it shares a row with the see-all link (`gap: 20px`); the label
  takes `flex-1` so its rule reaches the link.
- Implemented as `src/components/SectionLabel.astro` (props `index`,
  `label`, `as`, `class`).

## see-all-link

- Label "See all", an 18px x 1px line in `text-subtle`, then a `→` in
  `primary`, 10px apart. The line and arrow are `aria-hidden`, so the
  accessible name is "See all".
- On hover or `:focus-visible` (`motion.springy`, 700ms): the text turns
  `on-background`, the gap opens to 14px, and the line stretches to 42px
  and turns `primary`.
- Rendered only when the section shows part of its list: on home, when
  there are more than 3 posts (`recentPosts(...).hasMore` from
  `src/lib/recentPosts.ts`). `/blog` lists everything, so it has none.
- Implemented in `src/components/WritingSection.astro` (`.see-all`).

## social-link

- Inline links in the hero line "Say hi on GitHub or LinkedIn.": a 13px
  brand icon then the label, `inline-flex`, 5px gap, weight 400, inside a
  `text-muted` paragraph at weight 300. No ↗ arrow: the brand icon already
  marks them as external.
- At rest, icon and label are `on-background`.
- On hover (only under `@media (hover: hover)`, so it can't stick after a
  tap on touch screens) or `:focus-visible`:
  - the label's color fades to transparent over an accent-gradient
    background clipped to the text, so it shows the same gradient as
    "Alex" (500ms springy; see `@docs/design/effects.md#accent-gradient`);
  - a 1px gradient underline draws in under the label (`::after`,
    `scaleX(0 → 1)`, origin right at rest and left on hover, 600ms
    springy), so it leaves the way it came in;
  - the icon turns `accent-1` and rotates −8° (700ms springy).
- Under `prefers-reduced-motion: reduce` there's no rotation, and the
  transitions are effectively instant.
- Implemented inline in `src/pages/index.astro` (`.social-link`), with the
  icon from `src/components/SocialIcon.astro`.

## social-links-row

- Icon-only links under a post body: 20px brand icons with 8px padding,
  4px apart, pulled 8px left so the first icon lines up with the text.
- At rest, icons are `on-background`. Hover, focus and reduced motion match
  the icon in `@docs/design/components.md#social-link`.
- Implemented in `src/components/SocialLinks.astro`.

## post-row

The blog list on home and `/blog`.

- The list is a one-column `<ul>` with a `divider` rule between rows only
  (`divide-y`), none above the first or below the last.
- Each `<li>` holds one `<a>`: the whole row is the link, with nothing
  nested. A flex row, items centered, `post-row-gap` apart, `list-row`
  padding top and bottom.
- **Thumbnail** on the left: `post-thumb` wide (`post-thumb-mobile` below
  `xs`), 3:2, `lg` radius, clipped, `surface-thumb` fill, and a 1px inset
  ring at `rgb(255 255 255 / .06)`. The `heroImage` covers it at
  `saturate(.85)`, `loading="lazy"`, empty `alt`. Without a `heroImage`
  the empty box still renders, so rows stay aligned.
- **Text:** `post-meta` (`<time>` date · `N min read`), then `post-title`
  (`line-clamp-2`), then `post-description` if set (`line-clamp-2`). No
  tags and no "Read more" in the row; tags show on the post page.
- On hover or `:focus-visible` of the row link (hovering the image counts):
  - the image scales to 1.08 (`scale`, 700ms `--ease-springy`) and
    saturates from .85 to 1 (600ms ease);
  - the title turns `primary-soft` (300ms);
  - an underline draws in left to right under the title text, and
    retracts on leave. The text is wrapped in
    `<span class="post-row__title-text">` with a 1px `currentColor`
    gradient background at `0 100%`, `background-size: 0% 1px → 100% 1px`
    (600ms `--ease-springy`) and 2px `padding-bottom`, so it follows both
    clamped lines.
  - Title and description never move.
  - Under `reduce` there's no scale, and the underline and color change
    appear instantly.
- On home, rows reveal on scroll: see `@docs/design/motion.md#scroll-reveal`.
- The title is `h2` by default. Set `headingAs="h3"` when the list sits
  under an `h2` section label, as on home.
- Home shows the newest 3 (`recentPosts`); `/blog` shows all
  (`newestFirst`), both from `src/lib/recentPosts.ts`.
- Implemented as `src/components/BlogCard.astro` (props `post`,
  `headingAs`).

## cards

Project cards.

- The whole card is a single `<a class="group">` with no background,
  border or shadow. Hovering anywhere zooms the image (`motion.image-zoom`).
- Image ratios: `aspect-[1.75]` for projects and `aspect-[2.5]
  xs:aspect-[3.25]` for article banners.

## bento-card

- The outer `.card` has a `border-card` background that acts as the
  border. The inner content is inset 1px.
- When the pointer moves over the grid, each card gets `--mouse-x` and
  `--mouse-y`. Two radial-gradient layers fade in
  (`motion.card-spotlight`):
  - a 600px `border-card-glow` glow on the border, shown while the pointer
    is anywhere over the grid;
  - an 800px white wash at 6% opacity over the content, shown on the card
    being hovered.
- Below `md`, cards use a plain `border-card-mobile` border instead.

## bento-badge

- A 16px icon plus text, or the icon alone (8px padding). It has a
  `border-badge` border.

## nav-dock

- A floating pill, `dock-offset` from the bottom, with a `border-dock`
  border.
- Items are 20px icons. The active route shows the `nav-active-dot` 3px
  below its icon.
- Items magnify as the pointer nears: see `@docs/design/motion.md#dock-magnification`.
- **Tooltip:** a shared label rides above the dock, anchored to it with CSS
  anchor positioning. It's black at 50% opacity with
  `backdrop-filter: blur(12px)`, and it slides between labels with a 4px
  blur cross-fade (`motion.tooltip-slide`). It's hidden below 480px.
- The dock persists across page navigation (`transition:persist`).

## tooltip

- Has a `border-tooltip` border, `shadow-md`, an arrow, and `max-w-96`.
- It opens after 150ms and slides 6px in from the side it's anchored to
  (`motion.popover`).

## table-of-contents

- A floating client component. The current item is `text-strong` with a
  `toc-current-chip` labeled "Current".
- Long lists fade out at the top and bottom with a mask
  (`transparent → black 15% … 85% → transparent`). Scrollbars are hidden.

## article-links

- **Links:** `article-link` color, a 2px underline in `zinc-600` offset
  1.5px. On hover the offset grows to 2px and the underline turns
  `zinc-400` (`motion.article-link`).
- **Heading anchors:** the whole heading is the link. On hover it
  underlines, and a grey `#` glyph fades in and rises 4px to the right of
  the text over 300ms.

## footer

- A gradient rule, then `footer-top` padding, a `content-max` inner width,
  and link columns in a 3-column grid (2 columns below `xs`). It stacks
  below 960px.
- **Left:** the name line in `text-strong` at 18px, a one-line bio in
  `caption` and `text-subtle`, 20px social icons, and a 12px copyright
  line.
- **Right:** column titles in `text-strong`, and links in `text-muted` that
  turn `text-strong` on hover.
