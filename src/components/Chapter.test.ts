import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import Chapter from './Chapter.astro';

const render = (props: Record<string, unknown>) =>
  renderComponent(Chapter, {
    props: {heading: 'A heading.', flip: false, tinted: false, ...props},
    slots: {default: '<p>Body text.</p>', figure: '<svg data-probe></svg>'},
  });

describe('Chapter', () => {
  it('is a section with an h2, the text and the figure', async () => {
    const html = await render({id: 'ticket'});
    expect(html).toMatch(/^<section[^>]*id="ticket"/);
    expect(html).toMatch(
      /<h2[^>]*>\s*A heading\.\s*<\/h2>\s*<p>Body text\.<\/p>/,
    );
    expect(html).toContain('<svg data-probe></svg>');
    expect(html.indexOf('<h2')).toBeLessThan(html.indexOf('data-probe'));
  });

  it('has no id unless given one', async () => {
    expect(await render({})).not.toMatch(/^<section[^>]*\sid=/);
  });

  it('is tinted only when asked, in both themes', async () => {
    expect(await render({tinted: true})).toMatch(
      /^<section[^>]*bg-surface[^>]*dark:bg-surface-dark/,
    );
    expect(await render({})).not.toMatch(/^<section[^>]*bg-surface/);
  });

  it('puts the figure first on desktop only when flipped', async () => {
    expect(await render({flip: true})).toContain('desk:order-first');
    expect(await render({})).not.toContain('desk:order-first');
  });

  it('keeps its heading clear of the header when jumped to', async () => {
    expect(await render({id: 'x'})).toMatch(/^<section[^>]*scroll-mt-/);
  });
});
