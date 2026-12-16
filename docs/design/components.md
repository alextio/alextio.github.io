# Components

Behavior the component tokens in `DESIGN.md` can't express. Static values
(colors, type, radius, padding) live in the tokens; this file says how each
component moves and composes. Token names in backticks refer to
`DESIGN.md`.

## section-pill

- A 16px icon plus the label.
- Heading levels: on the home page the pill is `h2` and the title is `h3`;
  on a section's own page they're `h1` and `h2`.
- Implemented as `src/components/SectionHeader.astro`.

## status-pill

- Has a `border-pill` border at 75% and holds the 12px glowing `status`
  dot, which has a ping halo.

## fancy-link

- At rest it's an outlined pill: a 1px ring drawn with `box-shadow` plus a
  4px transparent border.
- On hover, a circle grows from the center (20px → 220px) and fills it,
  the colors invert, the radius goes to `xl`, the text shifts 12px right,
  and the arrow moves from the right side to the left (`motion.springy`).
- On active it scales to 0.95.
- Implemented as `src/components/FancyLink.astro`.

## read-more-link

- An arrow follows the text and moves 4px further right on card hover.
- It has a **dotted underline**: a 1.25px dashed line (2px dash, 1px gap)
  at `bottom: -5px` that grows from 0 to full width
  (`motion.link-underline`). The line is `rgba(255,255,255,.75)` by
  default; set `--dot-color` to change it.

## cards

Project and blog cards.

- The whole card is a single `<a class="group">` with no background,
  border or shadow. Hovering anywhere zooms the image (`motion.image-zoom`)
  and animates the read-more link.
- Image ratios: `aspect-[1.75]` for projects, `aspect-[2] md:aspect-[1.5]`
  for blog thumbnails, and `aspect-[2.5] xs:aspect-[3.25]` for article
  banners.
- Blog rows: a 216px thumbnail beside the text (`gap-8`), stacking below
  `md`.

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

- A floating pill, `dock-offset` from the bottom, with a `shark-950`
  border.
- Items are 20px icons. The active route shows the `nav-active-dot` 3px
  below its icon.
- Items magnify as the pointer nears: see `@docs/design/motion.md#dock-magnification`.
- **Tooltip:** a shared label rides above the dock, anchored to it with CSS
  anchor positioning. It's black at 50% opacity with
  `backdrop-filter: blur(12px)`, and it slides between labels with a 4px
  blur cross-fade (`motion.tooltip-slide`). It's hidden below 480px.
- The dock persists across page navigation (`transition:persist`).

## keycap

- 3D keyboard keys hold the social icons, with 36px icons (24px below
  640px). The key itself shrinks to 3rem below 640px.
- Depth comes from four stacked `shark-950` offset shadows (0.15rem steps).
- The board is tilted (`rotateY(.05turn) rotateX(-.1turn)`).
- The wider `keycap-cta` ("Explore more") draws a 1.5px underline across
  70% of its width on hover.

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
