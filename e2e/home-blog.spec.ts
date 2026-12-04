import { expect, test, type Locator, type Page } from '@playwright/test';
import { SAMPLE_POST, isTransparent } from './fixtures';

const SECTION = {
  label: 'Blog',
  title: 'Learning in Public',
  description: 'Writing on infrastructure, Kubernetes, and the road from English teaching to engineering.',
  linkText: /view all articles/i,
} as const;

const blogSection = (page: Page): Locator => page.locator('main section#blog');
const hero = (page: Page): Locator => page.locator('main section.hero');
const cardLink = (scope: Page | Locator): Locator => scope.locator(`a[href="/blog/${SAMPLE_POST.id}"]`);
/** Only rendered/visible links are matched by getByRole, so this is "the" reachable View-all link. */
const viewAll = (page: Page): Locator => blogSection(page).getByRole('link', { name: SECTION.linkText });

/** Convert any CSS color (oklch, color(), rgb...) to sRGB 0-255 + alpha via a canvas. */
async function toRgba(page: Page, color: string) {
  return page.evaluate((c) => {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 1;
    const ctx = cv.getContext('2d')!;
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: a / 255 };
  }, color);
}

const luminance = ({ r, g, b }: { r: number; g: number; b: number }) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Card styles that must match between the home page and /blog. */
async function cardStyles(card: Locator) {
  const imgWrapperRadius = await card.locator('img').evaluate((el) => {
    let p = el.parentElement;
    while (p && p.tagName !== 'A') {
      const cs = getComputedStyle(p);
      if (cs.overflow === 'hidden' || cs.overflowX === 'hidden' || cs.overflow === 'clip') {
        return cs.borderTopLeftRadius;
      }
      p = p.parentElement;
    }
    return null;
  });
  const title = await card.getByText(SAMPLE_POST.title, { exact: true }).evaluate((el) => {
    const cs = getComputedStyle(el);
    return { weight: cs.fontWeight, clamp: cs.webkitLineClamp || cs.getPropertyValue('line-clamp') };
  });
  return { imgWrapperRadius, titleWeight: title.weight, titleClamp: title.clamp };
}

/** Fingerprint of color/background of an element and all its descendants. */
async function colorFingerprint(loc: Locator) {
  return loc.evaluate((root) =>
    [root, ...Array.from(root.querySelectorAll('*'))]
      .map((el) => {
        const cs = getComputedStyle(el);
        return `${cs.color}|${cs.backgroundColor}|${cs.fill}`;
      })
      .join(';'),
  );
}

