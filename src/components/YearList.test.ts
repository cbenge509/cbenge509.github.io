import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import YearList from './YearList.astro';

const items = [
  {year: 2026, name: 'Manager Excellence Award'},
  {year: 2020, name: 'Hero Award, Microsoft'},
];

describe('YearList', () => {
  it('lists each item after its year, in the order given', async () => {
    const html = await renderComponent(YearList, {props: {items}});
    expect(html).toMatch(/^<ul/);
    const rows = [
      ...html.matchAll(
        /<li[^>]*>\s*<span[^>]*>(\d+)<\/span>\s*([^<]+?)\s*<\/li>/g,
      ),
    ].map(m => [Number(m[1]), m[2]]);
    expect(rows).toEqual(items.map(item => [item.year, item.name]));
  });

  it('colors the year with the accent in both themes', async () => {
    const html = await renderComponent(YearList, {props: {items}});
    expect(html).toMatch(
      /<span class="[^"]*text-accent[^"]*dark:text-accent-dark/,
    );
  });
});
