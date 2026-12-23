import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  COLORS,
  EASE_ENTER,
  EASE_SPRINGY,
  SAMPLE_POST,
  effectiveTransform,
  expectRowHoverContract,
  isTransparent,
  listDividerInfo,
  maxTransitionSeconds,
  rowLink,
  rowStyles,
  rowTitle,
  revealState,
  sectionLabelInfo,
  settle,
  tabTo,
  thumbnailInfo,
  titleUnderline,
} from './fixtures';

const hero = (page: Page): Locator => page.locator('main section.hero');
const blogSection = (page: Page): Locator => page.locator('main section#blog');
const writingHeading = (page: Page): Locator =>
  blogSection(page).getByRole('heading', { level: 2, name: 'Writing', exact: true });
const rowItems = (page: Page): Locator => blogSection(page).locator('ul:not(a ul) > li');

/**
 * The writing section's header row: the nearest flex wrapper of the h2 that doesn't contain the
 * list. Marked with `data-test-header-row` so it can be used as a locator.
 */
async function headerRow(page: Page): Promise<Locator> {
  await writingHeading(page).evaluate((h) => {
    const ul = h.closest('section')!.querySelector('ul');
    let n = h.parentElement;
    while (n && n.tagName !== 'SECTION') {
      if (!n.contains(ul) && getComputedStyle(n).display === 'flex') {
        n.setAttribute('data-test-header-row', '');
        return;
      }
      n = n.parentElement;
    }
    throw new Error('no header row');
  });
  return blogSection(page).locator('[data-test-header-row]');
}

/** Scroll the writing section into view and wait until its scroll reveal has finished. */
async function revealWriting(page: Page) {
  await blogSection(page).scrollIntoViewIfNeeded();
  await expect.poll(async () => (await revealState(rowItems(page).first())).opacity, { timeout: 3000 }).toBe(1);
  await settle(page);
}

type SeenAnimation = { start: number; duration: number; easing: string; from: Record<string, unknown> };

const SOCIALS = [
  { name: 'GitHub', href: 'https://github.com/alextio' },
  { name: 'LinkedIn', href: 'https://linkedin.com/in/alextio' },
] as const;

const socialLink = (page: Page, name: string): Locator => hero(page).getByRole('link', { name, exact: true });
const socialLabel = (page: Page, name: string): Locator => socialLink(page, name).getByText(name, { exact: true });
const socialIcon = (page: Page, name: string): Locator => socialLink(page, name).locator('svg');

/** Horizontal scale of the label's ::after underline (from `transform` and/or the `scale` property). */
const underlineScaleX = (loc: Locator) =>
  loc.evaluate((el) => {
    const cs = getComputedStyle(el, '::after');
    if (cs.content === 'none' || cs.content === 'normal') return null;
    let sx = 1;
    if (cs.transform && cs.transform !== 'none') sx *= new DOMMatrixReadOnly(cs.transform).a;
    if (cs.scale && cs.scale !== 'none') sx *= parseFloat(cs.scale.split(' ')[0]);
    return Math.round(sx * 100) / 100;
  });

