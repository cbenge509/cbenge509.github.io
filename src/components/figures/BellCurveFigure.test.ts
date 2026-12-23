import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import {bell} from '../../utils/figures/layouts';
import BellCurveFigure from './BellCurveFigure.astro';

describe('BellCurveFigure', () => {
  it('rests as a lit bell curve of 120 dots', async () => {
    const html = await renderComponent(BellCurveFigure);
    expect(html.match(/<circle/g)).toHaveLength(120);
    expect(html.match(/<circle[^>]*data-lit/g)).toHaveLength(120);
    const [x, y] = bell()[0];
    expect(html).toContain(`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`);
  });

  it('is marked for the motion script and hidden from screen readers', async () => {
    const root =
      (await renderComponent(BellCurveFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="curve"');
    expect(root).toContain('aria-hidden="true"');
  });
});
