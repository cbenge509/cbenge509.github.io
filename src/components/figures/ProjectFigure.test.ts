import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../../test/helpers/astro-container';
import ProjectFigure from './ProjectFigure.astro';

const render = (figure: string, large = false) =>
  renderComponent(ProjectFigure, {props: {figure, large}});

describe('ProjectFigure', () => {
  it('picks the figure by name', async () => {
    expect(await render('typo')).toContain('data-fig="typo"');
    expect(await render('leak')).toContain('data-fig="leak"');
    expect(await render('keypoints')).toContain('data-fig="keypoints"');
    expect(await render('nuclei')).toContain('data-fig="nuclei"');
    expect(await render('podcast')).toContain('data-fig="podcast"');
    expect(await render('attention')).toContain('<path');
    expect(await render('map')).toContain('arxiv-map');
    expect(await render('flights')).toContain('flights-map');
  });

  it('holds card figures in a fixed frame', async () => {
    for (const figure of ['typo', 'map', 'attention']) {
      expect(await render(figure)).toMatch(/^<div[^>]*aspect-\[900\/705\]/);
    }
  });

  it('lets the dot figures take their own height on project pages', async () => {
    for (const figure of ['typo', 'leak', 'podcast']) {
      expect(await render(figure, true)).not.toContain('aspect-[900/705]');
    }
    expect(await render('map', true)).toContain('aspect-[900/705]');
  });

  it('passes extra classes to the frame', async () => {
    const html = await renderComponent(ProjectFigure, {
      props: {figure: 'typo', class: 'mb-5'},
    });
    expect(html).toMatch(/^<div[^>]*mb-5/);
  });
});
