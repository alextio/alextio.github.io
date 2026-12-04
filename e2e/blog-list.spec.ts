import { expect, test, type Locator, type Page } from '@playwright/test';
import { SAMPLE_POST, isTransparent } from './fixtures';

const cardLink = (page: Page): Locator => page.locator(`main a[href="/blog/${SAMPLE_POST.id}"]`);

/** Combined transform of an element: its own `transform` plus Tailwind v4's separate `scale`/`translate` props. */
async function effectiveTransform(loc: Locator) {
  return loc.evaluate((el) => {
    const cs = getComputedStyle(el);
    let scale = 1;
    let tx = 0;
    if (cs.transform && cs.transform !== 'none') {
      const m = new DOMMatrixReadOnly(cs.transform);
      scale *= Math.hypot(m.a, m.b);
      tx += m.e;
    }
    if (cs.scale && cs.scale !== 'none') scale *= parseFloat(cs.scale.split(' ')[0]);
    if (cs.translate && cs.translate !== 'none') tx += parseFloat(cs.translate.split(' ')[0]);
    return { scale, tx };
  });
}

test.describe('/blog list — blog card', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/blog');
  });

  test('renders exactly one card link for the sample post pointing to /blog/<id>', async ({ page }) => {
    await expect(cardLink(page)).toHaveCount(1);
  });

  test('the whole card (image, date, title, description, read more, tags) lives inside the single link', async ({ page }) => {
    const link = cardLink(page);
    await expect(link.locator('img')).toHaveCount(1);
    await expect(link.getByText(SAMPLE_POST.dateRegex)).toBeVisible();
    await expect(link.getByText(SAMPLE_POST.title, { exact: true })).toBeVisible();
    await expect(link.getByText(SAMPLE_POST.description, { exact: true })).toBeVisible();
    await expect(link.getByText(/read more/i)).toBeVisible();
    for (const tag of SAMPLE_POST.tags) {
      await expect(link.getByText(tag, { exact: true })).toBeVisible();
    }
    // No nested links inside the card link
    await expect(link.locator('a')).toHaveCount(0);
  });

  test('hero image loads, sits in a rounded overflow-clipped wrapper', async ({ page }) => {
    const img = cardLink(page).locator('img');
    await expect(img).toHaveAttribute('src', new RegExp(SAMPLE_POST.heroImage.replace(/[.]/g, '\\.')));
    await expect
      .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0))
      .toBe(true);
    const wrapper = await img.evaluate((el) => {
      // find nearest ancestor (within the card) that clips overflow
      let p = el.parentElement;
      while (p && p.tagName !== 'A') {
        const cs = getComputedStyle(p);
        if (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.overflow === 'clip') {
          return { clipped: true, radius: parseFloat(cs.borderTopLeftRadius) };
        }
        p = p.parentElement;
      }
      return { clipped: false, radius: 0 };
    });
    expect(wrapper.clipped).toBe(true);
    expect(wrapper.radius).toBeGreaterThan(0);
  });

  test('hero image scales up on card hover with a transition', async ({ page }) => {
    const img = cardLink(page).locator('img');
    const duration = await img.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(duration.split(',').some((d) => parseFloat(d) > 0)).toBe(true);

    const before = await effectiveTransform(img);
    await page.mouse.move(0, 0);
    await cardLink(page).hover();
    await expect.poll(async () => (await effectiveTransform(img)).scale, { timeout: 3000 }).toBeGreaterThan(before.scale);
  });

  test('desktop: image is to the left of the text', async ({ page }) => {
    const link = cardLink(page);
    const imgBox = (await link.locator('img').boundingBox())!;
    const titleBox = (await link.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    expect(imgBox.x + imgBox.width).toBeLessThanOrEqual(titleBox.x + 1);
  });

  test('mobile: image stacks on top of the text', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/blog');
    const link = cardLink(page);
    const imgBox = (await link.locator('img').boundingBox())!;
    const titleBox = (await link.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    expect(imgBox.y + imgBox.height).toBeLessThanOrEqual(titleBox.y + 1);
  });

  test('order is date, then title, then description', async ({ page }) => {
    const link = cardLink(page);
    const date = (await link.getByText(SAMPLE_POST.dateRegex).boundingBox())!;
    const title = (await link.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    const desc = (await link.getByText(SAMPLE_POST.description, { exact: true }).boundingBox())!;
    expect(date.y).toBeLessThan(title.y);
    expect(title.y).toBeLessThan(desc.y);
  });

  test('title is semibold and clamped to 2 lines', async ({ page }) => {
    const title = cardLink(page).getByText(SAMPLE_POST.title, { exact: true });
    const s = await title.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { weight: parseInt(cs.fontWeight, 10), clamp: cs.webkitLineClamp || cs.getPropertyValue('line-clamp') };
    });
    expect(s.weight).toBeGreaterThanOrEqual(600);
    expect(s.clamp).toBe('2');
  });

  test('description is muted and clamped to 2 lines', async ({ page }) => {
    const link = cardLink(page);
    const titleColor = await link.getByText(SAMPLE_POST.title, { exact: true }).evaluate((el) => getComputedStyle(el).color);
    const d = await link.getByText(SAMPLE_POST.description, { exact: true }).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { color: cs.color, clamp: cs.webkitLineClamp || cs.getPropertyValue('line-clamp') };
    });
    expect(d.clamp).toBe('2');
    expect(d.color).not.toBe(titleColor);
  });

  test('"Read more" is accent-colored and has an arrow icon that shifts right on hover', async ({ page }) => {
    const link = cardLink(page);
    const readMore = link.getByText(/read more/i);
    const colors = await page.evaluate(() => {
      const probe = (v: string) => {
        const d = document.createElement('div');
        d.style.color = v;
        document.body.appendChild(d);
        const c = getComputedStyle(d).color;
        d.remove();
        return c;
      };
      return { fg: probe('var(--foreground)'), muted: probe('var(--muted-foreground)') };
    });
    const rmColor = await readMore.evaluate((el) => getComputedStyle(el).color);
    expect(rmColor).not.toBe(colors.fg);
    expect(rmColor).not.toBe(colors.muted);

    // The arrow svg is next to (or inside the same element as) the label
    const arrow = readMore.locator("xpath=ancestor-or-self::*[.//*[local-name()='svg']][1]").locator('svg').first();
    await expect(arrow).toBeVisible();
    const before = await effectiveTransform(arrow);
    await page.mouse.move(0, 0);
    await link.hover();
    await expect.poll(async () => (await effectiveTransform(arrow)).tx, { timeout: 3000 }).toBeGreaterThan(before.tx);
  });

  test('tag chips: one per tag, rounded, monospace, small, zinc background', async ({ page }) => {
    const link = cardLink(page);
    for (const tag of SAMPLE_POST.tags) {
      const chip = link.getByText(tag, { exact: true });
      await expect(chip).toHaveCount(1);
      const s = await chip.evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          radius: parseFloat(cs.borderTopLeftRadius),
          font: cs.fontFamily.toLowerCase(),
          size: parseFloat(cs.fontSize),
          bg: cs.backgroundColor,
        };
      });
      expect(s.radius).toBeGreaterThan(0);
      expect(s.font).toMatch(/mono|courier|consolas|menlo/);
      expect(s.size).toBeLessThanOrEqual(14);
      expect(isTransparent(s.bg)).toBe(false);
    }
  });

  test('"Read more" and tags share the bottom row on opposite sides', async ({ page }) => {
    const link = cardLink(page);
    const rm = (await link.getByText(/read more/i).boundingBox())!;
    const tag = (await link.getByText(SAMPLE_POST.tags[0], { exact: true }).boundingBox())!;
    const desc = (await link.getByText(SAMPLE_POST.description, { exact: true }).boundingBox())!;
    expect(rm.y).toBeGreaterThan(desc.y);
    expect(tag.y).toBeGreaterThan(desc.y);
    // roughly vertically aligned (same row)
    expect(Math.abs(rm.y + rm.height / 2 - (tag.y + tag.height / 2))).toBeLessThan(16);
    expect(tag.x).toBeGreaterThan(rm.x + rm.width);
  });

  test('cards are separated by a top border divider', async ({ page }) => {
    const hasTopBorder = await cardLink(page).evaluate((el) => {
      let n: Element | null = el;
      while (n && n.tagName !== 'MAIN') {
        const cs = getComputedStyle(n);
        if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') return true;
        n = n.parentElement;
      }
      return false;
    });
    expect(hasTopBorder).toBe(true);
  });

  test('no reading time is shown', async ({ page }) => {
    await expect(cardLink(page)).toHaveCount(1);
    await expect(page.locator('main')).not.toContainText(/min(ute)?s? read/i);
  });

  test('clicking the card navigates to the post', async ({ page }) => {
    await cardLink(page).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${SAMPLE_POST.id}/?$`));
  });
});
