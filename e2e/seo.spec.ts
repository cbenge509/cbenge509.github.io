import {expect, test} from '@playwright/test';
import {PAGES} from './site';

const SITE = 'https://cbenge509.github.io';

const DESCRIPTIONS: Record<string, string> = {
  '/': "I'm Cris Benge. I lead a team at Google that builds hundreds of prototypes a year, and I build things, too.",
  '/projects/':
    'Research, competitions, and a few things I made because I wanted them to exist.',
  '/publications/':
    'Papers and patents by Cris Benge on getting more out of small models and seeing failures before they happen.',
  '/about/': 'I fell for computers first, then data, then leading people.',
};

for (const {path, title} of PAGES) {
  test(`${path} has its title, description and share tags`, async ({
    page,
    request,
  }) => {
    await page.goto(path);
    await expect(page).toHaveTitle(title);

    // Project pages are described by their own opening line.
    const description =
      DESCRIPTIONS[path] ??
      ((await page.locator('h1 + p').textContent()) ?? '').trim();
    expect(description.length).toBeGreaterThan(20);
    const content = (selector: string) =>
      page.locator(selector).getAttribute('content');
    expect(await content('meta[name="description"]')).toBe(description);
    expect(await content('meta[property="og:description"]')).toBe(description);
    expect(await content('meta[property="og:title"]')).toBe(title);
    expect(await content('meta[property="og:url"]')).toBe(SITE + path);
    expect(
      await page.locator('link[rel="canonical"]').getAttribute('href'),
    ).toBe(SITE + path);

    const image = (await content('meta[property="og:image"]')) ?? '';
    expect(image).toBe(`${SITE}/og-default.png`);
    const picture = await request.get(new URL(image).pathname);
    expect(picture.status()).toBe(200);
    expect(picture.headers()['content-type']).toContain('image/png');
  });
}

test('the sitemap lists exactly the pages', async ({request}) => {
  const index = await (await request.get('/sitemap-index.xml')).text();
  const maps = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  expect(maps.length).toBeGreaterThan(0);
  const listed: string[] = [];
  for (const map of maps) {
    const xml = await (await request.get(new URL(map).pathname)).text();
    for (const m of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      expect(m[1].startsWith(SITE)).toBe(true);
      listed.push(new URL(m[1]).pathname);
    }
  }
  expect(listed.sort()).toEqual(PAGES.map(p => p.path).sort());
});

test('the old test page is gone', async ({request}) => {
  expect((await request.get('/test-cards/')).status()).toBe(404);
});

for (const old of [
  '/projects/college-outcomes/',
  '/projects/crime-statistics/',
]) {
  test(`the old address ${old} leads to Work`, async ({page}) => {
    await page.goto(old);
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.locator('h1')).toHaveText("Things I've built");
  });
}
