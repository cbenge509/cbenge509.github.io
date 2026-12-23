import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import HeroGrid from './HeroGrid.astro';

const text = (html: string) =>
  html
    .replace(/<(style|script|noscript)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

describe('HeroGrid', () => {
  it('labels the canvas for screen readers', async () => {
    const html = await renderComponent(HeroGrid);
    expect(html).toMatch(
      /<canvas[^>]*role="img"[^>]*aria-label="A grid of dots that thins out until only a few are left, then fills again\."/,
    );
  });

  it('shows the finished caption and carries the other one for the script', async () => {
    const html = await renderComponent(HeroGrid);
    expect(text(html)).toBe(
      'A typical year at work; only a couple dozen reach production.',
    );
    expect(html).toContain(
      'data-full="A typical year at work; we build hundreds of prototypes."',
    );
  });

  it('hides the canvas when scripts are off and reserves its height otherwise', async () => {
    const html = await renderComponent(HeroGrid);
    expect(html).toMatch(/<noscript>\s*<style>[^<]*display:\s*none/);
    expect(html).toMatch(
      /<canvas[^>]*aspect-\[24\/20\][^>]*desk:aspect-\[48\/10\]/,
    );
  });
});
