import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import SharedPartsFigure from './SharedPartsFigure.astro';

describe('SharedPartsFigure', () => {
  it('rests with the dropped machines and the shared part marked', async () => {
    const html = await renderComponent(SharedPartsFigure);
    expect(html.match(/<rect[^>]*data-server/g)).toHaveLength(6);
    expect(html.match(/<rect[^>]*data-part/g)).toHaveLength(6);
    expect(html.match(/<rect[^>]*data-share/g)).toHaveLength(3);
    expect(html.match(/<rect[^>]*data-down/g)).toHaveLength(16);
    expect(html.match(/<rect[^>]*data-lit/g)).toHaveLength(19);
    expect(html.match(/<rect/g)).toHaveLength(6 + 6 + 72);
    expect(html.replace(/<[^>]+>/g, ' ')).toContain(
      'The servers that lose machines share a part',
    );
  });

  it('is marked for the motion script and carries its three captions', async () => {
    const root =
      (await renderComponent(SharedPartsFigure)).match(/<div[^>]*>/)?.[0] ?? '';
    expect(root).toContain('data-fig="vm"');
    expect(root).toContain('aria-hidden="true"');
    expect(root).toContain('Some of the machines drop');
  });
});
