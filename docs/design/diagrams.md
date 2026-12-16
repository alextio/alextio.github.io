# Isometric diagrams

Animated isometric SVG diagrams for explaining how a system works: boxes
on a floor, cables between them, and packets that travel the cables. The
technique comes from kubelearn (MIT, see Inspiration in `DESIGN.md`), and
it's redrawn here in this site's zinc and emerald. Tokens: `colors.iso.*`,
`colors.flow.*`, `spacing.iso-*`, `motion.packet-travel`,
`motion.marker-pulse`, `motion.diagram-zoom`, `motion.level-enter`.

## Projection

Everything is plain SVG built from one function. Ground x runs to the lower
right, y to the lower left, and z points up. `s` is `spacing.iso-unit`.

```ts
const C30 = Math.cos(Math.PI / 6)
const iso = (x: number, y: number, z: number, s: number): [number, number] =>
  [(x - y) * C30 * s, (x + y) * 0.5 * s - z * s]
```

- Use no 3D library and no canvas: the output is static SVG markup.
- Place objects in ground units, never in pixels, so a whole diagram
  rescales by changing `s`.

## Boxes and faces

- Every object is built from boxes. `box(x, y, z, w, d, h, s, cls)`
  projects the corners and emits only the 3 visible faces as `<polygon>`s
  with the classes `f-t` (top), `f-l` (left) and `f-r` (right).
- CSS fills the faces, so diagrams follow the theme. The top face is the
  lightest:

  ```css
  .iso polygon, .iso path { stroke: var(--iso-line); stroke-width: 1.15; stroke-linejoin: round; }
  .f-t { fill: var(--iso-top); } .f-l { fill: var(--iso-left); } .f-r { fill: var(--iso-right); }
  .hot .f-t { fill: var(--iso-hot-top); } .hot .f-l { fill: var(--iso-hot-left); } .hot .f-r { fill: var(--iso-hot-right); }
  .hot polygon { stroke: var(--iso-hot-line); }
  ```

- **Details on a face** (labels, LED dots, vent lines) are drawn flat in
  2D, then sheared onto the face with an SVG `matrix()` transform. For the
  top face at origin `o = iso(x, y, z, s)`:
  `matrix(C30*s, .5*s, -C30*s, .5*s, o[0], o[1])`. Details use
  `colors.iso.detail` (`iso.hot-detail` on hot faces) and
  `vector-effect: non-scaling-stroke` at `spacing.iso-detail-stroke`.
- **Cylinders** (storage) are an elliptical arc side plus an `<ellipse>`
  top, with `rx = 1.2247·r·s` and `ry = 0.7071·r·s`.
- **Containers** are a box at 16% fill opacity (`.glass`) drawn last,
  around what they hold, with the hidden back edges as dashed lines at 55%
  opacity.
- Draw back to front (far objects first); there's no other depth sorting.
- Keep icons simple: 1–3 stacked boxes and a label on the top face.

## Scene

- **Floor:** a thin slab (`iso.floor` top) with a faint grid of lines every
  4 ground units in `iso.grid`, and the floor's name in small mono text on
  its top face.
- **Cables:** L-shaped routes along grid lines, 1.5px, in `iso.line`. Mark
  the corners where cables branch with a small circle.
- **Labels:** an object's name and sub-label sit beside it in screen space,
  not on a face. Use the sans family for the name and mono for the sub,
  with a `background`-colored stroke behind the text
  (`paint-order: stroke`) so it stays readable over cables.
- Fit the `viewBox` to what was drawn (`getBBox()` plus padding) for
  standalone icons.

## States

States are classes on an object's group, never separate art:

| State | Look |
| ----- | ---- |
| Normal | `iso.top` / `left` / `right` faces |
| Focus (`hot`) | the emerald `iso.hot-*` faces and `hot-line` outline |
| Other / inactive | dimmed to 38% opacity |
| Creating | 25% fill opacity, dashed 3 3 outline, slow blink (2.4s) |
| Removing | 45% opacity, dashed outline in `flow.error` |

## Animation

- **Packets:** a 9px circle in a `colors.flow.*` color, with a 2px
  `background` stroke, moves along a cable route.
  - A `requestAnimationFrame` loop places it with a helper that returns
    the point at fraction `t` of a polyline.
  - Its speed is fixed at 0.2px per ms, so long routes take longer. Clamp
    every trip to between 800ms (`motion.packet-travel`) and 3s.
- **Trail:** while a packet travels, its cable lights up behind it in the
  packet's color: a path with `pathLength="1"` going from
  `stroke-dashoffset: 1` to `0`, 2.2px wide.
- **Pulse:** an event on one object shows as two 16px rings in the flow
  color, scaling from 0.4 to 1.6 and fading out (`motion.marker-pulse`),
  the second one half a cycle behind.
- **Flow colors:** `request` (emerald) for calls, `data` (teal) for reads
  and writes, `control` (amber) for decisions, `error` (red) for drops and
  failures.
- **Captions:** one line under the diagram names the current step
  (`diagram-caption`), with a colored dot matching the packet. It
  cross-fades with a 4px rise.
- **Zoom:** to go inside an object, transition the camera `<g>`'s
  `transform` (`motion.diagram-zoom`), fade unfocused objects to 0, and
  scale the inner level in from 0.68 (`motion.level-enter`).
- **Loops** pause when the diagram is offscreen (`IntersectionObserver`).

## Astro and accessibility

- Render the SVG at build time in an `.astro` component. Ship a small
  client script only for packets, trails and captions.
- The SVG is `aria-hidden="true"`. The caption or the surrounding text
  says what happens.
- Under `prefers-reduced-motion: reduce`, show the final state: no packet,
  no pulse, and every trail drawn. Wrap the CSS animations in
  `prefers-reduced-motion: no-preference`.
