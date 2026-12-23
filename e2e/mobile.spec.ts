import { expect, test, type Page } from '@playwright/test';
import { COLORS, SAMPLE_POST, effectiveTransform, rowLink, settle } from './fixtures';

/**
 * Small, touch-only smoke suite. Runs in the `mobile-safari` (WebKit) and `mobile-chrome`
 * projects (`pnpm e2e:mobile`); desktop details belong in the other specs.
 *
 * Linux WebKit doesn't use Apple's graphics stack, so iOS paint bugs can look fine here. For
 * those, test the CSS that triggers them (e.g. a filter left behind), and check on a real iPhone.
 */

const PAGES = ['/', '/blog', `/blog/${SAMPLE_POST.id}`];

/** Scroll to the bottom in steps so scroll reveals and lazy images fire, then let motion finish. */
async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
      scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 50));
    }
    scrollTo(0, document.documentElement.scrollHeight);
  });
  await expect(page.locator('[data-reveal="pending"]')).toHaveCount(0);
  await settle(page);
}

for (const path of PAGES) {
  test.describe(`mobile — ${path}`, () => {
    test('loads without script errors', async ({ page, baseURL }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => {
        // Ignore third-party hosts (web fonts), so a CDN hiccup can't fail the run. WebKit reports
        // failed preconnects against the page itself, so match those by message.
        const { url } = m.location();
        const thirdParty = (url && !url.startsWith(baseURL!)) || m.text().startsWith('Failed to preconnect');
        if (m.type() === 'error' && !thirdParty) errors.push(m.text());
      });
      await page.goto(path);
      await scrollThrough(page);
      expect(errors).toEqual([]);
    });

    test('nothing spills past the sides of the screen', async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      const { overflow, spilling } = await page.evaluate(() => {
        const width = document.documentElement.clientWidth;
        // Content inside a horizontal scroller (e.g. a code block) may be wider than the screen.
        const inScroller = (el: Element | null): boolean =>
          !!el && el !== document.body && (/auto|scroll/.test(getComputedStyle(el).overflowX) || inScroller(el.parentElement));
        const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const spilling: string[] = [];
        while (texts.nextNode()) {
          const node = texts.currentNode;
          if (!node.textContent!.trim() || inScroller(node.parentElement)) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          const rects = [...range.getClientRects()].filter((r) => r.width > 0);
          if (rects.some((r) => r.left < -1 || r.right > width + 1)) spilling.push(node.textContent!.trim());
        }
        return { overflow: document.documentElement.scrollWidth - width, spilling };
      });
      expect(spilling).toEqual([]);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test('animations leave no filter, transform or opacity behind (iOS can freeze text mid-blur)', async ({ page }) => {
      await page.goto(path);
      const items = page.locator('.enter, [data-reveal-item]');
      expect(await items.count()).toBeGreaterThan(0);
      await scrollThrough(page);
      const leftovers = await items.evaluateAll((els) =>
        els.flatMap((el) => {
          const { filter, transform, opacity } = getComputedStyle(el);
          const clean = filter === 'none' && transform === 'none' && opacity === '1';
          return clean ? [] : [{ text: el.textContent!.trim().slice(0, 40), filter, transform, opacity }];
        }),
      );
      expect(leftovers).toEqual([]);
    });

    test('standalone links are at least 24px tall to tap', async ({ page }) => {
      await page.goto(path);
      await scrollThrough(page);
      // WCAG 2.5.8 exempts links inside a sentence; heading "#" links only show on hover.
      const small = await page.locator('a:visible:not(p a):not(.heading-anchor)').evaluateAll((els) =>
        els.flatMap((el) => {
          const { width, height } = el.getBoundingClientRect();
          return width >= 24 && height >= 24 ? [] : [`${el.textContent!.trim()} ${el.getAttribute('href')} ${width}x${height}`];
        }),
      );
      expect(small).toEqual([]);
    });
  });
}

test('mobile — hero social links have no hover treatment, so it cannot stick after a tap', async ({ page }) => {
  await page.goto('/');
  expect(await page.evaluate(() => matchMedia('(hover: hover)').matches)).toBe(false);
  await settle(page);
  const link = page.locator('main section.hero').getByRole('link', { name: 'LinkedIn', exact: true });
  await link.hover();
  expect(await link.evaluate((el) => el.matches(':hover'))).toBe(true);
  await page.waitForTimeout(800); // longer than the 700ms hover transition
  const label = link.getByText('LinkedIn', { exact: true });
  expect(await label.evaluate((el) => getComputedStyle(el).color)).toBe(COLORS.white);
  expect(await label.evaluate((el) => new DOMMatrix(getComputedStyle(el, '::after').transform).a)).toBe(0);
  expect(Math.round((await effectiveTransform(link.locator('svg'))).rotateDeg)).toBe(0);
});

test('mobile — tapping a post opens it', async ({ page }) => {
  await page.goto('/');
  await scrollThrough(page);
  await rowLink(page.locator('#blog')).tap();
  await expect(page).toHaveURL(new RegExp(`/blog/${SAMPLE_POST.id}/?$`));
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(SAMPLE_POST.title);
});