test.describe('home page — hero', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await settle(page);
  });

  test('keeps the avatar, the "Hi, I\'m Alex." h1 with gradient "Alex", and the subtitle', async ({ page }) => {
    const h = hero(page);
    await expect(h.locator('img[src="/profile.jpg"]')).toHaveCount(1);
    await expect(h.getByRole('heading', { level: 1 })).toHaveText("Hi, I'm Alex.");
    await expect(h.locator('h1 .text-accent-gradient')).toHaveText('Alex');
    await expect(h.getByText('Former English teacher. Aspiring Infra Engineer.', { exact: true })).toBeVisible();
  });

  test('has no ray lights background effect', async ({ page }) => {
    await expect(page.locator('.ray-lights')).toHaveCount(0);
    await expect(page.locator('.ray')).toHaveCount(0);
  });

  test('has no keycap social links', async ({ page }) => {
    await expect(page.locator('.key, .key-position, .keyboard')).toHaveCount(0);
  });

  test('no longer mentions the Kubernetes cluster', async ({ page }) => {
    await expect(page.locator('main')).not.toContainText(/kubernetes/i);
  });

  test('shows one "Say hi on GitHub or LinkedIn." paragraph: 14px, muted, weight 300', async ({ page }) => {
    const p = hero(page).locator('p').filter({ hasText: /^\s*Say hi on/ });
    await expect(p).toHaveCount(1);
    await expect(p).toHaveText('Say hi on GitHub or LinkedIn.');
    await expect(p).toBeVisible();
    const s = await p.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { size: cs.fontSize, color: cs.color, weight: cs.fontWeight };
    });
    expect(s).toEqual({ size: '14px', color: COLORS.muted, weight: '300' });
    // Both social links live inside this paragraph.
    await expect(p.getByRole('link')).toHaveCount(2);
  });

  for (const { name, href } of SOCIALS) {
    test(`${name} link: href, new tab with noopener noreferrer, exact accessible name`, async ({ page }) => {
      const link = socialLink(page, name);
      await expect(link).toHaveCount(1);
      await expect(link).toHaveAttribute('href', href);
      await expect(link).toHaveAttribute('target', '_blank');
      const rel = ((await link.getAttribute('rel')) ?? '').split(/\s+/);
      expect(rel).toEqual(expect.arrayContaining(['noopener', 'noreferrer']));
    });

    test(`${name} link: inline-flex, gap 5px, weight 400, 13px aria-hidden icon before the label, no arrow`, async ({
      page,
    }) => {
      const link = socialLink(page, name);
      const s = await link.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { display: cs.display, gap: cs.columnGap, weight: cs.fontWeight };
      });
      expect(s).toEqual({ display: 'inline-flex', gap: '5px', weight: '400' });

      const icon = socialIcon(page, name);
      await expect(icon).toHaveCount(1);
      await expect(icon).toHaveAttribute('aria-hidden', 'true');
      const iconBox = (await icon.boundingBox())!;
      expect(Math.round(iconBox.width)).toBe(13);
      expect(Math.round(iconBox.height)).toBe(13);

      const label = socialLabel(page, name);
      expect(await label.evaluate((el) => el.tagName)).toBe('SPAN');
      const labelBox = (await label.boundingBox())!;
      expect(iconBox.x + iconBox.width).toBeLessThanOrEqual(labelBox.x + 1);

      await expect(link).not.toContainText('↗');
    });

    test(`${name} link: icon and label are white at rest; label carries the gradient clipped to text`, async ({
      page,
    }) => {
      await page.mouse.move(0, 0);
      expect(await socialIcon(page, name).evaluate((el) => getComputedStyle(el).color)).toBe(COLORS.white);
      const label = await socialLabel(page, name).evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          color: cs.color,
          bg: cs.backgroundImage,
          clip: cs.backgroundClip || cs.getPropertyValue('-webkit-background-clip'),
          webkitClip: cs.getPropertyValue('-webkit-background-clip'),
        };
      });
      expect(label.color).toBe(COLORS.white);
      expect(label.bg).toContain('linear-gradient');
      expect(label.bg).toContain(COLORS.sky500);
      expect(label.bg).toContain('rgb(103, 232, 249)'); // #67e8f9
      expect([label.clip, label.webkitClip]).toContain('text');
      // Underline is drawn but collapsed at rest.
      expect(await underlineScaleX(socialLabel(page, name))).toBe(0);
    });

    test(`${name} link hover: label goes transparent over the gradient, underline draws in, icon turns sky and rotates -8deg`, async ({
      page,
    }) => {
      const label = socialLabel(page, name);
      const icon = socialIcon(page, name);
      await page.mouse.move(0, 0);
      await socialLink(page, name).hover();

      await expect.poll(async () => isTransparent(await label.evaluate((el) => getComputedStyle(el).color)), {
        timeout: 3000,
      }).toBe(true);
      expect(await label.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('linear-gradient');
      await expect.poll(() => underlineScaleX(label), { timeout: 3000 }).toBe(1);
      await expect.poll(() => icon.evaluate((el) => getComputedStyle(el).color), { timeout: 3000 }).toBe(COLORS.sky500);
      await expect.poll(async () => Math.round((await effectiveTransform(icon)).rotateDeg), { timeout: 3000 }).toBe(-8);
    });

    test(`${name} link :focus-visible: same treatment as hover`, async ({ page }) => {
      const label = socialLabel(page, name);
      await tabTo(page, socialLink(page, name));
      await expect.poll(async () => isTransparent(await label.evaluate((el) => getComputedStyle(el).color)), {
        timeout: 3000,
      }).toBe(true);
      await expect.poll(() => socialIcon(page, name).evaluate((el) => getComputedStyle(el).color), { timeout: 3000 }).toBe(
        COLORS.sky500,
      );
    });

    test(`${name} link transitions use the slow springy easing`, async ({ page }) => {
      const labelEasing = await socialLabel(page, name).evaluate((el) => getComputedStyle(el).transitionTimingFunction);
      const iconEasing = await socialIcon(page, name).evaluate((el) => getComputedStyle(el).transitionTimingFunction);
      expect(labelEasing).toContain('cubic-bezier(0.23, 1, 0.32, 1)');
      expect(iconEasing).toContain('cubic-bezier(0.23, 1, 0.32, 1)');
      expect(await maxTransitionSeconds(socialIcon(page, name))).toBeGreaterThanOrEqual(0.5);
    });
  }

  test('reduced motion: social icon does not rotate on hover and transitions are effectively instant', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const icon = socialIcon(page, 'GitHub');
    expect(await maxTransitionSeconds(icon)).toBeLessThanOrEqual(0.05);
    expect(await maxTransitionSeconds(socialLabel(page, 'GitHub'))).toBeLessThanOrEqual(0.05);
    await page.mouse.move(0, 0);
    await socialLink(page, 'GitHub').hover();
    await expect.poll(() => icon.evaluate((el) => getComputedStyle(el).color), { timeout: 3000 }).toBe(COLORS.sky500);
    expect(Math.round((await effectiveTransform(icon)).rotateDeg)).toBe(0);
  });
});

