import type {CollectionEntry} from 'astro:content';
import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import ProjectCard from './ProjectCard.astro';

const text = (html: string) =>
  html
    .replace(/<(style|script|noscript)[\s\S]*?<\/\1>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

const project = {
  id: 'social-media-intelligence',
  collection: 'projects',
  data: {
    title: 'What typos say about you',
    card: 'We ran a randomized experiment.',
    year: 2021,
    order: 2,
    home: true,
    figure: 'typo',
    lead: 'Lead.',
    when: 'Spring 2021',
    where: 'UC Berkeley',
    links: [],
    sections: [],
  },
} as unknown as CollectionEntry<'projects'>;

describe('ProjectCard', () => {
  it('links its title to the project page, with the card text and year', async () => {
    const html = await renderComponent(ProjectCard, {props: {project}});
    expect(html).toMatch(
      /<h3[^>]*>\s*<a[^>]*href="\/projects\/social-media-intelligence\/"[^>]*>\s*What typos say about you\s*<\/a>\s*<\/h3>/,
    );
    expect(text(html)).toContain('We ran a randomized experiment. 2021');
    expect(html).toContain('data-fig="typo"');
    expect(html).toMatch(/<a[^>]*focus-ring/);
  });

  it('can use an h2 where the page needs one', async () => {
    const html = await renderComponent(ProjectCard, {
      props: {project, heading: 'h2'},
    });
    expect(html).toMatch(/<h2[^>]*>\s*<a/);
    expect(html).not.toContain('<h3');
  });
});
