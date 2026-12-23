import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import {CALENDAR_LABEL, CALENDAR_RADII} from '../data/calendar';
import CodeCalendar from './CodeCalendar.astro';

describe('CodeCalendar', () => {
  it('draws one dot per day with the count as its label', async () => {
    const html = await renderComponent(CodeCalendar);
    expect((html.match(/<circle/g) ?? []).length).toBe(CALENDAR_RADII.length);
    expect(html).toContain(`aria-label="${CALENDAR_LABEL}"`);
    expect(html).toMatch(/<svg[^>]*role="img"/);
  });

  it('can be scrolled by keyboard', async () => {
    const html = await renderComponent(CodeCalendar);
    expect(html).toMatch(/^<div[^>]*tabindex="0"/);
    expect(html).toMatch(/^<div[^>]*overflow-x-auto/);
    expect(html).toMatch(/^<div[^>]*focus-ring/);
    expect(html).toMatch(/^<div[^>]*aria-label="/);
  });
});