test.describe('home page — hero on a touch device', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('entrance leaves no filter or transform behind (iOS Safari can freeze text mid-blur)', async ({ page }) => {
    await page.goto('/');
    const items = hero(page).locator('.enter');
    expect(await items.count()).toBeGreaterThan(0);
    await expect
      .poll(() =>
        items.evaluateAll((els) =>
          els.every((el) => {
            const cs = getComputedStyle(el);
            return cs.filter === 'none' && cs.transform === 'none' && cs.opacity === '1';
          }),
        ),
      )
      .toBe(true);
  });

  test('social links have no hover treatment, so it cannot stick after a tap', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);
    const link = socialLink(page, 'LinkedIn');
    await link.hover();
    expect(await link.evaluate((el) => el.matches(':hover'))).toBe(true);
    await page.waitForTimeout(800); // longer than the 700ms hover transition
    expect(await socialLabel(page, 'LinkedIn').evaluate((el) => getComputedStyle(el).color)).toBe(COLORS.white);
    expect(await underlineScaleX(socialLabel(page, 'LinkedIn'))).toBe(0);
    expect(Math.round((await effectiveTransform(socialIcon(page, 'LinkedIn'))).rotateDeg)).toBe(0);
  });
});

test.describe('home page — between hero and writing', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
  });

  test('no section rule between the hero and #blog', async ({ page }) => {
    const rulesBetween = await page.evaluate(() => {
      const heroEl = document.querySelector('main section.hero')!;
      const blog = document.querySelector('main section#blog')!;
      return Array.from(document.querySelectorAll('.section-rule')).filter(
        (el) =>
          heroEl.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING &&
          el.compareDocumentPosition(blog) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).length;
    });
    expect(rulesBetween).toBe(0);
    // Nothing at all sits between them: #blog directly follows the hero.
    expect(await hero(page).evaluate((el) => el.nextElementSibling?.id)).toBe('blog');
  });

  test('#blog padding: 48px top and 160px bottom at 1280px, 64px scroll margin', async ({ page }) => {
    const s = await blogSection(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { pt: cs.paddingTop, pb: cs.paddingBottom, smt: cs.scrollMarginTop };
    });
    expect(s).toEqual({ pt: '48px', pb: '160px', smt: '64px' });
  });

  test('#blog padding-top is 32px below the sm breakpoint', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    expect(await blogSection(page).evaluate((el) => getComputedStyle(el).paddingTop)).toBe('32px');
  });
});

