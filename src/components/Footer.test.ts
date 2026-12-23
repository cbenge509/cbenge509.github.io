import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import {describe, it, expect} from 'vitest';
import Footer from './Footer.astro';

describe('Footer', () => {
  it('holds one sentence and the two profile links, nothing else', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer);
    const text = html
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    expect(text).toBe(
      'LinkedIn is the easiest way to reach me. LinkedIn GitHub',
    );
    const hrefs = [...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map(m => m[1]);
    expect(hrefs).toEqual([
      'https://www.linkedin.com/in/crisbenge/',
      'https://github.com/cbenge509',
    ]);
  });

  it('gives each link a focus ring', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Footer);
    expect(html.match(/<a[^>]*focus-ring/g)).toHaveLength(2);
  });
});
