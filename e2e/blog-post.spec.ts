import { expect, test, type Locator, type Page } from '@playwright/test';
import { SAMPLE_POST, isTransparent } from './fixtures';

const POST_URL = `/blog/${SAMPLE_POST.id}`;

/**
 * Returns whether a "#" indicator exists for the heading's anchor link and
 * whether it is currently visible. The indicator may be a descendant element
 * whose text is "#", or a ::before/::after pseudo-element with content "#".
 */
async function anchorIndicator(heading: Locator, id: string) {
  return heading.evaluate((h, id) => {
    const scope = h.parentElement ?? h;
    const anchor =
      h.querySelector<HTMLAnchorElement>(`a[href="#${id}"]`) ??
      Array.from(scope.children)
        .filter((c): c is HTMLAnchorElement => c.matches(`a[href="#${id}"]`))
        .at(0) ??
      null;
    if (!anchor) return { anchor: false, found: false, visible: false };

    const shown = (cs: CSSStyleDeclaration) =>
      cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0;
    const chainShown = (el: Element) => {
      let n: Element | null = el;
      while (n && n !== h.parentElement) {
        if (!shown(getComputedStyle(n))) return false;
        n = n.parentElement;
      }
      return true;
    };

    // 1) a descendant element (of anchor or heading) whose own text is "#"
    const candidates = [anchor, ...Array.from(anchor.querySelectorAll('*')), ...Array.from(h.querySelectorAll('*'))];
    const el = candidates.find((n) => n.textContent?.trim() === '#');
    if (el) return { anchor: true, found: true, visible: chainShown(el) };

    // 2) a pseudo-element on the anchor or heading
    for (const host of [anchor, h]) {
      for (const pseudo of ['::before', '::after']) {
        const cs = getComputedStyle(host, pseudo);
        if (cs.content.replace(/["']/g, '').trim() === '#') {
          return { anchor: true, found: true, visible: shown(cs) && chainShown(host) };
        }
      }
    }
    return { anchor: true, found: false, visible: false };
  }, id);
}

const article = (page: Page) => page.locator('main article');

test.describe('/blog/<id> — post page', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(POST_URL);
  });

  test('keeps the "All posts" back link to /blog at the top', async ({ page }) => {
    const back = page.getByRole('link', { name: /all posts/i });
    await expect(back).toHaveAttribute('href', /^\/blog\/?$/);
    const backBox = (await back.boundingBox())!;
    const h1Box = (await page.locator('h1').boundingBox())!;
    expect(backBox.y).toBeLessThan(h1Box.y);
  });

  test('has exactly one h1 with the post title', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(SAMPLE_POST.title);
  });

  test('h1 is large', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText(SAMPLE_POST.title);
    const size = await page.locator('h1').evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(size).toBeGreaterThanOrEqual(30);
  });

  test('hero banner image: loaded, wide aspect, rounded, above the title', async ({ page }) => {
    const hero = page.locator(`main img[src*="${SAMPLE_POST.heroImage}"]`).first();
    await expect(hero).toBeVisible();
    await expect
      .poll(() => hero.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    const box = (await hero.boundingBox())!;
    expect(box.width / box.height).toBeGreaterThanOrEqual(1.5);

    const radius = await hero.evaluate((el) => {
      let n: Element | null = el;
      while (n && n.tagName !== 'MAIN') {
        const r = parseFloat(getComputedStyle(n).borderTopLeftRadius);
        if (r > 0) return r;
        n = n.parentElement;
      }
      return 0;
    });
    expect(radius).toBeGreaterThan(0);

    const h1Box = (await page.locator('h1').boundingBox())!;
    expect(box.y).toBeLessThan(h1Box.y);
  });

  test('header shows date above title and muted description below it', async ({ page }) => {
    const main = page.locator('main');
    const date = main.getByText(SAMPLE_POST.dateRegex).first();
    const desc = main.getByText(SAMPLE_POST.description, { exact: true }).first();
    await expect(date).toBeVisible();
    await expect(desc).toBeVisible();
    const h1 = page.locator('h1');
    const [dateBox, h1Box, descBox] = await Promise.all([date.boundingBox(), h1.boundingBox(), desc.boundingBox()]);
    expect(dateBox!.y).toBeLessThan(h1Box!.y);
    expect(descBox!.y).toBeGreaterThan(h1Box!.y);

    const [h1Color, descColor] = await Promise.all([
      h1.evaluate((el) => getComputedStyle(el).color),
      desc.evaluate((el) => getComputedStyle(el).color),
    ]);
    expect(descColor).not.toBe(h1Color);
  });

  test('header shows tag chips (rounded, monospace, filled background)', async ({ page }) => {
    const h1Box = (await page.locator('h1').boundingBox())!;
    for (const tag of SAMPLE_POST.tags) {
      const chip = page.locator('main').getByText(tag, { exact: true }).first();
      await expect(chip).toBeVisible();
      const s = await chip.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { radius: parseFloat(cs.borderTopLeftRadius), font: cs.fontFamily.toLowerCase(), bg: cs.backgroundColor };
      });
      expect(s.radius).toBeGreaterThan(0);
      expect(s.font).toMatch(/mono|courier|consolas|menlo/);
      expect(isTransparent(s.bg)).toBe(false);
      expect((await chip.boundingBox())!.y).toBeGreaterThan(h1Box.y);
    }
  });

  test('a horizontal gradient divider separates the header from the article body', async ({ page }) => {
    const firstH2Y = (await article(page).locator('h2').first().boundingBox())!.y;
    const h1Box = (await page.locator('h1').boundingBox())!;
    const dividers = await page.evaluate(() =>
      Array.from(document.querySelectorAll('main *'))
        .map((el) => {
          const cs = getComputedStyle(el);
          const r = el.getBoundingClientRect();
          return { gradient: /linear-gradient/.test(cs.backgroundImage), w: r.width, h: r.height, y: r.top + window.scrollY };
        })
        .filter((d) => d.gradient && d.h > 0 && d.h <= 4 && d.w >= 200),
    );
    const between = dividers.filter((d) => d.y > h1Box.y && d.y < firstH2Y);
    expect(between.length).toBeGreaterThanOrEqual(1);
  });

  test('article body uses @tailwindcss/typography prose-invert', async ({ page }) => {
    const prose = page.locator('main .prose.prose-invert');
    await expect(prose).toHaveCount(1);
    // body headings live inside the prose container
    await expect(prose.locator('h2', { hasText: SAMPLE_POST.h2.text })).toHaveCount(1);
    // the typography plugin is actually registered (defines its CSS vars)
    const vars = await prose.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { body: cs.getPropertyValue('--tw-prose-body').trim(), invertBody: cs.getPropertyValue('--tw-prose-invert-body').trim() };
    });
    expect(vars.body).not.toBe('');
    expect(vars.invertBody).not.toBe('');
  });

  for (const level of ['h2', 'h3'] as const) {
    test(`${level} headings in the body have an id and an anchor link`, async ({ page }) => {
      const { text, id } = SAMPLE_POST[level];
      const heading = article(page).locator(level, { hasText: text });
      await expect(heading).toHaveAttribute('id', id);
      const ind = await anchorIndicator(heading, id);
      expect(ind.anchor).toBe(true);
    });

    test(`${level} "#" indicator is hidden by default and shown on hover`, async ({ page }) => {
      const { text, id } = SAMPLE_POST[level];
      const heading = article(page).locator(level, { hasText: text });
      await page.mouse.move(0, 0);
      const before = await anchorIndicator(heading, id);
      expect(before.found).toBe(true);
      expect(before.visible).toBe(false);
      await heading.hover();
      await expect.poll(async () => (await anchorIndicator(heading, id)).visible, { timeout: 3000 }).toBe(true);
    });
  }

  test('every h2/h3 in the article body has an id-matching anchor', async ({ page }) => {
    const results = await article(page).evaluate((a) =>
      Array.from(a.querySelectorAll('h2, h3')).map((h) => ({
        id: h.id,
        anchored:
          !!h.id &&
          (!!h.querySelector(`a[href="#${h.id}"]`) ||
            !!(h.parentElement && h.parentElement.querySelector(`:scope > a[href="#${h.id}"]`))),
      })),
    );
    expect(results.length).toBeGreaterThanOrEqual(2);
    for (const r of results) expect(r).toEqual({ id: expect.stringMatching(/.+/), anchored: true });
  });

  test('clicking a heading anchor updates the URL hash', async ({ page }) => {
    const { id } = SAMPLE_POST.h2;
    await page.locator(`main a[href="#${id}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
  });

  test('no reading time and no table of contents', async ({ page }) => {
    await expect(page.locator('h1')).toHaveText(SAMPLE_POST.title);
    await expect(page.locator('main')).not.toContainText(/min(ute)?s? read/i);
    await expect(page.locator('main')).not.toContainText(/table of contents|on this page/i);
    // the only in-page hash links are the heading anchors (one per h2/h3)
    const headingCount = await article(page).locator('h2, h3').count();
    const hashLinks = await page.locator('main a[href^="#"]').count();
    expect(hashLinks).toBe(headingCount);
  });
});
