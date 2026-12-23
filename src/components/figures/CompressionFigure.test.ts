import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import CompressionFigure from './CompressionFigure.astro';

describe('CompressionFigure', () => {
  it('rests with one dot of 209 lit: our model, to scale', async () => {
    const html = await renderComponent(CompressionFigure);
    expect(html.match(/<circle/g)).toHaveLength(209);
    expect(html.match(/<circle[^>]*data-keep/g)).toHaveLength(1);
    expect(html.match(/<circle[^>]*data-lit/g)).toHaveLength(1);
    expect(html.replace(/<[^>]+>/g, ' ')).toContain('Our model, to scale');
  });

  it('is marked for the motion script and carries both captions', async () => {
    const root =
      (await renderComponent(CompressionFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="comp"');
    expect(root).toContain('aria-hidden="true"');
    expect(root).toContain('BERT base, one dot for every 1/209th');
  });
});
