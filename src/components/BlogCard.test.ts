import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
// Contract: src/components/BlogCard.astro takes a single `post` prop shaped like
// a `CollectionEntry<'blog'>` ({ id, data: { title, pubDate, description?, heroImage?, tags } }).
import BlogCard from './BlogCard.astro';

const basePost = {
  id: 'some-post',
  collection: 'blog',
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

const anchors = (html: string) => html.match(/<a\b[^>]*>/g) ?? [];

describe('BlogCard', () => {
  it('wraps the card in exactly one link to /blog/<id>', async () => {
    const html = await render(basePost);
    const links = anchors(html);
    expect(links).toHaveLength(1);
    expect(links[0]).toMatch(/href="\/blog\/some-post"/);
  });

  it('renders no <img> when heroImage is absent', async () => {
    const html = await render(basePost);
    expect(html).not.toMatch(/<img\b/);
  });

  it('renders the hero <img> with the given src when heroImage is present', async () => {
    const html = await render({ ...basePost, data: { ...basePost.data, heroImage: '/blog/x.jpg' } });
    expect(html).toMatch(/<img\b[^>]*src="\/blog\/x\.jpg"/);
  });

  it('renders title, description, date, "Read more" and every tag', async () => {
    const html = await render(basePost);
    expect(html).toContain('A Card Title');
    expect(html).toContain('A short card description.');
    expect(html).toMatch(/Mar(ch)?\.? 10,? 2026/);
    expect(html).toMatch(/read more/i);
    for (const tag of basePost.data.tags) expect(html).toMatch(new RegExp(`>\\s*${tag}\\s*<`));
  });

  it('renders no tag chips when tags is empty', async () => {
    const html = await render({ ...basePost, data: { ...basePost.data, tags: [] } });
    for (const tag of basePost.data.tags) expect(html).not.toContain(tag);
  });

  it('does not show reading time', async () => {
    const html = await render(basePost);
    expect(html).not.toMatch(/min(ute)?s? read/i);
  });
});
