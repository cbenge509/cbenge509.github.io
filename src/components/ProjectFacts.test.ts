import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import ProjectFacts from './ProjectFacts.astro';

const terms = (html: string) =>
  [...html.matchAll(/<dt[^>]*>([^<]+)<\/dt>/g)].map(m => m[1].trim());

const base = {
  when: 'Spring 2021',
  where: 'UC Berkeley',
  links: [
    {label: 'See the results', url: 'https://example.com/results'},
    {label: 'See the code', url: 'https://example.com/code'},
  ],
};

describe('ProjectFacts', () => {
  it('lists when, where, with whom and my part', async () => {
    const html = await renderComponent(ProjectFacts, {
      props: {...base, people: 'Two classmates', part: 'I led it.'},
    });
    expect(terms(html)).toEqual(['When', 'Where', 'With', 'My part']);
    expect(html).toMatch(/<dd[^>]*>\s*Two classmates\s*<\/dd>/);
    expect(html).toMatch(/<dd[^>]*>\s*I led it\.\s*<\/dd>/);
  });

  it('leaves out "With" and "My part" when there are none', async () => {
    const html = await renderComponent(ProjectFacts, {props: base});
    expect(terms(html)).toEqual(['When', 'Where']);
  });

  it('lists the links in order, each with a focus ring', async () => {
    const html = await renderComponent(ProjectFacts, {props: base});
    const links = [
      ...html.matchAll(/<a[^>]*href="([^"]+)"[^>]*>\s*([^<]+?)\s*<\/a>/g),
    ].map(m => [m[1], m[2]]);
    expect(links).toEqual([
      ['https://example.com/results', 'See the results'],
      ['https://example.com/code', 'See the code'],
    ]);
    expect(html.match(/<a[^>]*focus-ring/g)).toHaveLength(2);
  });
});
