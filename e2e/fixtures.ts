/**
 * The sample post the implementer must create at
 * `src/content/blog/hello-world.md` (slug/id: `hello-world`), with the hero
 * image served from `public/blog/sample-hero.jpg`.
 */
export const SAMPLE_POST = {
  id: 'hello-world',
  title: 'Hello, World',
  description: 'A first placeholder post to try out the new blog card and post layout.',
  // pubDate: 2026-01-15 (rendered date may shift by a day depending on TZ)
  dateRegex: /Jan(uary)?\.? 1[45],? 2026/,
  heroImage: '/blog/sample-hero.jpg',
  tags: ['meta', 'astro'],
  // body must contain `## Why this blog` and `### What to expect`
  h2: { text: 'Why this blog', id: 'why-this-blog' },
  h3: { text: 'What to expect', id: 'what-to-expect' },
} as const;

export const isTransparent = (c: string) =>
  c === 'transparent' || /rgba\(.*,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
