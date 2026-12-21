import { expect, type Locator, type Page } from '@playwright/test';

/**
 * The sample post at `src/content/blog/hello-world.md` (slug/id: `hello-world`),
 * with the hero image served from `public/blog/sample-hero.jpg`.
 */
export const SAMPLE_POST = {
  id: 'hello-world',
  title: 'Hello, World',
  description: 'A first placeholder post to try out the new blog card and post layout.',
  // pubDate: 2026-01-15 (rendered date may shift by a day depending on TZ)
  dateRegex: /Jan(uary)?\.? 1[45],? 2026/,
  heroImage: '/blog/sample-hero.jpg',
  tags: ['meta', 'astro'],
  // The body is well under 200 words, so the row shows "1 min read".
  readingMinutes: 1,
  // body must contain `## Why this blog` and `### What to expect`
  h2: { text: 'Why this blog', id: 'why-this-blog' },
  h3: { text: 'What to expect', id: 'what-to-expect' },
} as const;

/** Computed-color values from DESIGN.md tokens, as Chromium reports them. */
export const COLORS = {
  white: 'rgb(255, 255, 255)',
  muted: 'rgb(161, 161, 170)', // text-muted #a1a1aa
  subtle: 'rgb(113, 113, 122)', // text-subtle #71717a
  primary: 'rgb(56, 189, 248)', // #38bdf8
  primarySoft: 'rgb(125, 211, 252)', // #7dd3fc
  sky500: 'rgb(14, 165, 233)', // #0ea5e9, start of the accent gradient
  divider: 'rgb(24, 24, 27)', // #18181b
  thumbBg: 'rgb(17, 17, 20)', // #111114
} as const;

export const isTransparent = (c: string) =>
  c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);

/** Resolve once every running animation/transition on the page (e.g. `.enter`) has finished. */
export async function settle(page: Page) {
  await page.evaluate(() => Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined))));
}

/**
 * Combined transform of an element: its own `transform` plus the separate
 * `scale`/`translate`/`rotate` properties (Tailwind v4 uses those).
 */
export async function effectiveTransform(loc: Locator) {
  return loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    let scale = 1;
    let tx = 0;
    let rotateDeg = 0;
    if (cs.transform && cs.transform !== 'none') {
      const m = new DOMMatrixReadOnly(cs.transform);
      scale *= Math.hypot(m.a, m.b);
      tx += m.e;
      rotateDeg += (Math.atan2(m.b, m.a) * 180) / Math.PI;
    }
    if (cs.scale && cs.scale !== 'none') scale *= parseFloat(cs.scale.split(' ')[0]);
    if (cs.translate && cs.translate !== 'none') tx += parseFloat(cs.translate.split(' ')[0]);
    if (cs.rotate && cs.rotate !== 'none') {
      const v = cs.rotate.trim().split(/\s+/).pop()!;
      const n = parseFloat(v);
      rotateDeg += v.endsWith('rad') ? (n * 180) / Math.PI : v.endsWith('turn') ? n * 360 : n;
    }
    return { scale, tx, rotateDeg };
  });
}

/** Longest `transition-duration` on the element, in seconds. */
export async function maxTransitionSeconds(loc: Locator) {
  return loc.evaluate((el) =>
    Math.max(
      0,
      ...getComputedStyle(el)
        .transitionDuration.split(',')
        .map((d) => (d.trim().endsWith('ms') ? parseFloat(d) / 1000 : parseFloat(d))),
    ),
  );
}

