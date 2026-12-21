import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
// Contract: src/components/SectionLabel.astro, props `index` (string), `label` (string),
// `as` (heading tag, default 'h2'), `class` (merged onto the wrapper). Renders the index
// with aria-hidden="true", the label as the heading element, then a 1px gradient rule.
import SectionLabel from './SectionLabel.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (props: Record<string, unknown>) =>
  container.renderToString(SectionLabel, { props }).then((h) => h.replace(/<style[\s\S]*?<\/style>/g, '').trim());

/** Text of `html` with every aria-hidden="true" element removed, whitespace collapsed. */
const accessibleText = (html: string) =>
  html
    .replace(/<(\w+)\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

describe('SectionLabel', () => {
  it('renders the label as an h2 by default', async () => {
    const html = await render({ index: '01', label: 'Writing' });
    const h2 = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
    expect(h2).not.toBeNull();
    expect(accessibleText(h2![1])).toBe('Writing');
    expect(html).not.toMatch(/<h1\b/);
  });

  it('renders the heading as the tag given in `as`', async () => {
    const html = await render({ index: '01', label: 'Writing', as: 'h1' });
    const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
    expect(h1).not.toBeNull();
    expect(accessibleText(h1![1])).toBe('Writing');
    expect(html).not.toMatch(/<h2\b/);
  });

  it('renders the index with aria-hidden="true"', async () => {
    const html = await render({ index: '01', label: 'Writing' });
    expect(html).toMatch(/<(\w+)\b[^>]*aria-hidden="true"[^>]*>\s*01\s*<\/\1>/);
    // Only the label is exposed to assistive tech.
    expect(accessibleText(html)).toBe('Writing');
  });

  it('renders the given index and label text', async () => {
    const html = await render({ index: '02', label: 'Projects' });
    expect(html).toMatch(/aria-hidden="true"[^>]*>\s*02\s*</);
    expect(accessibleText(html)).toBe('Projects');
  });

  it('merges `class` onto the wrapper element, which contains the heading', async () => {
    const html = await render({ index: '01', label: 'Writing', class: 'custom-x' });
    const first = html.match(/^<(\w+)\b[^>]*>/);
    expect(first).not.toBeNull();
    expect(first![0]).toMatch(/class="[^"]*\bcustom-x\b[^"]*"/);
    expect(first![1]).not.toMatch(/^h[1-6]$/);
  });
});
