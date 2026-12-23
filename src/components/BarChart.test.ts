import {describe, expect, it} from 'vitest';
import {renderComponent} from '../../test/helpers/astro-container';
import BarChart from './BarChart.astro';

const props = {
  label: 'F1 scores: one round 77.7, two rounds 79.2',
  note: 'Bars start at 60.',
  start: 60,
  end: 85,
  rows: [
    {name: 'One round', value: 77.7, shown: '77.7', accent: false},
    {name: 'Two rounds', value: 79.2, shown: '79.2', accent: true},
  ],
};

describe('BarChart', () => {
  it('sizes each bar by its place between start and end', async () => {
    const html = await renderComponent(BarChart, {props});
    const widths = [...html.matchAll(/style="width:([\d.]+)%"/g)].map(
      m => m[1],
    );
    expect(widths).toEqual(['70.8', '76.8']);
  });

  it('is one picture for screen readers, described by its label', async () => {
    const html = await renderComponent(BarChart, {props});
    expect(html).toMatch(
      /^<div[^>]*role="img"[^>]*aria-label="F1 scores: one round 77.7, two rounds 79.2"/,
    );
  });

  it('prints each value as given, and the note under the chart', async () => {
    const html = await renderComponent(BarChart, {
      props: {
        ...props,
        start: 0,
        end: 7,
        rows: [
          {name: 'Typos', value: 4, shown: '4.0', accent: true},
          {name: 'Best', value: 0.5, shown: '0.50', accent: true},
        ],
      },
    });
    expect(html).toMatch(/<b[^>]*>4\.0<\/b>/);
    expect(html).toMatch(/<b[^>]*>0\.50<\/b>/);
    expect(html).toMatch(/<p[^>]*>\s*Bars start at 60\.\s*<\/p>/);
  });

  it('colors accented bars differently from the rest', async () => {
    const html = await renderComponent(BarChart, {props});
    const bars = [...html.matchAll(/<i class="([^"]+)"/g)].map(m => m[1]);
    expect(bars[0]).toContain('bg-quiet');
    expect(bars[0]).toContain('dark:bg-quiet-dark');
    expect(bars[1]).toContain('bg-accent');
    expect(bars[1]).toContain('dark:bg-accent-dark');
  });
});