test.describe('home page — writing section scroll reveal', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
  });

  test('below the fold on load: header row and rows stay hidden (opacity 0) until scrolled into view', async ({
    page,
  }) => {
    await page.goto('/');
    await settle(page);
    // Give any (wrong) load-time reveal time to run.
    await page.waitForTimeout(1000);
    const header = await headerRow(page);
    expect((await revealState(header)).opacity).toBe(0);
    const items = await rowItems(page).all();
    expect(items.length).toBeGreaterThan(0);
    for (const li of items) expect((await revealState(li)).opacity).toBe(0);
  });

  test('scrolling #blog into view reveals the header row and every row: opacity 1, untransformed, sharp', async ({
    page,
  }) => {
    await page.goto('/');
    await settle(page);
    const header = await headerRow(page);
    await blogSection(page).scrollIntoViewIfNeeded();
    for (const loc of [header, ...(await rowItems(page).all())]) {
      await expect
        .poll(() => revealState(loc), { timeout: 3000 })
        .toEqual({ opacity: 1, transformed: false, blurred: false });
    }
  });

  test('reveal animation: fade-in-bottom (up from blurred), 600ms, enter easing; header first, rows 80ms apart', async ({
    page,
  }) => {
    // Render three rows (the site has one real post) by duplicating the <li> in the home HTML.
    await page.route(
      (url) => url.pathname === '/',
      async (route) => {
        const res = await route.fetch();
        const html = await res.text();
        const patched = html.replace(/(<ul\b[^>]*>)(\s*<li\b[\s\S]*?<\/li>)/, (_m, ul, li) => ul + li + li + li);
        await route.fulfill({ response: res, body: patched });
      },
    );
    await page.goto('/');
    await settle(page);
    await expect(rowItems(page)).toHaveCount(3);
    await headerRow(page);

    // Record the first animation seen on each target while scrolling the section into view.
    const seen = await page.evaluate(
      () =>
        new Promise<(SeenAnimation | null)[]>((resolve) => {
          const section = document.querySelector('main section#blog')!;
          const targets = [
            section.querySelector('[data-test-header-row]')!,
            ...Array.from(section.querySelectorAll('ul:not(a ul) > li')),
          ];
          const found: (SeenAnimation | null)[] = targets.map(() => null);
          const deadline = performance.now() + 3000;
          const tick = () => {
            targets.forEach((t, i) => {
              if (found[i]) return;
              const a = t.getAnimations()[0];
              if (!a || a.startTime === null) return;
              const effect = a.effect as KeyframeEffect;
              const timing = effect.getTiming();
              const frames = effect.getKeyframes();
              found[i] = {
                start: Number(a.startTime) + Number(timing.delay ?? 0),
                duration: Number(timing.duration),
                easing: [timing.easing, ...frames.map((f) => f.easing)].join(' '),
                from: frames[0] as unknown as Record<string, unknown>,
              };
            });
            if (found.every(Boolean) || performance.now() > deadline) resolve(found);
            else requestAnimationFrame(tick);
          };
          section.scrollIntoView();
          tick();
        }),
    );

    expect(seen.every(Boolean), 'header row and each row run an animation when revealed').toBe(true);
    const all = seen.map((x) => x!);
    for (const a of all) {
      expect(a.duration).toBe(600);
      expect(a.easing).toContain(EASE_ENTER);
      expect(String(a.from.opacity)).toBe('0');
      expect(String(a.from.filter)).toMatch(/blur\(/);
      expect(String(a.from.transform)).toMatch(/translateY\(|matrix/);
    }
    const [header, ...rows] = all;
    expect(rows[0].start).toBeGreaterThan(header.start);
    // 80ms between rows (±~16ms, one frame).
    for (let i = 1; i < rows.length; i++) expect(Math.abs(rows[i].start - rows[i - 1].start - 80)).toBeLessThanOrEqual(17);
  });

  test('reveals only once: scrolling away and back does not hide or re-animate the rows', async ({ page }) => {
    await page.goto('/');
    await settle(page);
    await revealWriting(page);
    const li = rowItems(page).first();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(400);
    expect((await revealState(li)).opacity).toBe(1);
    await blogSection(page).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    const running = await blogSection(page).evaluate(
      (s) =>
        Array.from(s.querySelectorAll('*'))
          .concat(s)
          .flatMap((el) => el.getAnimations().filter((a) => a.playState === 'running')).length,
    );
    expect(running).toBe(0);
    expect(await revealState(li)).toEqual({ opacity: 1, transformed: false, blurred: false });
  });

  test('already in view on load (anchor link to #blog): rows reveal without further scrolling', async ({ page }) => {
    await page.goto('/#blog');
    const header = await headerRow(page);
    for (const loc of [header, ...(await rowItems(page).all())]) {
      await expect.poll(async () => (await revealState(loc)).opacity, { timeout: 3000 }).toBe(1);
    }
  });

  test('/blog keeps its page-load entrance (no scroll reveal there)', async ({ page }) => {
    await page.goto('/blog');
    const ul = page.locator('main ul:not(a ul)').first();
    expect(await ul.evaluate((el) => el.classList.contains('enter') || !!el.closest('.enter'))).toBe(true);
    await settle(page);
    expect((await revealState(ul.locator('> li').first())).opacity).toBe(1);
  });
});

