import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import {DEGREES} from '../../data/profile';
import DegreeStairs from './DegreeStairs.astro';

describe('DegreeStairs', () => {
  it('shows all four steps in place, oldest at the bottom', async () => {
    const html = await renderComponent(DegreeStairs);
    const steps = [...html.matchAll(/<div[^>]*data-step="(\d)"[^>]*>/g)];
    expect(steps.map(m => m[1])).toEqual(['0', '1', '2', '3']);
    for (const step of steps) expect(step[0]).toContain('data-in');
    const shown = [...html.matchAll(/<b[^>]*>([^<]+)<\/b>/g)].map(m => m[1]);
    expect(shown).toEqual(DEGREES.map(d => d.degree));
  });

  it('rests the dot on the top step', async () => {
    const html = await renderComponent(DegreeStairs);
    expect(html).toMatch(/<i[^>]*data-hop[^>]*style="--c:4"/);
  });

  it('gives screen readers the same degrees and schools as an ordered list', async () => {
    const html = await renderComponent(DegreeStairs);
    const list =
      html.match(/<ol class="sr-only"[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? '';
    const items = [...list.matchAll(/<li[^>]*>([^<]+)<\/li>/g)].map(m =>
      m[1].trim(),
    );
    expect(items).toEqual([
      'High school diploma',
      'B.S. in Information Systems, Indiana Wesleyan University',
      'Master of Information and Data Science, UC Berkeley',
      'M.S. in Computer Science, Columbia University',
    ]);
    expect(html).toMatch(/<div[^>]*data-fig="stairs"[^>]*aria-hidden="true"/);
  });
});
