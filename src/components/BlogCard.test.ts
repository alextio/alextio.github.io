import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
// Contract: src/components/BlogCard.astro takes a single `post` prop shaped like a
// `CollectionEntry<'blog'>` ({ id, body?, data: { title, pubDate, description?, heroImage?, tags } })
// and renders one post row: thumbnail box, then meta line (date · N min read), title, description.
import BlogCard from './BlogCard.astro';

const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ');

const basePost = {
  id: 'some-post',
  collection: 'blog',
  body: words(450), // 450 words -> ceil(450 / 200) = 3 min read
  data: {
    title: 'A Card Title',
    pubDate: new Date('2026-03-10T12:00:00Z'),
    description: 'A short card description.',
    tags: ['alpha', 'beta', 'gamma'],
  },
};

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (post: unknown) => container.renderToString(BlogCard, { props: { post } });
const withData = (data: Record<string, unknown>) => ({ ...basePost, data: { ...basePost.data, ...data } });
const stripStyles = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, '').trim();

const anchors = (html: string) => html.match(/<a\b[^>]*>/g) ?? [];
/** Visible text with tags stripped and whitespace collapsed. */
const text = (html: string) =>
  stripStyles(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#183;|&middot;/g, '·')
    .replace(/\s+/g, ' ')
    .trim();

describe('BlogCard (post row)', () => {
  it('is exactly one link to /blog/<id> with nothing outside it', async () => {
    const html = await render(basePost);
    const links = anchors(html);
    expect(links).toHaveLength(1);
    expect(links[0]).toMatch(/href="\/blog\/some-post"/);
    // The whole row is the link: markup starts with <a and ends with </a>.
    const markup = stripStyles(html);
    expect(markup).toMatch(/^<a\b/);
    expect(markup).toMatch(/<\/a>$/);
  });

  it('renders the thumbnail <img> with empty alt, lazy loading and async decoding when heroImage is set', async () => {
    const html = await render(withData({ heroImage: '/blog/x.jpg' }));
    const imgs = html.match(/<img\b[^>]*>/g) ?? [];
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toMatch(/src="\/blog\/x\.jpg"/);
    expect(imgs[0]).toMatch(/alt=""/);
    expect(imgs[0]).toMatch(/loading="lazy"/);
    expect(imgs[0]).toMatch(/decoding="async"/);
  });

  it('renders an empty thumbnail box (no <img>) when heroImage is absent, so rows stay aligned', async () => {
    const without = await render(basePost);
    expect(without).not.toMatch(/<img\b/);
    // An empty element stands in for the image.
    expect(without).toMatch(/<(div|span|figure)\b[^>]*>\s*<\/\1>/);

    // Same element structure as the image version, minus the <img> itself.
    const withImg = await render(withData({ heroImage: '/blog/x.jpg' }));
    const tagNames = (h: string) =>
      (stripStyles(h).replace(/<img\b[^>]*>/g, '').match(/<([a-z0-9]+)\b/g) ?? []).join(',');
    expect(tagNames(without)).toBe(tagNames(withImg));
  });

  it('renders a <time> with the ISO datetime and the formatted date', async () => {
    const html = await render(basePost);
    expect(html).toMatch(/<time\b[^>]*datetime="2026-03-10T12:00:00\.000Z"[^>]*>\s*March 10, 2026\s*<\/time>/);
  });

  it('meta line reads "<date> · N min read" using the post body word count', async () => {
    expect(text(await render(basePost))).toMatch(/March 10, 2026 · 3 min read/);
  });

  it('shows "1 min read" when the post has no body', async () => {
    const { body: _body, ...noBody } = basePost;
    expect(text(await render(noBody))).toMatch(/March 10, 2026 · 1 min read/);
  });

  it('meta comes before title, title before description', async () => {
    const t = text(await render(basePost));
    const meta = t.indexOf('March 10, 2026');
    const title = t.indexOf('A Card Title');
    const desc = t.indexOf('A short card description.');
    expect(meta).toBeGreaterThanOrEqual(0);
    expect(meta).toBeLessThan(title);
    expect(title).toBeLessThan(desc);
  });

  it('omits the description element when there is no description', async () => {
    const html = await render(withData({ description: undefined }));
    expect(html).toContain('A Card Title');
    expect(html).not.toMatch(/<p\b[^>]*>\s*<\/p>/);
    expect(text(html)).toMatch(/A Card Title$/);
  });

  it('wraps the title text in a <span> inside the heading (it carries the hover underline)', async () => {
    const html = stripStyles(await render(basePost));
    expect(html).toMatch(/<h2\b[^>]*>\s*<span\b[^>]*>\s*A Card Title\s*<\/span>\s*<\/h2>/);
  });

  it('renders no tags and no "Read more"', async () => {
    const html = await render(basePost);
    for (const tag of basePost.data.tags) expect(html).not.toContain(tag);
    expect(html).not.toMatch(/read more/i);
  });
});
