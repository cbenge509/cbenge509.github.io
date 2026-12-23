import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {z} from 'astro/zod';
import {describe, expect, it} from 'vitest';
import {parse} from 'yaml';
import {collections} from '../src/content.config';
import {CALENDAR_LABEL, CALENDAR_RADII} from '../src/data/calendar';
import {TIMELINE} from '../src/data/timeline';

const CONTENT = join(import.meta.dirname, '../src/content');
type Name = keyof typeof collections;
type Entry = {id: string; raw: string; data: Record<string, unknown>};

/** Reads every YAML file of a collection and checks it against the collection's schema. */
function load(name: Name): Entry[] {
  const {schema} = collections[name];
  // Pictures are checked by the build; here a path is enough.
  const shape =
    typeof schema === 'function' ? schema({image: () => z.string()}) : schema;
  if (!shape) throw new Error(`${name} has no schema`);
  return readdirSync(join(CONTENT, name))
    .filter(file => file.endsWith('.yaml'))
    .map(file => {
      const raw = readFileSync(join(CONTENT, name, file), 'utf8');
      const data = shape.parse(parse(raw)) as Record<string, unknown>;
      return {id: file.replace(/\.yaml$/, ''), raw, data};
    })
    .sort((a, b) => Number(a.data.order) - Number(b.data.order));
}

const projects = load('projects');
const publications = load('publications');
const awards = load('awards');
const certifications = load('certifications');
const find = (entries: Entry[], id: string) => {
  const entry = entries.find(e => e.id === id);
  if (!entry) throw new Error(`no entry ${id}`);
  return entry.data;
};

describe('content', () => {
  it('has only the four collections', () => {
    expect(Object.keys(collections).sort()).toEqual([
      'awards',
      'certifications',
      'projects',
      'publications',
    ]);
  });

  it('has eight projects, six of them on the homepage, in card order', () => {
    expect(projects.map(p => p.id)).toEqual([
      'bertvision',
      'social-media-intelligence',
      'worldbank-classification',
      'arxiv-visualization',
      'facial-keypoints',
      'dsbowl-2018',
      'podcast-creator',
      'flights-ontime',
    ]);
    expect(projects.map(p => p.data.home)).toEqual([
      true,
      true,
      true,
      true,
      true,
      true,
      false,
      false,
    ]);
  });

  it('has five publications in page order', () => {
    expect(publications.map(p => p.id)).toEqual([
      'stim',
      'ticket',
      'bert',
      'comp',
      'vm',
    ]);
  });

  it('keeps the corrected facts', () => {
    expect(find(publications, 'vm').venue).toContain('still pending');
    expect(find(publications, 'stim').authors).toContain('Yash Dagli');
    expect(find(publications, 'ticket').venue).toMatch(/2023$/);
    expect(find(publications, 'stim').paragraphs).toContainEqual(
      expect.stringContaining('12,541,427, granted in February 2026'),
    );
    expect(find(projects, 'facial-keypoints').when).toBe('Spring 2024');
    expect(find(projects, 'flights-ontime').when).toBe('Fall 2020');
    expect(find(projects, 'dsbowl-2018').card).toContain('Top 12 percent');
    expect(JSON.stringify(find(projects, 'bertvision'))).not.toMatch(
      /visual question|multimodal/i,
    );
  });

  it('serves papers from this site and links projects by address', () => {
    const urls = [...projects, ...publications].flatMap(entry =>
      (entry.data.links as {url: string}[]).map(link => link.url),
    );
    expect(urls.length).toBeGreaterThan(15);
    for (const url of urls) {
      expect(url).toMatch(/^(https:\/\/|\/(papers|projects)\/)/);
      expect(url).not.toContain('cbenge509.github.io/papers');
      expect(url).not.toContain('.html');
    }
  });

  it('gives every bar chart a range that holds its values', () => {
    const charts = projects.flatMap(p =>
      (
        p.data.sections as {
          blocks: {
            type: string;
            start: number;
            end: number;
            rows: {value: number}[];
          }[];
        }[]
      ).flatMap(s => s.blocks.filter(b => b.type === 'bars')),
    );
    expect(charts.map(c => [c.start, c.end])).toEqual([
      [60, 85],
      [0, 7],
      [0, 1.7],
      [0, 1],
    ]);
    for (const chart of charts) {
      for (const row of chart.rows) {
        expect(row.value).toBeGreaterThan(chart.start);
        expect(row.value).toBeLessThanOrEqual(chart.end);
      }
    }
  });

  it('uses no em dash anywhere', () => {
    for (const entry of [
      ...projects,
      ...publications,
      ...awards,
      ...certifications,
    ]) {
      expect(entry.raw, entry.id).not.toContain('\u2014');
    }
    expect(JSON.stringify(TIMELINE)).not.toContain('\u2014');
  });

  it('lists eight awards, newest from 2026, and five certifications', () => {
    expect(awards).toHaveLength(8);
    expect(Math.max(...awards.map(a => Number(a.data.year)))).toBe(2026);
    expect(awards[0].data.year).toBe(2026);
    expect(certifications).toHaveLength(5);
  });

  it('has a year of calendar dots', () => {
    expect(CALENDAR_RADII).toHaveLength(367);
    expect(CALENDAR_LABEL).toMatch(/^\d+ days with code in the past year/);
  });

  it('tells the career in six stops', () => {
    expect(TIMELINE.map(stop => stop.place)).toEqual([
      'Google',
      'U.S. Federal Government',
      'Microsoft Azure',
      'U.S. Senate',
      'Microsoft, in the field',
      'Where it started: relational databases',
    ]);
    for (const stop of TIMELINE) expect(stop.years).toBeGreaterThan(0);
  });
});
