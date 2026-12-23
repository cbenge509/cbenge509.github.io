import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import {describe, it, expect} from 'vitest';
import BaseLayout from './BaseLayout.astro';

const render = async (props: Record<string, unknown>) => {
  const container = await AstroContainer.create();
  return container.renderToString(BaseLayout, {
    props,
    slots: {default: '<h1>Page heading</h1>'},
  });
};

describe('BaseLayout', () => {
  it('wraps the page in one main, after the header and before the footer', async () => {
    const html = await render({title: 'Work', description: 'About work.'});
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toMatch(
      /<header[\s\S]*<main id="main-content"[^>]*>\s*<h1>Page heading<\/h1>\s*<\/main>[\s\S]*<footer/,
    );
  });

  it('puts the skip link first in the body', async () => {
    const html = await render({description: 'x'});
    expect(html).toMatch(/<body[^>]*>\s*<a\s+href="#main-content"/);
    expect(html).toContain('Skip to content');
  });

  it('passes title and description to the head', async () => {
    const html = await render({title: 'Work', description: 'About work.'});
    expect(html).toContain('<title>Work | Cris Benge</title>');
    expect(html).toContain('name="description" content="About work."');
    expect(html).toContain('lang="en"');
  });

  it('adds person data and noindex only when asked', async () => {
    const plain = await render({description: 'x'});
    expect(plain).not.toContain('application/ld+json');
    expect(plain).not.toContain('noindex');
    const full = await render({
      description: 'x',
      includePersonSchema: true,
      noIndex: true,
    });
    expect(full).toContain('application/ld+json');
    expect(full).toContain('noindex');
  });

  it('preloads the font from this site and sets the theme before paint', async () => {
    const html = await render({description: 'x'});
    expect(html).toMatch(
      /<link rel="preload" href="\/[^"]*onest-latin-wght-normal[^"]*\.woff2" as="font"/,
    );
    expect(html).not.toContain('fonts.googleapis.com');
    expect(html).toContain("localStorage.getItem('theme')");
  });
});
