import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import LeakFigure from './LeakFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('LeakFigure', () => {
  it('rests with the leaked documents lit', async () => {
    const html = await renderComponent(LeakFigure);
    expect(count(html, /<circle/g)).toBe(100);
    expect(count(html, /<circle[^>]*data-keep/g)).toBe(21);
    expect(count(html, /<circle[^>]*data-lit/g)).toBe(21);
    expect(html).toContain('Already in the training data');
    expect(root(html)).toContain('data-fig="leak"');
    expect(root(html)).toContain('aria-hidden="true"');
  });
});
