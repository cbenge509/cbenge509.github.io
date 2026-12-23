import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import MemoryFigure from './MemoryFigure.astro';

describe('MemoryFigure', () => {
  it('rests on the warning pattern with the failing chip marked', async () => {
    const html = await renderComponent(MemoryFigure);
    expect(html.match(/<rect/g)).toHaveLength(180);
    expect(html.match(/<rect[^>]*data-day/g)).toHaveLength(18);
    expect(html.match(/<rect[^>]*data-target/g)).toHaveLength(1);
    expect(html.match(/<rect[^>]*data-lit/g)).toHaveLength(19);
    expect(html.replace(/<[^>]+>/g, ' ')).toContain(
      'Replace it before it fails',
    );
  });

  it('is marked for the motion script and carries its five captions', async () => {
    const html = await renderComponent(MemoryFigure);
    const root = html.match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="stim"');
    expect(root).toContain('aria-hidden="true"');
    const captions = JSON.parse(
      (root.match(/data-captions="([^"]*)"/)?.[1] ?? '').replaceAll(
        '&quot;',
        '"',
      ),
    ) as string[];
    expect(captions).toHaveLength(5);
    expect(captions[0]).toBe('A healthy memory chip');
    expect(captions[4]).toBe('Replace it before it fails');
  });
});
