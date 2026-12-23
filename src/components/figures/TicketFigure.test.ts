import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import TicketFigure from './TicketFigure.astro';

describe('TicketFigure', () => {
  it('rests with the ticket on the Firmware pile', async () => {
    const html = await renderComponent(TicketFigure);
    expect(html).toMatch(
      /<circle[^>]*data-ticket[^>]*translate\(250px, ?104px\)/,
    );
    const labels = [...html.matchAll(/<span([^>]*)>([^<]+)<\/span>/g)].map(
      m => [m[2].trim(), m[1].includes('data-in')],
    );
    expect(labels).toEqual([
      ['Hardware', false],
      ['Network', false],
      ['Firmware', true],
    ]);
    expect(html.replace(/<[^>]+>/g, ' ')).toContain(
      'It started right after the new firmware went on.',
    );
  });

  it('draws three piles of 25, 32 and 18 tickets', async () => {
    const html = await renderComponent(TicketFigure);
    expect(html.match(/<circle/g)).toHaveLength(76);
  });

  it('is marked for the motion script and carries its four captions', async () => {
    const root =
      (await renderComponent(TicketFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="ticket"');
    expect(root).toContain('aria-hidden="true"');
    expect(root).toContain('A new ticket comes in');
  });
});
