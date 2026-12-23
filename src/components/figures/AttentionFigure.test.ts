import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import AttentionFigure from './AttentionFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('AttentionFigure', () => {
  it('draws 33 arcs over the ten-word sentence', async () => {
    const html = await renderComponent(AttentionFigure);
    expect(count(html, /<path/g)).toBe(33);
    expect(count(html, /<text/g)).toBe(10);
    expect(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).toContain(
      'The part everyone throws away turned out to be useful',
    );
    expect(root(html)).toContain('aria-hidden="true"');
  });

  it('is see-through on cards and vivid when large', async () => {
    expect(root(await renderComponent(AttentionFigure))).toContain(
      'opacity-50',
    );
    expect(
      root(await renderComponent(AttentionFigure, {props: {large: true}})),
    ).not.toContain('opacity-50');
  });
});