/** Move keyboard focus onto `target` by pressing Tab, so `:focus-visible` matches. */
export async function tabTo(page: Page, target: Locator, maxTabs = 40) {
  await page.mouse.move(0, 0);
  for (let i = 0; i < maxTabs; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('could not reach target with Tab');
}

/** The single post row link for SAMPLE_POST inside `scope`. */
export const rowLink = (scope: Page | Locator): Locator => scope.locator(`a[href="/blog/${SAMPLE_POST.id}"]`);

/**
 * The title heading (h2 on /blog, h3 on home) of a row. Use this rather than `getByText`, which
 * would match the inner underline span once the title text is wrapped in one.
 */
export const rowTitle = (row: Locator): Locator => row.getByRole('heading', { name: SAMPLE_POST.title, exact: true });

/** The row's description paragraph. */
export const rowDesc = (row: Locator): Locator => row.getByText(SAMPLE_POST.description, { exact: true });

/**
 * The title's underline: the element inside the title heading that holds the title text and
 * paints a `linear-gradient` background (the line is drawn by growing `background-size`).
 * Returns `null` when there is no such element.
 */
export async function titleUnderline(row: Locator) {
  return rowTitle(row).evaluate((h) => {
    const el = (Array.from(h.querySelectorAll('*')) as HTMLElement[]).find(
      (e) => getComputedStyle(e).backgroundImage.includes('linear-gradient') && e.textContent!.trim() === h.textContent!.trim(),
    );
    if (!el) return null;
    const cs = getComputedStyle(el);
    const names = cs.transitionProperty.split(',').map((x) => x.trim());
    const durs = cs.transitionDuration.split(',').map((x) => x.trim());
    const easings = cs.transitionTimingFunction.split(/,(?![^(]*\))/).map((x) => x.trim());
    const i = names.findIndex((n) => n === 'background-size' || n === 'all' || n === 'background');
    const toSec = (d: string) => (d.endsWith('ms') ? parseFloat(d) / 1000 : parseFloat(d));
    return {
      tag: el.tagName,
      backgroundImage: cs.backgroundImage,
      backgroundSize: cs.backgroundSize,
      backgroundRepeat: cs.backgroundRepeat,
      backgroundPosition: cs.backgroundPosition,
      color: cs.color,
      paddingBottom: parseFloat(cs.paddingBottom),
      /** Transition of background-size, or null when it isn't transitioned. */
      sizeTransition: i < 0 ? null : { seconds: toSec(durs[i % durs.length]), easing: easings[i % easings.length] },
    };
  });
}

/**
 * Samples an element's horizontal + vertical offset from `translate`/`transform` for `ms`
 * milliseconds and returns the largest absolute value seen (0 when it never moves).
 */
export async function maxOffsetDuring(loc: Locator, ms = 900) {
  return loc.evaluate(
    (el, ms) =>
      new Promise<number>((resolve) => {
        let max = 0;
        const end = performance.now() + ms;
        const tick = () => {
          const cs = getComputedStyle(el);
          if (cs.translate && cs.translate !== 'none') {
            for (const v of cs.translate.split(' ')) max = Math.max(max, Math.abs(parseFloat(v)));
          }
          if (cs.transform && cs.transform !== 'none') {
            const m = new DOMMatrixReadOnly(cs.transform);
            max = Math.max(max, Math.abs(m.e), Math.abs(m.f));
          }
          if (performance.now() < end) requestAnimationFrame(tick);
          else resolve(max);
        };
        tick();
      }),
    ms,
  );
}

/**
 * Reveal state of an element: its opacity multiplied by every ancestor's (so hiding a wrapper
 * counts), and whether it or any ancestor is still offset/scaled by a transform or blurred.
 */
export async function revealState(loc: Locator) {
  return loc.evaluate((el) => {
    let opacity = 1;
    let transformed = false;
    let blurred = false;
    for (let n: Element | null = el; n; n = n.parentElement) {
      const cs = getComputedStyle(n);
      opacity *= parseFloat(cs.opacity);
      if (cs.transform && cs.transform !== 'none') {
        const m = new DOMMatrixReadOnly(cs.transform);
        if (Math.abs(m.e) > 0.5 || Math.abs(m.f) > 0.5 || Math.abs(m.a - 1) > 0.001 || Math.abs(m.d - 1) > 0.001)
          transformed = true;
      }
      if (cs.translate && cs.translate !== 'none' && cs.translate.split(' ').some((v) => Math.abs(parseFloat(v)) > 0.5))
        transformed = true;
      if (cs.scale && cs.scale !== 'none' && cs.scale.split(' ').some((v) => Math.abs(parseFloat(v) - 1) > 0.001))
        transformed = true;
      const blur = /blur\(([\d.]+)px\)/.exec(cs.filter);
      if (blur && parseFloat(blur[1]) > 0.1) blurred = true;
    }
    return { opacity: Math.round(opacity * 1000) / 1000, transformed, blurred };
  });
}

/**
 * The thumbnail box of a row: the nearest ancestor of the row's <img> (inside the link)
 * that clips overflow. Returns its geometry and styles.
 */
export async function thumbnailInfo(row: Locator) {
  return row.locator('img').evaluate((img) => {
    let p = img.parentElement;
    while (p && p.tagName !== 'A') {
      const cs = getComputedStyle(p);
      if (['hidden', 'clip'].includes(cs.overflow) || ['hidden', 'clip'].includes(cs.overflowX)) {
        const r = p.getBoundingClientRect();
        return {
          found: true,
          width: r.width,
          height: r.height,
          x: r.x,
          radius: cs.borderTopLeftRadius,
          boxShadow: cs.boxShadow,
          bg: cs.backgroundColor,
        };
      }
      p = p.parentElement;
    }
    return { found: false, width: 0, height: 0, x: 0, radius: '', boxShadow: '', bg: '' };
  });
}

/** Computed styles of a row's parts, used to check home rows match /blog rows. */
export async function rowStyles(row: Locator) {
  const pick = (loc: Locator) =>
    loc.evaluate((el) => {
      const cs = getComputedStyle(el);
      return [
        cs.fontFamily,
        cs.fontSize,
        cs.fontWeight,
        cs.lineHeight,
        cs.letterSpacing,
        cs.color,
        cs.webkitLineClamp || cs.getPropertyValue('line-clamp'),
      ].join('|');
    });
  const link = await row.evaluate((el) => {
    const cs = getComputedStyle(el);
    return [cs.display, cs.alignItems, cs.columnGap, cs.paddingTop, cs.paddingBottom].join('|');
  });
  return {
    link,
    thumb: await thumbnailInfo(row).then(({ width, height, radius, boxShadow, bg }) => ({ width, height, radius, boxShadow, bg })),
    meta: await pick(row.locator('time').locator('xpath=..')),
    title: await pick(rowTitle(row)),
    description: await pick(row.getByText(SAMPLE_POST.description, { exact: true })),
  };
}

/**
 * Checks the post list `ul`: a single column, and a 1px divider-colored border only
 * between items. Clones the first <li> so there are at least 3 items to inspect.
 */
export async function listDividerInfo(list: Locator) {
  return list.evaluate((ul) => {
    const first = ul.querySelector(':scope > li')!;
    ul.append(first.cloneNode(true), first.cloneNode(true));
    const items = Array.from(ul.querySelectorAll(':scope > li')) as HTMLElement[];
    const ulRect = ul.getBoundingClientRect();

    /** Border on one side of an li, or of its single direct link child. */
    const edge = (li: HTMLElement, side: 'Top' | 'Bottom') => {
      for (const el of [li, li.querySelector(':scope > a')]) {
        if (!el) continue;
        const cs = getComputedStyle(el);
        const w = parseFloat(cs.getPropertyValue(`border-${side.toLowerCase()}-width`));
        const style = cs.getPropertyValue(`border-${side.toLowerCase()}-style`);
        if (w > 0 && style !== 'none') return { width: w, color: cs.getPropertyValue(`border-${side.toLowerCase()}-color`) };
      }
      return null;
    };
    const ulCs = getComputedStyle(ul);
    const between = items.slice(1).map((li, i) => edge(li, 'Top') ?? edge(items[i], 'Bottom'));
    const result = {
      ulBorderTop: parseFloat(ulCs.borderTopWidth),
      ulBorderBottom: parseFloat(ulCs.borderBottomWidth),
      firstTop: edge(items[0], 'Top'),
      lastBottom: edge(items[items.length - 1], 'Bottom'),
      between,
      // single column: each item spans the list's width and they stack vertically
      fullWidth: items.every((li) => li.getBoundingClientRect().width >= ulRect.width - 1),
      stacked: items.every((li, i) => i === 0 || li.getBoundingClientRect().top >= items[i - 1].getBoundingClientRect().bottom - 1),
    };
    items.slice(1).forEach((li) => li.remove());
    return result;
  });
}

/**
 * Info about a SectionLabel rendered around `heading`: the aria-hidden index element,
 * the shared wrapper's text styles, and whether a 1px gradient rule fills the rest of the row.
 */
export async function sectionLabelInfo(heading: Locator) {
  return heading.evaluate((h) => {
    // The index: an aria-hidden element whose text is "01", in the heading or near it.
    let wrapper: HTMLElement | null = h as HTMLElement;
    let index: HTMLElement | null = null;
    for (let i = 0; i < 3 && wrapper && !index; i++) {
      index =
        (Array.from(wrapper.querySelectorAll('[aria-hidden="true"]')) as HTMLElement[]).find(
          (el) => el.textContent?.trim() === '01',
        ) ?? null;
      if (!index) wrapper = wrapper.parentElement;
    }
    if (!index || !wrapper) return null;
    const ics = getComputedStyle(index);
    const hcs = getComputedStyle(h);
    const hRect = h.getBoundingClientRect();
    const iRect = index.getBoundingClientRect();

    // Look for a 1px-tall gradient rule (element or ::before/::after) that grows to fill the row.
    let rule: { height: number; bg: string; flexGrow: string; width: number } | null = null;
    for (const el of [wrapper, ...Array.from(wrapper.querySelectorAll('*'))] as HTMLElement[]) {
      for (const pseudo of [null, '::before', '::after']) {
        const cs = getComputedStyle(el, pseudo);
        if (pseudo && (cs.content === 'none' || cs.content === 'normal')) continue;
        if (parseFloat(cs.height) === 1 && cs.backgroundImage.includes('linear-gradient')) {
          rule = {
            height: parseFloat(cs.height),
            bg: cs.backgroundImage,
            flexGrow: cs.flexGrow,
            width: pseudo ? parseFloat(cs.width) : el.getBoundingClientRect().width,
          };
        }
      }
    }
    return {
      indexText: index.textContent!.trim(),
      indexColor: ics.color,
      indexLeftOfHeading: iRect.right <= hRect.left + 1,
      heading: {
        text: h.textContent!.trim(),
        fontFamily: hcs.fontFamily,
        fontSize: hcs.fontSize,
        textTransform: hcs.textTransform,
        letterSpacing: hcs.letterSpacing,
        color: hcs.color,
      },
      wrapperWidth: wrapper.getBoundingClientRect().width,
      rule,
    };
  });
}

/** Springy easing token (`--ease-springy`) as Chromium serializes it. */
export const EASE_SPRINGY = 'cubic-bezier(0.23, 1, 0.32, 1)';
/** Entrance easing token (`motion.enter` / `--ease-enter`). */
export const EASE_ENTER = 'cubic-bezier(0.39, 0.575, 0.565, 1)';

/**
 * Hover (or keyboard-focus) a post row and check the row hover contract shared by home and /blog:
 * title turns primary-soft and draws its underline (background-size 0% 1px -> 100% 1px), the
 * thumbnail scales to 1.08 and saturates, and neither title nor description moves.
 */
export async function expectRowHoverContract(page: Page, row: Locator, via: 'hover' | 'focus' = 'hover') {
  const title = rowTitle(row);
  const desc = rowDesc(row);
  const img = row.locator('img');

  await page.mouse.move(0, 0);
  await row.scrollIntoViewIfNeeded();
  await settle(page);
  const rest = await titleUnderline(row);
  expect(rest, 'title text is wrapped in an element with a linear-gradient underline').not.toBeNull();
  expect(rest!.backgroundSize).toBe('0% 1px');

  if (via === 'hover') await row.hover();
  else await tabTo(page, row);

  // Text never moves while the hover transitions run.
  const [titleMax, descMax] = await Promise.all([maxOffsetDuring(title), maxOffsetDuring(desc)]);
  expect(titleMax, 'title must not translate on hover/focus').toBe(0);
  expect(descMax, 'description must not translate on hover/focus').toBe(0);

  await expect.poll(() => title.evaluate((el) => getComputedStyle(el).color), { timeout: 3000 }).toBe(COLORS.primarySoft);
  await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 3000 }).toBe('100% 1px');
  await expect.poll(async () => (await effectiveTransform(img)).scale, { timeout: 3000 }).toBeCloseTo(1.08, 2);
  await expect.poll(() => img.evaluate((el) => getComputedStyle(el).filter), { timeout: 3000 }).toBe('saturate(1)');
}
