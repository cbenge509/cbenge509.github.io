import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import {describe, it, expect} from 'vitest';
import ThemeToggle from './ThemeToggle.astro';

describe('ThemeToggle', () => {
  const render = async () => {
    const container = await AstroContainer.create();
    return container.renderToString(ThemeToggle);
  };

  it('is a labelled button at least 44px square', async () => {
    const html = await render();
    const button = html.match(/<button[^>]*>/)?.[0] ?? '';
    expect(button).toContain('type="button"');
    expect(button).toContain('aria-label="Switch between light and dark"');
    expect(button).toMatch(/\bsize-11\b/);
    expect(button).toContain('focus-ring');
  });

  it('shows the moon in light and the sun in dark', async () => {
    const html = await render();
    const moon = html.match(/<path[^>]*data-icon="moon"[^>]*>/)?.[0] ?? '';
    const sun = html.match(/<g[^>]*data-icon="sun"[^>]*>/)?.[0] ?? '';
    expect(moon).toContain('dark:hidden');
    expect(sun).toMatch(/class="hidden dark:inline"/);
  });

  it('passes extra classes through', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(ThemeToggle, {
      props: {class: 'extra-class'},
    });
    expect(html).toContain('extra-class');
  });
});
