import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import {describe, it, expect} from 'vitest';
import SEO from './SEO.astro';

const render = async (props: Record<string, unknown>, path = '/') => {
  const container = await AstroContainer.create();
  return container.renderToString(SEO, {
    props,
    request: new Request(`http://localhost:4321${path}`),
  });
};

describe('SEO', () => {
  it('uses the bare name as the homepage title', async () => {
    const html = await render({description: 'Home'});
    expect(html).toContain('<title>Cris Benge</title>');
    expect(html).toContain('property="og:title" content="Cris Benge"');
  });

  it('puts the page name before the site name elsewhere', async () => {
    const html = await render({title: 'Work', description: 'Work'});
    expect(html).toContain('<title>Work | Cris Benge</title>');
  });

  it('writes the description for search and sharing', async () => {
    const html = await render({title: 'Work', description: 'Things I made.'});
    expect(html).toContain('name="description" content="Things I made."');
    expect(html).toContain(
      'property="og:description" content="Things I made."',
    );
  });

  it('builds the canonical address from the site, not the request', async () => {
    const html = await render({title: 'About', description: 'x'}, '/about/');
    expect(html).toContain(
      'rel="canonical" href="https://cbenge509.github.io/about/"',
    );
    expect(html).toContain(
      'property="og:url" content="https://cbenge509.github.io/about/"',
    );
  });

  it('points at the share image with a full address', async () => {
    const html = await render({description: 'x'});
    expect(html).toContain(
      'property="og:image" content="https://cbenge509.github.io/og-default.png"',
    );
    expect(html).toContain('name="twitter:card" content="summary_large_image"');
  });

  it('names no Twitter account', async () => {
    const html = await render({description: 'x'});
    expect(html).not.toContain('twitter:site');
    expect(html).not.toContain('twitter:creator');
  });

  it('adds noindex only when asked', async () => {
    expect(await render({description: 'x'})).not.toContain('noindex');
    expect(await render({description: 'x', noIndex: true})).toContain(
      'content="noindex,nofollow"',
    );
  });

  it('leaves out the person data unless asked', async () => {
    const html = await render({description: 'x'});
    expect(html).not.toContain('application/ld+json');
  });

  it('describes the person without a job title', async () => {
    const html = await render({description: 'x', includePersonSchema: true});
    const json = html.match(
      /<script type="application\/ld\+json">(.*?)<\/script>/s,
    )?.[1];
    const person = JSON.parse(json ?? '{}') as Record<string, unknown>;
    expect(person).toEqual({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Cris Benge',
      worksFor: {'@type': 'Organization', name: 'Google'},
      url: 'https://cbenge509.github.io',
      sameAs: [
        'https://www.linkedin.com/in/crisbenge/',
        'https://github.com/cbenge509',
      ],
      alumniOf: [
        {'@type': 'CollegeOrUniversity', name: 'Indiana Wesleyan University'},
        {'@type': 'CollegeOrUniversity', name: 'UC Berkeley'},
        {'@type': 'CollegeOrUniversity', name: 'Columbia University'},
      ],
    });
    expect(person).not.toHaveProperty('jobTitle');
  });
});
