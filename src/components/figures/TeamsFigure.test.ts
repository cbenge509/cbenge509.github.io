import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import TeamsFigure from './TeamsFigure.astro';

describe('TeamsFigure', () => {
  it('rests as small teams again, every dot lit', async () => {
    const html = await renderComponent(TeamsFigure);
    expect(html.match(/<circle/g)).toHaveLength(120);
    expect(html.match(/<circle[^>]*data-lit/g)).toHaveLength(120);
    expect(html).not.toContain('opacity:0');
    expect(html.replace(/<[^>]+>/g, ' ')).toContain('Small teams again');
  });

  it('is marked for the motion script and carries its three captions', async () => {
    const root =
      (await renderComponent(TeamsFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="teams"');
    expect(root).toContain('aria-hidden="true"');
    expect(root).toContain('A small team');
    expect(root).toContain('A very big one');
  });
});