test.describe('home page — writing section with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
  });

  test('rows and header are visible without scrolling into view, and nothing animates', async ({ page }) => {
    await page.waitForTimeout(300);
    const header = await headerRow(page);
    expect((await revealState(header)).opacity).toBe(1);
    for (const li of await rowItems(page).all()) {
      expect(await revealState(li)).toEqual({ opacity: 1, transformed: false, blurred: false });
    }
    await blogSection(page).scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    const animations = await blogSection(page).evaluate(
      (s) =>
        Array.from(s.querySelectorAll('*'))
          .concat(s)
          .flatMap((el) => el.getAnimations()).length,
    );
    expect(animations).toBe(0);
  });

  test('row hover: thumbnail does not scale; title underline still appears, instantly', async ({ page }) => {
    const row = rowLink(blogSection(page));
    await row.scrollIntoViewIfNeeded();
    const rest = await titleUnderline(row);
    expect(rest).not.toBeNull();
    expect(rest!.sizeTransition === null || rest!.sizeTransition.seconds <= 0.05).toBe(true);
    await page.mouse.move(0, 0);
    await row.hover();
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 1000 }).toBe('100% 1px');
    await page.waitForTimeout(300);
    expect((await effectiveTransform(row.locator('img'))).scale).toBe(1);
  });
});

test.describe('home page — writing section without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('rows and header are visible (opacity 1) without scrolling', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await expect(rowItems(page)).toHaveCount(1);
    // Poll: nothing may keep them hidden (a CSS-only hide would stay at 0 forever without JS).
    for (const loc of [writingHeading(page), ...(await rowItems(page).all())]) {
      await expect.poll(async () => (await revealState(loc)).opacity, { timeout: 2000 }).toBe(1);
    }
  });
});

