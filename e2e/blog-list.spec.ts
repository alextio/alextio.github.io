import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  COLORS,
  SAMPLE_POST,
  effectiveTransform,
  expectRowHoverContract,
  listDividerInfo,
  rowLink,
  sectionLabelInfo,
  settle,
  thumbnailInfo,
  titleUnderline,
} from './fixtures';

const main = (page: Page): Locator => page.locator('main');
const pageHeading = (page: Page): Locator => main(page).getByRole('heading', { level: 1, name: 'Writing', exact: true });

test.describe('/blog index', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/blog');
    await settle(page);
  });

  test('keeps the "Back" link to the home page', async ({ page }) => {
    const back = main(page).getByRole('link', { name: 'Back', exact: true });
    await expect(back).toHaveCount(1);
    await expect(back).toHaveAttribute('href', '/');
  });

  test('page heading is a SectionLabel rendered as h1 "Writing" with an aria-hidden "01"', async ({ page }) => {
    await expect(main(page).getByRole('heading', { level: 1 })).toHaveCount(1);
    const h1 = pageHeading(page);
    await expect(h1).toHaveCount(1);
    const info = await sectionLabelInfo(h1);
    expect(info).not.toBeNull();
    expect(info!.indexText).toBe('01');
    expect(info!.indexLeftOfHeading).toBe(true);
    expect(info!.indexColor).toBe(COLORS.primarySoft);
    expect(info!.heading.fontFamily).toMatch(/DM Mono/i);
    expect(info!.heading.fontSize).toBe('11px');
    expect(info!.heading.textTransform).toBe('uppercase');
    expect(info!.heading.color).toBe(COLORS.subtle);
    expect(info!.rule).not.toBeNull();
    expect(info!.rule!.bg).toContain('linear-gradient');
  });

  test('old section header is gone: no "Learning in public", no "Blog" pill heading', async ({ page }) => {
    await expect(main(page)).not.toContainText(/learning in public/i);
    await expect(main(page).getByRole('heading', { name: 'Blog', exact: true })).toHaveCount(0);
    await expect(main(page).getByRole('heading', { level: 3 })).toHaveCount(0);
  });

  test('no "See all", "View all articles" or "Read more"', async ({ page }) => {
    await expect(main(page)).not.toContainText(/see all/i);
    await expect(main(page)).not.toContainText(/view all articles/i);
    await expect(main(page)).not.toContainText(/read more/i);
  });

  test('lists every post as one link per <li> pointing to /blog/<id>', async ({ page }) => {
    const items = main(page).locator('ul:not(a ul) > li');
    await expect(items).toHaveCount(1);
    await expect(items.first().locator('a')).toHaveCount(1);
    await expect(items.first().locator('a')).toHaveAttribute('href', `/blog/${SAMPLE_POST.id}`);
    await expect(rowLink(main(page)).locator('a')).toHaveCount(0);
  });

  test('row: thumbnail (3:2, 132px) left of the text; meta "<date> · 1 min read"; no tags', async ({ page }) => {
    const row = rowLink(main(page));
    const t = await thumbnailInfo(row);
    expect(t.found).toBe(true);
    expect(t.width).toBeCloseTo(132, 0);
    expect(t.height).toBeCloseTo(88, 0);
    const titleBox = (await row.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    expect(t.x + t.width).toBeLessThanOrEqual(titleBox.x + 1);

    await expect(row.locator('time').locator('xpath=..')).toHaveText(
      new RegExp(`^\\s*${SAMPLE_POST.dateRegex.source}\\s*·\\s*${SAMPLE_POST.readingMinutes} min read\\s*$`),
    );
    await expect(row.getByText(SAMPLE_POST.description, { exact: true })).toBeVisible();
    for (const tag of SAMPLE_POST.tags) await expect(row.getByText(tag, { exact: true })).toHaveCount(0);
  });

  test('mobile (375px): thumbnail stays left of the text at 92px wide', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/blog');
    const row = rowLink(main(page));
    const t = await thumbnailInfo(row);
    expect(t.width).toBeCloseTo(92, 0);
    const titleBox = (await row.getByText(SAMPLE_POST.title, { exact: true }).boundingBox())!;
    expect(t.x + t.width).toBeLessThanOrEqual(titleBox.x + 1);
  });

  test('row hover: title turns primary-soft and draws its underline; text does not move; image scales 1.08', async ({
    page,
  }) => {
    await expectRowHoverContract(page, rowLink(main(page)), 'hover');
  });

  test('row :focus-visible: same as hover (primary-soft title, underline, 1.08 image, no text movement)', async ({
    page,
  }) => {
    await expectRowHoverContract(page, rowLink(main(page)), 'focus');
  });

  test('title underline is collapsed at rest (0% 1px) and retracts after the pointer leaves', async ({ page }) => {
    const row = rowLink(main(page));
    await page.mouse.move(0, 0);
    expect((await titleUnderline(row))?.backgroundSize).toBe('0% 1px');
    await row.hover();
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 3000 }).toBe('100% 1px');
    await page.mouse.move(0, 0);
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 3000 }).toBe('0% 1px');
  });

  test('reduced motion: no thumbnail zoom; underline still appears, instantly', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/blog');
    await settle(page);
    const row = rowLink(main(page));
    const rest = await titleUnderline(row);
    expect(rest).not.toBeNull();
    expect(rest!.sizeTransition === null || rest!.sizeTransition.seconds <= 0.05).toBe(true);
    await page.mouse.move(0, 0);
    await row.hover();
    await expect.poll(async () => (await titleUnderline(row))?.backgroundSize, { timeout: 1000 }).toBe('100% 1px');
    await page.waitForTimeout(300);
    expect((await effectiveTransform(row.locator('img'))).scale).toBe(1);
  });

  test('list is a single column with 1px divider borders only between items', async ({ page }) => {
    const info = await listDividerInfo(main(page).locator('ul:not(a ul)').first());
    expect(info.fullWidth).toBe(true);
    expect(info.stacked).toBe(true);
    expect(info.ulBorderTop).toBe(0);
    expect(info.ulBorderBottom).toBe(0);
    expect(info.firstTop).toBeNull();
    expect(info.lastBottom).toBeNull();
    for (const b of info.between) expect(b).toEqual({ width: 1, color: COLORS.divider });
  });

  test('posts are listed newest first', async ({ page }) => {
    const times = await main(page)
      .locator('a[href^="/blog/"] time[datetime]')
      .evaluateAll((els) => els.map((e) => Date.parse(e.getAttribute('datetime')!)));
    expect(times.length).toBeGreaterThan(0);
    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  test('clicking the row navigates to the post', async ({ page }) => {
    await rowLink(main(page)).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${SAMPLE_POST.id}/?$`));
  });
});