test.describe('home page — blog section', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
  });

  test('section#blog is visible and comes after the hero', async ({ page }) => {
    const section = blogSection(page);
    await expect(section).toHaveCount(1);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toBeVisible();

    const follows = await page.evaluate(() => {
      const h = document.querySelector('main section.hero');
      const b = document.querySelector('main section#blog');
      return !!h && !!b && !!(h.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    });
    expect(follows).toBe(true);

    const heroBox = (await hero(page).boundingBox())!;
    const sectionBox = (await section.boundingBox())!;
    expect(sectionBox.y).toBeGreaterThanOrEqual(heroBox.y + heroBox.height - 1);
  });

  test('section uses the fade-in-up entrance animation', async ({ page }) => {
    const name = await blogSection(page).evaluate((el) => getComputedStyle(el).animationName);
    expect(name.split(',').map((s) => s.trim())).toContain('fade-in-up');
  });

  test('pill label: h2 "Blog", fully rounded, emerald-tinted translucent background, with an svg icon', async ({
    page,
  }) => {
    const h2 = blogSection(page).getByRole('heading', { level: 2, name: SECTION.label, exact: true });
    await expect(h2).toHaveCount(1);
    await expect(h2).toHaveText(SECTION.label);

    // The pill is the h2 itself or its nearest ancestor with a non-transparent background.
    const pillInfo = await h2.evaluate((el) => {
      const isClear = (c: string) =>
        c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
      let n: HTMLElement | null = el as HTMLElement;
      while (n && n.tagName !== 'SECTION') {
        const cs = getComputedStyle(n);
        if (!isClear(cs.backgroundColor)) {
          const r = n.getBoundingClientRect();
          return {
            found: true,
            bg: cs.backgroundColor,
            color: getComputedStyle(el).color,
            radius: parseFloat(cs.borderTopLeftRadius),
            height: r.height,
            hasSvg: !!n.querySelector('svg'),
          };
        }
        n = n.parentElement;
      }
      return { found: false, bg: '', color: '', radius: 0, height: 0, hasSvg: false };
    });
    expect(pillInfo.found).toBe(true);
    expect(isTransparent(pillInfo.bg)).toBe(false);
    // fully rounded: radius at least half the pill height
    expect(pillInfo.radius).toBeGreaterThanOrEqual(pillInfo.height / 2 - 1);
    expect(pillInfo.hasSvg).toBe(true);

    // Translucent dark emerald background
    const bg = await toRgba(page, pillInfo.bg);
    expect(bg.a).toBeGreaterThan(0);
    expect(bg.a).toBeLessThan(1);
    expect(bg.g).toBeGreaterThan(bg.r);
    expect(bg.g).toBeGreaterThanOrEqual(bg.b);
    expect(luminance(bg)).toBeLessThan(100);

    // Light emerald text
    const fg = await toRgba(page, pillInfo.color);
    expect(fg.g).toBeGreaterThan(fg.r);
    expect(fg.g).toBeGreaterThan(fg.b);
    expect(luminance(fg)).toBeGreaterThan(150);
  });

  test('h3 title and muted description', async ({ page }) => {
    const section = blogSection(page);
    const h3 = section.getByRole('heading', { level: 3, name: SECTION.title, exact: true });
    await expect(h3).toHaveCount(1);

    const titleStyle = await h3.evaluate((el) => {
      const cs = getComputedStyle(el);
      return { weight: parseInt(cs.fontWeight, 10), size: parseFloat(cs.fontSize), color: cs.color };
    });
    expect(titleStyle.weight).toBeGreaterThanOrEqual(600);
    expect(titleStyle.size).toBeGreaterThanOrEqual(28);

    const desc = section.getByText(SECTION.description, { exact: true });
    await expect(desc).toHaveCount(1);
    expect(await desc.evaluate((el) => el.tagName)).toBe('P');
    const descColor = await desc.evaluate((el) => getComputedStyle(el).color);

    const t = await toRgba(page, titleStyle.color);
    const d = await toRgba(page, descColor);
    expect(luminance(d)).toBeLessThan(luminance(t));

    // Header order: pill, then title, then description
    const pillBox = (await section.getByRole('heading', { level: 2, name: SECTION.label, exact: true }).boundingBox())!;
    const titleBox = (await h3.boundingBox())!;
    const descBox = (await desc.boundingBox())!;
    expect(pillBox.y).toBeLessThan(titleBox.y);
    expect(titleBox.y).toBeLessThan(descBox.y);
  });

  test('"View all articles" is a single reachable link to /blog, styled as a rounded pill with arrows', async ({
    page,
  }) => {
    const link = viewAll(page);
    await expect(link).toHaveCount(1);
    await expect(link).toHaveAttribute('href', /^\/blog\/?$/);
    await expect(link).toBeVisible();

    const info = await link.evaluate((root) => {
      const r = root.getBoundingClientRect();
      const els = [root, ...Array.from(root.querySelectorAll('*'))] as HTMLElement[];
      const rounded = els.some((el) => {
        const b = el.getBoundingClientRect();
        if (b.width < r.width * 0.8 || b.height < r.height * 0.6) return false;
        return parseFloat(getComputedStyle(el).borderTopLeftRadius) >= b.height / 2 - 1;
      });
      return { rounded, svgs: root.querySelectorAll('svg').length };
    });
    expect(info.rounded).toBe(true);
    expect(info.svgs).toBeGreaterThanOrEqual(1);
  });

  test('desktop (1280px): "View all articles" sits to the right of the header, in the same row', async ({ page }) => {
    const section = blogSection(page);
    const link = viewAll(page);
    await expect(link).toBeVisible();

    const linkBox = (await link.boundingBox())!;
    const pillBox = (await section.getByRole('heading', { level: 2, name: SECTION.label, exact: true }).boundingBox())!;
    const titleBox = (await section.getByRole('heading', { level: 3, name: SECTION.title, exact: true }).boundingBox())!;
    const descBox = (await section.getByText(SECTION.description, { exact: true }).boundingBox())!;
    const cardBox = (await cardLink(section).boundingBox())!;

    // to the right of the header text
    expect(linkBox.x).toBeGreaterThan(Math.max(titleBox.x + titleBox.width, descBox.x + descBox.width) - 1);
    // vertically within the header block (same row), and above the card list
    const center = linkBox.y + linkBox.height / 2;
    expect(center).toBeGreaterThan(pillBox.y);
    expect(center).toBeLessThan(descBox.y + descBox.height);
    expect(linkBox.y + linkBox.height).toBeLessThanOrEqual(cardBox.y + 1);
  });

  test('mobile (375px): "View all articles" is visible and below the last card', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    const section = blogSection(page);
    const link = viewAll(page);
    await expect(link).toHaveCount(1);
    await link.scrollIntoViewIfNeeded();
    await expect(link).toBeVisible();

    const linkBox = (await link.boundingBox())!;
    const cards = section.locator('a[href^="/blog/"]').filter({ hasText: /read more/i });
    const n = await cards.count();
    expect(n).toBeGreaterThan(0);
    const lastCard = (await cards.nth(n - 1).boundingBox())!;
    expect(linkBox.y).toBeGreaterThanOrEqual(lastCard.y + lastCard.height - 1);
    // fits within the viewport width
    expect(linkBox.x).toBeGreaterThanOrEqual(0);
    expect(linkBox.x + linkBox.width).toBeLessThanOrEqual(375);
  });

  test('"View all articles" hover changes the background or text color', async ({ page }) => {
    const link = viewAll(page);
    await link.scrollIntoViewIfNeeded();
    await page.mouse.move(0, 0);
    const before = await colorFingerprint(link);
    await link.hover();
    await expect.poll(() => colorFingerprint(link), { timeout: 3000 }).not.toBe(before);
  });

  test('renders exactly one hello-world card with title, both tags and "Read more"', async ({ page }) => {
    const section = blogSection(page);
    const card = cardLink(section);
    await expect(card).toHaveCount(1);
    await expect(card.getByText(SAMPLE_POST.title, { exact: true })).toBeVisible();
    for (const tag of SAMPLE_POST.tags) {
      await expect(card.getByText(tag, { exact: true })).toBeVisible();
    }
    await expect(card.getByText(/read more/i)).toBeVisible();
  });

  test('posts are listed newest first', async ({ page }) => {
    const times = await blogSection(page)
      .locator('a[href^="/blog/"] time[datetime]')
      .evaluateAll((els) => els.map((e) => Date.parse(e.getAttribute('datetime')!)));
    expect(times.length).toBeGreaterThan(0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test('clicking the card navigates to the post', async ({ page }) => {
    await cardLink(blogSection(page)).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${SAMPLE_POST.id}/?$`));
  });

  test('card styles match the /blog card (image wrapper radius, title weight, line clamp)', async ({ page }) => {
    const home = await cardStyles(cardLink(blogSection(page)));
    await page.goto('/blog');
    const blog = await cardStyles(cardLink(page.locator('main')));
    expect(blog.imgWrapperRadius).not.toBeNull();
    expect(home).toEqual(blog);
  });

  test('no reading time is shown in the section', async ({ page }) => {
    await expect(blogSection(page)).toHaveCount(1);
    await expect(blogSection(page)).not.toContainText(/min(ute)?s? read/i);
  });
});
