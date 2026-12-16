# Effects

How `DESIGN.md`'s depth-from-light rule is built. There are no surface
shadows; everything here is blur, gradients and masks.

## Ray lights

- Absolutely positioned, very wide rounded bars (about 1200 × 130–490px),
  rotated −20° to 40°, at `blur(48px)` and 25–100% opacity.
- A radial gradient from `hsl(138 57% 69%)` (mint) to
  `hsla(216 57% 45% / .5)` (blue).
- They sit behind the hero only.

## Top overlay

- A fixed band `top-overlay` tall at the top of the viewport.
- A 2px dotted radial pattern in `#0d0d12` with
  `backdrop-filter: blur(5px)`, masked to fade out downward, so content
  dims as it scrolls under it.
- It's `z-30`. The nav dock is `z-10`, and so is its view-transition group.

## Image loading

- A 20px-wide copy of the image is the background at `blur(36px)`. When the
  image loads, the blur goes to 0 and the image fades in
  (`motion.image-load`).

## Ambient mode

- For the article hero image: a 105%-size copy of the image sits behind it
  at `blur(64px)` and 25% opacity, as a glow.

## Accent gradient

- `linear-gradient(90deg, accent-1, accent-2)`, for gradient text and the
  page-loading bar (at 50% opacity).
- The availability dot glows with `drop-shadow(0 0 8px status-glow)`.
