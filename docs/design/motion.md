# Motion

Choreography behind the `motion` tokens in `DESIGN.md`.

## Keyframes

| Name | Definition | Use |
| ---- | ---------- | --- |
| `fade-in-bottom` | `translateY(50px)`, opacity 0, `blur(16px)` → `0`, 1, `blur(0)` | Hero entrance; page-transition **enter** (`motion.enter`) |
| `text-blur-out` | `blur(0)` → `blur(12px) opacity(0)` | Page-transition **exit** (`motion.exit`) |

## Stagger

- Hero children are 0.2s apart (avatar, `h1` at 0.2s, text at 0.4s).
- On home, the section header row (label + "See all") enters at 0.3s and
  the list at 0.4s. On `/blog`, the label enters first and the list
  0.15s later.

## Page transitions

- Astro's `<ClientRouter fallback="swap">` with a custom
  `transition:animate` pair. The new page enters after the old one exits
  (delay = 0.45s + stagger).
- A thin accent-gradient loading bar shows during navigation.
- All links prefetch on load.

## Hover and popovers

- **Springy hover** (`motion.springy`, 0.5–0.8s) is used for the hero
  social links, the "See all" link and post-row text.
- **Popovers** (`motion.popover`) slide 6px in from the side they're
  anchored to.
- **Post-row hover:** the thumbnail scales to 1.06 and fully saturates
  (`motion.image-zoom`); the title and description slide 6px right, the
  description 30ms behind.

## Dock magnification

- A spring with `mass 0.1, stiffness 150, damping 12`.
- Items widen from 48px to 60px as the pointer gets within 280px.
- There's no magnification on mobile.

## Reduced motion

- Wrap transforms and blurs in `@media (prefers-reduced-motion: no-preference)`,
  or make durations near-instant under `reduce`, as `BlogCard.astro` and
  the hero social links do (they also drop their scale, slide and
  rotation).
