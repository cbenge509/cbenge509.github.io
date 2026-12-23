import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import {follow} from '../../utils/figures/layouts';
import FollowFigure from './FollowFigure.astro';

describe('FollowFigure', () => {
  it('rests with the lead and six teammates in the last of four boxes', async () => {
    const html = await renderComponent(FollowFigure);
    expect(html.match(/<rect/g)).toHaveLength(4);
    expect(html.match(/<circle/g)).toHaveLength(7);
    expect(html.match(/<circle[^>]*data-lead/g)).toHaveLength(1);
    for (const [x, y] of follow(3)) {
      expect(html).toContain(`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
    }
  });

  it('is marked for the motion script and hidden from screen readers', async () => {
    const root =
      (await renderComponent(FollowFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="follow"');
    expect(root).toContain('aria-hidden="true"');
  });
});
