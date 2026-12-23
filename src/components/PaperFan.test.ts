import type {CollectionEntry} from 'astro:content';
import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import page from '../assets/images/paper-stim.webp';
import PaperFan from './PaperFan.astro';

const papers = ['stim', 'ticket', 'bert', 'comp', 'vm'].map(
  (id, i) =>
    ({
      id,
      collection: 'publications',
      data: {title: `Paper ${id}`, firstPage: page, order: i + 1},
    }) as unknown as CollectionEntry<'publications'>,
);

describe('PaperFan', () => {
  it('is a labelled nav with one link per paper, to its section', async () => {
    const html = await renderComponent(PaperFan, {props: {papers}});
    expect(html).toMatch(/^<nav[^>]*aria-label="Jump to a paper"/);
    const hrefs = [...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map(m => m[1]);
    expect(hrefs).toEqual(['#stim', '#ticket', '#bert', '#comp', '#vm']);
    expect(html.match(/<a[^>]*focus-ring/g)).toHaveLength(5);
  });

  it("names each page picture by its paper's title", async () => {
    const html = await renderComponent(PaperFan, {props: {papers}});
    const alts = [...html.matchAll(/<img[^>]*alt="([^"]+)"/g)].map(m => m[1]);
    expect(alts).toEqual(papers.map(paper => paper.data.title));
  });

  it('fans the pages out by their place in the row', async () => {
    const html = await renderComponent(PaperFan, {props: {papers}});
    const places = [...html.matchAll(/style="--i:(\d)"/g)].map(m => m[1]);
    expect(places).toEqual(['0', '1', '2', '3', '4']);
  });
});
