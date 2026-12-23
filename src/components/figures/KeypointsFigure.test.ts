import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import KeypointsFigure from './KeypointsFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('KeypointsFigure', () => {
  it('rests with all fifteen points in place', async () => {
    const html = await renderComponent(KeypointsFigure);
    expect(count(html, /<circle/g)).toBe(15);
    expect(root(html)).toContain('data-fig="keypoints"');
    expect(root(html)).toContain('data-on');
    expect(root(html)).toContain('aria-hidden="true"');
    expect(html).toMatch(/<image[^>]*href="[^"]*cris-96px/);
  });
});