test.describe('home page — writing section', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await settle(page);
    await revealWriting(page);
  });

  test('section#blog is visible and comes after the hero', async ({ page }) => {
    const section = blogSection(page);
    await expect(section).toHaveCount(1);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();
    const heroBox = (await hero(page).boundingBox())!;
    const sectionBox = (await section.boundingBox())!;
    expect(sectionBox.y).toBeGreaterThanOrEqual(heroBox.y + heroBox.height - 1);
  });

  test('section label: h2 "Writing" with an aria-hidden "01" index before it', async ({ page }) => {
    const h2 = writingHeading(page);
    await expect(h2).toHaveCount(1);
    const info = await sectionLabelInfo(h2);
    expect(info).not.toBeNull();
    expect(info!.indexText).toBe('01');
    expect(info!.indexLeftOfHeading).toBe(true);
    // The accessible heading is exactly "Writing"; the index is hidden from AT.
    await expect(blogSection(page).getByRole('heading', { name: /01/ })).toHaveCount(0);
  });

  test('section label styles: DM Mono 11px uppercase, .14em tracking, subtle text, primary-soft index, gradient rule', async ({
    page,
  }) => {
    const info = (await sectionLabelInfo(writingHeading(page)))!;
    expect(info).not.toBeNull();
    expect(info.heading.fontFamily).toMatch(/DM Mono/i);
    expect(info.heading.fontSize).toBe('11px');
    expect(info.heading.textTransform).toBe('uppercase');
    expect(parseFloat(info.heading.letterSpacing)).toBeCloseTo(11 * 0.14, 1);
    expect(info.heading.color).toBe(COLORS.subtle);
    expect(info.indexColor).toBe(COLORS.primarySoft);

    expect(info.rule).not.toBeNull();
    expect(info.rule!.height).toBe(1);
    expect(info.rule!.bg).toContain('linear-gradient');
    expect(info.rule!.bg).toContain('rgb(39, 39, 42)'); // #27272a
    expect(info.rule!.flexGrow).toBe('1');
    // The rule fills the rest of the row.
    expect(info.rule!.width).toBeGreaterThan(info.wrapperWidth / 2);
  });

  test('header row is a flex row, items centered, 20px gap, without the page-load entrance', async ({ page }) => {
    const header = await writingHeading(page).evaluate((h) => {
      const ul = h.closest('section')!.querySelector('ul');
      let n = h.parentElement;
      while (n && n.tagName !== 'SECTION') {
        const cs = getComputedStyle(n);
        if (!n.contains(ul) && cs.display === 'flex' && cs.alignItems === 'center' && cs.columnGap === '20px') {
          return { found: true, enter: n.classList.contains('enter') || !!n.closest('.enter:not(section)') };
        }
        n = n.parentElement;
      }
      return { found: false, enter: false };
    });
    expect(header).toEqual({ found: true, enter: false });
  });

  test('old section header is gone: no "Learning in public" title, no pill, no "Blog" h2, no h3 title', async ({ page }) => {
    const section = blogSection(page);
    await expect(page.locator('main')).not.toContainText(/learning in public/i);
    await expect(section.getByRole('heading', { name: 'Blog', exact: true })).toHaveCount(0);
    await expect(section.getByRole('heading', { level: 3, name: /learning/i })).toHaveCount(0);

    // No sky pill: neither the heading nor any wrapper up to the section has a background.
    const backgrounds = await writingHeading(page).evaluate((el) => {
      const out: string[] = [];
      for (let n: Element | null = el; n && n.tagName !== 'SECTION'; n = n.parentElement) {
        out.push(getComputedStyle(n).backgroundColor);
      }
      return out;
    });
    expect(backgrounds.every(isTransparent)).toBe(true);
  });

  test('no "View all articles" or "Read more" anywhere on the page', async ({ page }) => {
    await expect(page.locator('main')).not.toContainText(/view all articles/i);
    await expect(page.locator('main')).not.toContainText(/read more/i);
  });

  test('"See all" is absent with only one post (it shows only with more than 3)', async ({ page }) => {
    const section = blogSection(page);
    await expect(section.getByRole('link', { name: /see all/i })).toHaveCount(0);
    await expect(section).not.toContainText(/see all/i);
    await expect(section.locator('a[href="/blog"], a[href="/blog/"]')).toHaveCount(0);
  });

  test('the list renders one row per post, each <li> holding exactly one link to /blog/<id>', async ({ page }) => {
    const items = blogSection(page).locator('ul:not(a ul) > li');
    await expect(items).toHaveCount(1);
    await expect(items.first().locator('a')).toHaveCount(1);
    await expect(items.first().locator('a')).toHaveAttribute('href', `/blog/${SAMPLE_POST.id}`);
    // No nested links inside the row link.
    await expect(rowLink(blogSection(page)).locator('a')).toHaveCount(0);
  });

  test('the list and its rows have no page-load entrance (they reveal on scroll instead)', async ({ page }) => {
    const enter = await blogSection(page)
      .locator('ul:not(a ul)')
      .evaluate(
        (ul) =>
          ul.classList.contains('enter') ||
          !!ul.closest('.enter') ||
          Array.from(ul.querySelectorAll(':scope > li')).some((li) => li.classList.contains('enter')),
      );
    expect(enter).toBe(false);
  });

  test('row link is a centered flex row with 24px gap and 22px vertical padding', async ({ page }) => {
    const s = await rowLink(blogSection(page)).evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        display: cs.display,
        align: cs.alignItems,
        gap: cs.columnGap,
        pt: cs.paddingTop,
        pb: cs.paddingBottom,
      };
    });
    expect(s).toEqual({ display: 'flex', align: 'center', gap: '24px', pt: '22px', pb: '22px' });
  });

  test('row contains image, date, title and description, but no tags and no "Read more"', async ({ page }) => {
    const row = rowLink(blogSection(page));
    await expect(row.locator('img')).toHaveCount(1);
    await expect(row.locator('time')).toHaveCount(1);
    await expect(row.getByText(SAMPLE_POST.title, { exact: true })).toBeVisible();
    await expect(row.getByText(SAMPLE_POST.description, { exact: true })).toBeVisible();
    for (const tag of SAMPLE_POST.tags) await expect(row.getByText(tag, { exact: true })).toHaveCount(0);
    await expect(row).not.toContainText(/read more/i);
  });

  test('thumbnail sits to the LEFT of the text', async ({ page }) => {
    const row = rowLink(blogSection(page));
    const thumb = await thumbnailInfo(row);
    expect(thumb.found).toBe(true);
    const titleBox = (await row.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    const metaBox = (await row.locator('time').boundingBox())!;
    expect(thumb.x + thumb.width).toBeLessThanOrEqual(titleBox.x + 1);
    expect(thumb.x + thumb.width).toBeLessThanOrEqual(metaBox.x + 1);
  });

  test('thumbnail box: 132px wide, 3:2, 8px radius, inset ring, #111114 background', async ({ page }) => {
    const t = await thumbnailInfo(rowLink(blogSection(page)));
    expect(t.found).toBe(true);
    expect(t.width).toBeCloseTo(132, 0);
    expect(t.height).toBeCloseTo((132 * 2) / 3, 0);
    expect(t.radius).toBe('8px');
    expect(t.boxShadow).toContain('inset');
    expect(t.boxShadow).toMatch(/rgba\(255, 255, 255, 0\.06\)/);
    expect(t.bg).toBe(COLORS.thumbBg);
  });

  test('thumbnail is 92px wide (still 3:2) below 480px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const row = rowLink(blogSection(page));
    const t = await thumbnailInfo(row);
    expect(t.width).toBeCloseTo(92, 0);
    expect(t.height).toBeCloseTo((92 * 2) / 3, 0);
    // still left of the text on mobile
    const titleBox = (await row.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    expect(t.x + t.width).toBeLessThanOrEqual(titleBox.x + 1);
  });

  test('thumbnail image: empty alt, lazy, async decode, object-cover, slightly desaturated', async ({ page }) => {
    const img = rowLink(blogSection(page)).locator('img');
    await expect(img).toHaveAttribute('src', SAMPLE_POST.heroImage);
    await expect(img).toHaveAttribute('alt', '');
    await expect(img).toHaveAttribute('loading', 'lazy');
    await expect(img).toHaveAttribute('decoding', 'async');
    const s = await img.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { fit: cs.objectFit, filter: cs.filter };
    });
    expect(s.fit).toBe('cover');
    expect(s.filter).toBe('saturate(0.85)');
  });

  test('row hover: thumbnail scales to 1.08 and saturates to 1', async ({ page }) => {
    const row = rowLink(blogSection(page));
    const img = row.locator('img');
    await page.mouse.move(0, 0);
    await row.hover();
    await expect.poll(async () => (await effectiveTransform(img)).scale, { timeout: 3000 }).toBeCloseTo(1.08, 2);
    await expect.poll(() => img.evaluate((el) => getComputedStyle(el).filter), { timeout: 3000 }).toBe('saturate(1)');
  });

  test('hovering the thumbnail image itself also zooms it to 1.08', async ({ page }) => {
    const img = rowLink(blogSection(page)).locator('img');
    await page.mouse.move(0, 0);
    await img.hover();
    await expect.poll(async () => (await effectiveTransform(img)).scale, { timeout: 3000 }).toBeCloseTo(1.08, 2);
  });

  test('thumbnail zoom transitions scale over 700ms with the springy easing', async ({ page }) => {
    const t = await rowLink(blogSection(page))
      .locator('img')
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        const names = cs.transitionProperty.split(',').map((x) => x.trim());
        const durs = cs.transitionDuration.split(',').map((x) => x.trim());
        const easings = cs.transitionTimingFunction.split(/,(?![^(]*\))/).map((x) => x.trim());
        const i = names.findIndex((n) => n === 'scale' || n === 'all');
        return i < 0 ? null : { dur: durs[i % durs.length], easing: easings[i % easings.length] };
      });
    expect(t).toEqual({ dur: '0.7s', easing: EASE_SPRINGY });
  });

  test('meta line: DM Mono 12px subtle, "<date> · 1 min read" with an ISO datetime', async ({ page }) => {
    const row = rowLink(blogSection(page));
    const time = row.locator('time');
    await expect(time).toHaveAttribute('datetime', new RegExp(`^${SAMPLE_POST.pubDate}T00:00:00(\\.000)?Z$`));
    await expect(time).toHaveText(SAMPLE_POST.dateRegex);
    const meta = time.locator('xpath=..');
    await expect(meta).toHaveText(
      new RegExp(`^\\s*${SAMPLE_POST.dateRegex.source}\\s*·\\s*${SAMPLE_POST.readingMinutes} min read\\s*$`),
    );
    const s = await meta.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { font: cs.fontFamily, size: cs.fontSize, color: cs.color };
    });
    expect(s.font).toMatch(/DM Mono/i);
    expect(s.size).toBe('12px');
    expect(s.color).toBe(COLORS.subtle);
  });

  test('order inside the text column: meta, then title, then description', async ({ page }) => {
    const row = rowLink(blogSection(page));
    const meta = (await row.locator('time').boundingBox())!;
    const title = (await row.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    const desc = (await row.getByText(SAMPLE_POST.description, { exact: true }).boundingBox())!;
    expect(meta.y).toBeLessThan(title.y);
    expect(title.y).toBeLessThan(desc.y);
  });

  test('title: Fustat 600 19px/1.3, -0.01em, white, clamped to 2 lines', async ({ page }) => {
    const s = await rowTitle(rowLink(blogSection(page)))
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          font: cs.fontFamily,
          weight: cs.fontWeight,
          size: cs.fontSize,
          lh: parseFloat(cs.lineHeight),
          ls: parseFloat(cs.letterSpacing),
          color: cs.color,
          clamp: cs.webkitLineClamp || cs.getPropertyValue('line-clamp'),
        };
      });
    expect(s.font).toMatch(/Fustat/i);
    expect(s.weight).toBe('600');
    expect(s.size).toBe('19px');
    expect(s.lh).toBeCloseTo(24.7, 1);
    expect(s.ls).toBeCloseTo(-0.19, 1);
    expect(s.color).toBe(COLORS.white);
    expect(s.clamp).toBe('2');
  });

  test('description: 14px, weight 300, 1.6 line-height, muted, clamped to 2 lines', async ({ page }) => {
    const s = await rowLink(blogSection(page))
      .getByText(SAMPLE_POST.description, { exact: true })
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          size: cs.fontSize,
          weight: cs.fontWeight,
          lh: parseFloat(cs.lineHeight),
          color: cs.color,
          clamp: cs.webkitLineClamp || cs.getPropertyValue('line-clamp'),
        };
      });
    expect(s.size).toBe('14px');
    expect(s.weight).toBe('300');
    expect(s.lh).toBeCloseTo(22.4, 1);
    expect(s.color).toBe(COLORS.muted);
    expect(s.clamp).toBe('2');
  });

  test('row hover: title turns primary-soft and draws its underline; text does not move; image scales 1.08', async ({
    page,
  }) => {
    await expectRowHoverContract(page, rowLink(blogSection(page)), 'hover');
  });

  test('row :focus-visible: same as hover (primary-soft title, underline, 1.08 image, no text movement)', async ({
    page,
  }) => {
    await expectRowHoverContract(page, rowLink(blogSection(page)), 'focus');
  });

  test('title underline: a span wrapping the title text with a currentColor 1px gradient line, 600ms springy', async ({
    page,
  }) => {
    const row = rowLink(blogSection(page));
    await page.mouse.move(0, 0);
    const u = await titleUnderline(row);
    expect(u).not.toBeNull();
    expect(u!.tag).toBe('SPAN');
    // currentColor resolves to the title color (white at rest).
    expect(u!.backgroundImage).toBe(`linear-gradient(${u!.color}, ${u!.color})`);
    expect(u!.backgroundRepeat).toBe('no-repeat');
    expect(u!.backgroundPosition).toBe('0% 100%');
    expect(u!.backgroundSize).toBe('0% 1px');
    expect(u!.sizeTransition).toEqual({ seconds: 0.6, easing: EASE_SPRINGY });
    expect(u!.paddingBottom).toBeLessThanOrEqual(3);
  });

  test('underline retracts after the pointer leaves the row', async ({ page }) => {
    const row = rowLink(blogSection(page));
    await page.mouse.move(0, 0);
    await row.hover();
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 3000 }).toBe('100% 1px');
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 3000 }).toBe('0% 1px');
  });

  test('list is a single column with 1px divider borders only between items', async ({ page }) => {
    const info = await listDividerInfo(blogSection(page).locator('ul:not(a ul)').first());
    expect(info.fullWidth).toBe(true);
    expect(info.stacked).toBe(true);
    expect(info.ulBorderTop).toBe(0);
    expect(info.ulBorderBottom).toBe(0);
    expect(info.firstTop).toBeNull();
    expect(info.lastBottom).toBeNull();
    for (const b of info.between) expect(b).toEqual({ width: 1, color: COLORS.divider });
  });

  test('posts are listed newest first', async ({ page }) => {
    const times = await blogSection(page)
      .locator('a[href^="/blog/"] time[datetime]')
      .evaluateAll((els) => els.map((e) => Date.parse(e.getAttribute('datetime')!)));
    expect(times.length).toBeGreaterThan(0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test('clicking the row navigates to the post', async ({ page }) => {
    await rowLink(blogSection(page)).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${SAMPLE_POST.id}/?$`));
  });

  test('row styles match the /blog rows', async ({ page }) => {
    const home = await rowStyles(rowLink(blogSection(page)));
    await page.goto('/blog');
    await settle(page);
    const blog = await rowStyles(rowLink(page.locator('main')));
    expect(home.thumb.width).toBeGreaterThan(0);
    expect(home).toEqual(blog);
  });
});
