import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import NucleiFigure from './NucleiFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
/** A decorative picture: Astro prints an empty alt as a bare attribute. */
const EMPTY_ALT = /<img[^>]*\salt(="")?[\s>]/g;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('NucleiFigure', () => {
  it('rests with the outlines showing over the slide', async () => {
    const html = await renderComponent(NucleiFigure);
    expect(count(html, /<img/g)).toBe(2);
    expect(count(html, EMPTY_ALT)).toBe(2);
    expect(root(html)).toContain('data-fig="nuclei"');
    expect(root(html)).toContain('data-on');
    expect(html).toMatch(/<img[^>]*data-over/);
  });
});
