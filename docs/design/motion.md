# Motion

Choreography behind the `motion` tokens in `DESIGN.md`.

## Keyframes

| Name | Definition | Use |
| ---- | ---------- | --- |
| `fade-in-bottom` | `translateY(50px)`, opacity 0, `blur(16px)` → `0`, 1, `blur(0)` | Hero entrance; page-transition **enter** (`motion.enter`) |
| `text-blur-out` | `blur(0)` → `blur(12px) opacity(0)` | Page-transition **exit** (`motion.exit`) |

## Stagger

- In section headers, each element starts 0.05s after the previous one
  (pill → title → description).
- Lists start 0.2s after the header.
- Hero children are 0.2s apart.

## Page transitions

- Astro's `<ClientRouter fallback="swap">` with a custom
  `transition:animate` pair. The new page enters after the old one exits
  (delay = 0.45s + stagger).
- A thin accent-gradient loading bar shows during navigation.
- All links prefetch on load.

## Hover and popovers

- **Springy hover** (`motion.springy`, 0.6–0.8s) is used for the fancy
  link.
- **Popovers** (`motion.popover`) slide 6px in from the side they're
  anchored to.
- **Card hover:** the image scales to 105% (`motion.image-zoom`), and the
  "Read more" arrow moves 4px further right over 300ms.

## Dock magnification

- A spring with `mass 0.1, stiffness 150, damping 12`.
- Items widen from 48px to 60px as the pointer gets within 280px.
- There's no magnification on mobile.

## Reduced motion

- Wrap transforms and blurs in `@media (prefers-reduced-motion: no-preference)`,
  or make durations near-instant under `reduce`, as `FancyLink.astro`
  already does.
