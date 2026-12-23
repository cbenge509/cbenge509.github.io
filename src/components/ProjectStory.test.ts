import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import diagram from '../assets/images/bertvision-diagram.webp';
import ProjectStory from './ProjectStory.astro';

const sections = [
  {
    title: 'The idea',
    blocks: [
      {type: 'text', text: 'First paragraph.'},
      {type: 'text', text: 'Second paragraph.'},
      {type: 'image', src: diagram, alt: 'A diagram.', caption: 'Left, BERT.'},
    ],
  },
  {
    title: 'What happened',
    blocks: [
      {type: 'text', text: 'It worked.'},
      {type: 'figure', figure: 'typo'},
      {type: 'text', text: 'After the figure.'},
      {
        type: 'bars',
        label: 'Scores',
        note: 'Out of 7.',
        start: 0,
        end: 7,
        rows: [{name: 'Typos', value: 4, shown: '4.0', accent: true}],
      },
    ],
  },
];

describe('ProjectStory', () => {
  it('gives each section an h2 and its paragraphs in order', async () => {
    const html = await renderComponent(ProjectStory, {props: {sections}});
    const text = html
      .replace(/<style[\s\S]*?<\/style>/g, '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ');
    expect(
      [...html.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map(m => m[1]),
    ).toEqual(['The idea', 'What happened']);
    expect(text).toContain('The idea First paragraph. Second paragraph.');
    expect(text.indexOf('It worked.')).toBeLessThan(
      text.indexOf('After the figure.'),
    );
  });

  it('shows a picture with its description and caption', async () => {
    const html = await renderComponent(ProjectStory, {props: {sections}});
    expect(html).toMatch(/<figure[^>]*>\s*<img[^>]*alt="A diagram\."/);
    expect(html).toMatch(/<figcaption[^>]*>\s*Left, BERT\.\s*<\/figcaption>/);
  });

  it('shows a figure at full strength and a bar chart', async () => {
    const html = await renderComponent(ProjectStory, {props: {sections}});
    expect(html).toContain('data-fig="typo"');
    expect(html).not.toContain('aspect-[900/705]');
    expect(html).toMatch(/role="img"[^>]*aria-label="Scores"/);
    expect(html).toContain('Out of 7.');
  });
});
