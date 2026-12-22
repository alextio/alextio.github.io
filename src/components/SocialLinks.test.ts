import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { beforeAll, describe, expect, it } from 'vitest';
import { socials } from '../lib/socials';
import SocialLinks from './SocialLinks.astro';

let container: AstroContainer;
beforeAll(async () => {
  container = await AstroContainer.create();
});

const render = (props: Record<string, unknown> = {}) => container.renderToString(SocialLinks, { props });

describe('SocialLinks', () => {
  it('renders one labelled external link with its icon per profile', async () => {
    const links = (await render()).match(/<a\b[\s\S]*?<\/a>/g) ?? [];
    const profiles = Object.values(socials);
    expect(links).toHaveLength(profiles.length);
    profiles.forEach(({ name, href, path }, i) => {
      expect(links[i]).toContain(`href="${href}"`);
      expect(links[i]).toContain(`aria-label="${name}"`);
      expect(links[i]).toContain('target="_blank"');
      expect(links[i]).toContain('rel="noopener noreferrer"');
      expect(links[i]).toMatch(/<svg\b[^>]*aria-hidden="true"/);
      expect(links[i]).toContain(`d="${path}"`);
    });
  });

  it('merges `class` onto the wrapper', async () => {
    expect(await render({ class: 'custom-x' })).toMatch(/<div\b[^>]*class="[^"]*\bcustom-x\b/);
  });
});
