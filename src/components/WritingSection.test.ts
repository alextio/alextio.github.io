import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
// Contract: src/components/WritingSection.astro takes `posts` (blog entries shaped like
// `CollectionEntry<'blog'>`, any order), `limit` (default 3) and an optional `class`.
// It calls `recentPosts(posts, limit)` and renders `<section id="blog">` with a header row
// (SectionLabel "01" / "Writing" as the h2, plus a "See all" link to /blog only when there are
// more than `limit` posts), then a <ul> of BlogCard rows (newest first). No getCollection.
import WritingSection from './WritingSection.astro';

type FakePost = {
  id: string;
  collection: 'blog';
  body?: string;
  data: { title: string; pubDate: Date; description?: string; heroImage?: string; tags: string[] };
};

/** `n` fake posts, `post-1` oldest ... `post-n` newest, alternating heroImage and body. */
const makePosts = (n: number): FakePost[] =>
  Array.from({ length: n }, (_, i) => {
    const k = i + 1;
    return {
      id: `post-${k}`,
      collection: 'blog' as const,
      ...(k % 2 === 0 ? { body: 'some words in the body of this post' } : {}),
      data: {
        title: `Post number ${k}`,
        pubDate: new Date(Date.UTC(2026, 0, k * 3, 12)),
        description: `Description ${k}.`,
        ...(k % 2 === 1 ? { heroImage: `/blog/post-${k}.jpg` } : {}),
        tags: [],
      },
    };
  });

/** Deterministic shuffle so input order differs from both oldest- and newest-first. */
const shuffled = <T>(xs: T[]): T[] => {
  const order = [2, 4, 0, 3, 1, 6, 5];
  const picked = order.filter((i) => i < xs.length).map((i) => xs[i]);
  return picked.length === xs.length ? picked : [...xs].reverse();
};

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (props: Record<string, unknown>) => container.renderToString(WritingSection, { props });
const stripStyles = (html: string) => html.replace(/<style[\s\S]*?<\/style>/g, '');

/** hrefs of all <a> tags, in document order. */
const hrefs = (html: string) =>
  [...stripStyles(html).matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map((m) => m[1]);
const rowHrefs = (html: string) => hrefs(html).filter((h) => h.startsWith('/blog/'));
const seeAllAnchors = (html: string) =>
  [...stripStyles(html).matchAll(/<a\b[^>]*\bhref="\/blog"[^>]*>([\s\S]*?)<\/a>/g)];
/** Visible text with tags stripped and whitespace collapsed. */
const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
/** Text exposed to assistive tech: drops aria-hidden spans (decorative line/arrow). */
const accessibleText = (html: string) =>
  text(html.replace(/<(span)\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, ''));

describe('WritingSection', () => {
  it('renders <section id="blog"> with an h2 containing "Writing"', async () => {
    const html = stripStyles(await render({ posts: makePosts(2) }));
    expect(html).toMatch(/<section\b[^>]*\bid="blog"/);
    expect(html).toMatch(/<h2\b[^>]*>\s*Writing\s*<\/h2>/);
  });

  it('5 shuffled posts: exactly 3 row links, newest first, the 2 oldest omitted', async () => {
    const posts = makePosts(5);
    const html = await render({ posts: shuffled(posts) });
    expect(rowHrefs(html)).toEqual(['/blog/post-5', '/blog/post-4', '/blog/post-3']);
    expect(html).not.toContain('/blog/post-1"');
    expect(html).not.toContain('/blog/post-2"');
    expect(html).not.toContain('Post number 1<');
    expect(html).not.toContain('Post number 2<');
  });

  it('5 posts: exactly one "See all" link to /blog, before the <ul>, in the header row', async () => {
    const html = stripStyles(await render({ posts: shuffled(makePosts(5)) }));
    const seeAll = seeAllAnchors(html);
    expect(seeAll).toHaveLength(1);
    expect(accessibleText(seeAll[0][1])).toBe('See all');

    const seeAllAt = seeAll[0].index!;
    const ulAt = html.search(/<ul\b/);
    const headingAt = html.search(/<h2\b/);
    expect(ulAt).toBeGreaterThan(-1);
    expect(headingAt).toBeGreaterThan(-1);
    expect(seeAllAt).toBeLessThan(ulAt);
    expect(headingAt).toBeLessThan(seeAllAt);
    // Same header row: nothing between the heading and the link opens a new block like <ul>.
    expect(html.slice(headingAt, seeAllAt)).not.toMatch(/<ul\b/);
  });

  it('4 posts: "See all" is present (boundary)', async () => {
    const html = await render({ posts: makePosts(4) });
    expect(seeAllAnchors(html)).toHaveLength(1);
    expect(rowHrefs(html)).toHaveLength(3);
  });

  it.each([
    [3, ['/blog/post-3', '/blog/post-2', '/blog/post-1']],
    [1, ['/blog/post-1']],
    [0, []],
  ])('%i posts: no "See all", no bare /blog link, all rows shown', async (n, expected) => {
    const html = await render({ posts: shuffled(makePosts(n)) });
    expect(seeAllAnchors(html)).toHaveLength(0);
    expect(hrefs(html)).not.toContain('/blog');
    expect(text(stripStyles(html))).not.toMatch(/see all/i);
    expect(rowHrefs(html)).toEqual(expected);
    expect(stripStyles(html).match(/<li\b/g) ?? []).toHaveLength(n);
  });

  it('limit={2} with 3 posts: 2 rows and "See all" present', async () => {
    const html = await render({ posts: makePosts(3), limit: 2 });
    expect(rowHrefs(html)).toEqual(['/blog/post-3', '/blog/post-2']);
    expect(seeAllAnchors(html)).toHaveLength(1);
  });

  it('has no page-load `.enter` entrance (rows reveal on scroll instead)', async () => {
    const html = stripStyles(await render({ posts: makePosts(3) }));
    expect(html).not.toMatch(/class="[^"]*\benter\b[^"]*"/);
  });

  it('section spacing: pt-8 sm:pt-12, keeps pb-40 and scroll-mt-16, drops the old pt-24 / sm:pt-40', async () => {
    const html = stripStyles(await render({ posts: makePosts(1) }));
    const cls = /<section\b[^>]*\bclass="([^"]*)"/.exec(html)?.[1].split(/\s+/) ?? [];
    expect(cls).toEqual(expect.arrayContaining(['pt-8', 'sm:pt-12', 'pb-40', 'scroll-mt-16']));
    expect(cls).not.toContain('pt-24');
    expect(cls).not.toContain('sm:pt-40');
  });

  it('does not mutate the input array', async () => {
    const posts = shuffled(makePosts(5));
    const before = posts.map((p) => p.id);
    await render({ posts });
    expect(posts.map((p) => p.id)).toEqual(before);
    expect(posts).toHaveLength(5);
  });
});
