import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import PodcastFigure from './PodcastFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('PodcastFigure', () => {
  it('draws the sound wave as 24 columns of dots', async () => {
    const html = await renderComponent(PodcastFigure);
    expect(count(html, /<g\b/g)).toBe(24);
    expect(count(html, /<circle/g)).toBe(109);
    expect(root(html)).toContain('data-fig="podcast"');
    expect(root(html)).toContain('aria-hidden="true"');
  });
});
