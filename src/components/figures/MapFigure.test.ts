import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import MapFigure from './MapFigure.astro';

/** A decorative picture: Astro prints an empty alt as a bare attribute. */
const EMPTY_ALT = /<img[^>]*\salt(="")?[\s>]/g;

describe('MapFigure', () => {
  it('is one decorative picture that loads lazily', async () => {
    const html = await renderComponent(MapFigure);
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html.match(EMPTY_ALT)).toHaveLength(1);
    expect(html).toContain('arxiv-map');
    expect(html).toContain('loading="lazy"');
  });

  it('is see-through on cards and vivid when large', async () => {
    expect(await renderComponent(MapFigure)).toContain('opacity-50');
    expect(
      await renderComponent(MapFigure, {props: {large: true}}),
    ).not.toContain('opacity-50');
  });

  it('offers a card-sized file to cards', async () => {
    const html = await renderComponent(MapFigure);
    expect(html).toMatch(/srcset="[^"]* 400w, [^"]* 800w"/);
  });
});
