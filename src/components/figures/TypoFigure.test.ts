import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import TypoFigure from './TypoFigure.astro';

const count = (html: string, pattern: RegExp) =>
  (html.match(pattern) ?? []).length;
const root = (html: string) => html.match(/<(div|svg)[^>]*>/)?.[0] ?? '';

describe('TypoFigure', () => {
  it('rests on the sound-alike mistake and its rating', async () => {
    const html = await renderComponent(TypoFigure);
    expect(html).toMatch(/<u[^>]*>Their<\/u> going to love it there\./);
    expect(html.replace(/<[^>]+>/g, '')).toContain(
      'Intelligence rated 3.4 out of 7',
    );
    expect(count(html, /<i\b/g)).toBe(35);
    expect(count(html, /<i[^>]*data-lit/g)).toBe(17);
  });

  it('is marked for the motion script and hidden from screen readers', async () => {
    const tag = root(await renderComponent(TypoFigure));
    expect(tag).toContain('data-fig="typo"');
    expect(tag).toContain('aria-hidden="true"');
  });

  it('carries all three posts for the script', async () => {
    const html = await renderComponent(TypoFigure);
    const posts = JSON.parse(
      (html.match(/data-posts="([^"]*)"/)?.[1] ?? '').replaceAll('&quot;', '"'),
    ) as {mark: string; rating: number}[];
    expect(posts.map(post => post.mark)).toEqual(['', 'lvoe', 'Their']);
    expect(posts.map(post => post.rating)).toEqual([4.56, 4.01, 3.42]);
  });
});
