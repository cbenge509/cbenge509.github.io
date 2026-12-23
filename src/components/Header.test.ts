import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import {describe, it, expect} from 'vitest';
import Header from './Header.astro';

const render = async (path: string) => {
  const container = await AstroContainer.create();
  return container.renderToString(Header, {
    request: new Request(`https://cbenge509.github.io${path}`),
  });
};

describe('Header', () => {
  it('lists Work, Papers and About in that order', async () => {
    const html = await render('/');
    const hrefs = [
      ...html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>\s*(\w+)/g),
    ].map(m => [m[1], m[2]]);
    expect(hrefs).toEqual([
      ['/projects/', 'Work'],
      ['/publications/', 'Papers'],
      ['/about/', 'About'],
    ]);
  });

  it('marks only the current page link', async () => {
    const html = await render('/publications/');
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
    expect(html).toMatch(
      /<a[^>]*href="\/publications\/"[^>]*aria-current="page"/,
    );
  });

  it('marks no link on a project page', async () => {
    const html = await render('/projects/bertvision/');
    expect(html).not.toContain('aria-current');
  });

  it('shows the name as plain text on the homepage', async () => {
    const html = await render('/');
    expect(html).toMatch(/<span[^>]*>\s*Cris Benge\s*<\/span>/);
    expect(html).not.toContain('href="/"');
  });

  it('links the name home on other pages', async () => {
    const html = await render('/about/');
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>\s*Cris Benge\s*<\/a>/);
  });

  it('has no menu button, only the theme button', async () => {
    const html = await render('/');
    expect(html.match(/<button/g)).toHaveLength(1);
  });
});
