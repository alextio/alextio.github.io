# Motion

Choreography behind the `motion` tokens in `DESIGN.md`.

## Keyframes

| Name | Definition | Use |
| ---- | ---------- | --- |
| `fade-in-bottom` | `translateY(50px)`, opacity 0, `blur(16px)` → `none`, 1, `none`; `backwards` fill, so no filter lingers after it ends (iOS Safari can leave text blurry) | Hero entrance; page-transition **enter** (`motion.enter`); home writing scroll reveal (`motion.scroll-reveal`) |
| `text-blur-out` | `blur(0)` → `blur(12px) opacity(0)` | Page-transition **exit** (`motion.exit`) |

## Stagger

- Hero entrance staggers phrase by phrase: avatar 0s, "Hi," 0.2s, "I'm Alex." 0.3s, "Former English teacher." 0.45s, "Aspiring Infra Engineer." 0.55s, the "Say hi" line 0.7s, then the GitHub and LinkedIn links at 0.85s and 0.95s. Phrases are `inline-block` spans so they can translate.
- On `/blog`, the label enters first and the list 0.15s later.
- The home writing section has no page-load entrance; it reveals on
  scroll (below).

## Scroll reveal

Home writing section only (`WritingSection.astro`).

- An inline script runs while the page parses. If `IntersectionObserver`
  exists and motion isn't reduced, it sets `data-reveal="pending"` on
  `#blog` and marks the header row's children and each `<li>` as reveal
  items; CSS hides them (opacity 0) only in that state.
- When the section comes within the viewport (`rootMargin: 0 0 -15% 0`),
  it switches to `data-reveal="run"`: the header first, then rows 80ms
  apart, each playing `fade-in-bottom` for 600ms (`motion.scroll-reveal`,
  the `motion.enter` easing). The observer then disconnects, so it plays
  once per page load; scrolling away and back does nothing.
- Already in view on load (short screens, a `#blog` link): it reveals
  immediately.
- No JS, or `prefers-reduced-motion: reduce`: nothing is hidden and
  nothing animates.

## Page transitions

- Astro's `<ClientRouter fallback="swap">` with a custom
  `transition:animate` pair. The new page enters after the old one exits
  (delay = 0.45s + stagger).
- A thin accent-gradient loading bar shows during navigation.
- All links prefetch on load.

## Hover and popovers

- **Springy hover** (`motion.springy`, 0.5–0.8s) is used for the hero
  social links, the "See all" link, the post-row title underline and the
  post-row thumbnail zoom.
- **Popovers** (`motion.popover`) slide 6px in from the side they're
  anchored to.
- **Post-row hover:** the thumbnail scales to 1.08 (700ms springy) and
  fully saturates; the title turns `primary-soft` and its underline draws
  in left to right (600ms springy). Text doesn't move. Project cards
  still zoom with `motion.image-zoom`.

## Dock magnification

- A spring with `mass 0.1, stiffness 150, damping 12`.
- Items widen from 48px to 60px as the pointer gets within 280px.
- There's no magnification on mobile.

## Reduced motion

- Wrap transforms and blurs in `@media (prefers-reduced-motion: no-preference)`,
  or make durations near-instant under `reduce`, as `BlogCard.astro` and
  the hero social links do (they also drop their scale and rotation).
  The post-row underline still shows under `reduce`, just without the
  draw-in. The home scroll reveal is skipped entirely.
