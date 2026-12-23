import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import Timeline from './Timeline.astro';

const text = (html: string) =>
  html
    .replace(/<(style|script|noscript)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

describe('Timeline', () => {
  it('lists six places, newest first', async () => {
    const html = await renderComponent(Timeline);
    const places = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map(m =>
      m[1].trim(),
    );
    expect(places).toEqual([
      'Google',
      'U.S. Federal Government',
      'Microsoft Azure',
      'U.S. Senate',
      'Microsoft, in the field',
      'Where it started: relational databases',
    ]);
  });

  it('puts the year notes beside each place and hides the rail from screen readers', async () => {
    const html = await renderComponent(Timeline);
    expect(text(html)).toContain(
      '2026 Patent granted for predicting memory failures 2025 M.S. in Computer Science, Columbia',
    );
    expect((html.match(/aria-hidden="true"/g) ?? []).length).toBe(6);
  });
});
