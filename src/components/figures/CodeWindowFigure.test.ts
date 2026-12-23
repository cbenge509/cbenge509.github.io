import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import {FINISHED_FRAME} from '../../utils/figures/code-window';
import CodeWindowFigure from './CodeWindowFigure.astro';

describe('CodeWindowFigure', () => {
  it('shows the finished BASIC run with a block cursor', async () => {
    const html = await renderComponent(CodeWindowFigure);
    const shown = (
      html.match(/<pre[^>]*>([\s\S]*?)<\/pre>/)?.[1] ?? ''
    ).replaceAll('&quot;', '"');
    expect(shown).toBe(FINISHED_FRAME.text + '\u2588');
    expect(html).toMatch(/<pre[^>]*data-program="basic"/);
  });

  it('is marked for the motion script and hidden from screen readers', async () => {
    const root =
      (await renderComponent(CodeWindowFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="basic"');
    expect(root).toContain('aria-hidden="true"');
  });
});
