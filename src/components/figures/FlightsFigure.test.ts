import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import FlightsFigure from './FlightsFigure.astro';

/** A decorative picture: Astro prints an empty alt as a bare attribute. */
const EMPTY_ALT = /<img[^>]*\salt(="")?[\s>]/g;

describe('FlightsFigure', () => {
  it('is one decorative picture that loads lazily', async () => {
    const html = await renderComponent(FlightsFigure);
    expect(html.match(/<img/g)).toHaveLength(1);
    expect(html.match(EMPTY_ALT)).toHaveLength(1);
    expect(html).toContain('flights-map');
    expect(html).toContain('loading="lazy"');
  });

  it('turns dark with the theme', async () => {
    const html = await renderComponent(FlightsFigure);
    expect(html).toContain('dark:invert-[.91]');
    expect(html).toContain('dark:hue-rotate-180');
  });

  it('is see-through on cards and vivid when large', async () => {
    expect(await renderComponent(FlightsFigure)).toContain('opacity-50');
    expect(
      await renderComponent(FlightsFigure, {props: {large: true}}),
    ).not.toContain('opacity-50');
  });
});
