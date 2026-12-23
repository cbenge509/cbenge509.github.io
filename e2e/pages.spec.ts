import AxeBuilder from '@axe-core/playwright';
import {expect, test} from '@playwright/test';
import {
  brokenImages,
  DESKTOP,
  overflow,
  PAGES,
  PHONE,
  scrollThrough,
  THEMES,
  watch,
} from './site';

for (const {path} of PAGES) {
  for (const theme of THEMES) {
    for (const size of [DESKTOP, PHONE]) {
      test(`${path} is sound, ${theme} at ${size.width}`, async ({
        page,
        baseURL,
      }) => {
        await page.setViewportSize(size);
        await page.emulateMedia({colorScheme: theme, reducedMotion: 'reduce'});
        const {errors, thirdParty} = watch(page, baseURL);
        const response = await page.goto(path);
        await scrollThrough(page);

        expect(response?.status()).toBe(200);
        expect(errors).toEqual([]);
        await expect(page.locator('main')).toHaveCount(1);
        await expect(page.locator('h1')).toHaveCount(1);
        expect(await overflow(page)).toBeLessThanOrEqual(0);
        expect(await brokenImages(page)).toEqual([]);
        expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
        expect(thirdParty).toEqual([]);
      });
    }
  }

  test(`${path} never scrolls sideways, from phone to desktop widths`, async ({
    page,
  }) => {
    await page.setViewportSize({width: 320, height: 640});
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.goto(path);
    await scrollThrough(page);
    for (const width of [320, 360, 600, 861, 960, 1024, 1280]) {
      await page.setViewportSize({width, height: 800});
      expect(await overflow(page), `at ${width}px`).toBeLessThanOrEqual(0);
    }
  });

  for (const width of [320, 390]) {
    test(`${path} fits a ${width}px screen with motion on`, async ({page}) => {
      await page.setViewportSize({width, height: 700});
      await page.emulateMedia({reducedMotion: 'no-preference'});
      await page.goto(path);
      await scrollThrough(page);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }
}

test('every internal link and anchor leads somewhere', async ({
  page,
  request,
  baseURL,
}) => {
  const home = new URL(baseURL ?? 'http://localhost:4321');
  const targets = new Set<string>();
  for (const {path} of PAGES) {
    await page.goto(path);
    const hrefs = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href]')].map(
        a => a.href,
      ),
    );
    for (const href of hrefs) {
      if (new URL(href).origin === home.origin) targets.add(href);
    }
  }
  expect(targets.size).toBeGreaterThan(3);

  const missing: string[] = [];
  for (const target of targets) {
    const url = new URL(target);
    if (url.hash) {
      await page.goto(url.pathname);
      const found = await page.evaluate(
        id => document.getElementById(id) !== null,
        decodeURIComponent(url.hash.slice(1)),
      );
      if (!found) missing.push(target);
    } else {
      const response = await request.get(url.pathname);
      if (response.status() !== 200) missing.push(target);
    }
  }
  expect(missing).toEqual([]);
});

test('Work lists eight projects and two more rows that link to code', async ({
  page,
}) => {
  await page.goto('/projects/');
  const cards = page.locator('[data-component="project-card"]');
  await expect(cards).toHaveCount(8);
  await expect(cards.locator('h2')).toHaveCount(6);
  await expect(cards.locator('h3')).toHaveCount(2);
  await expect(page.locator('main h2')).toHaveCount(7);

  const rows = page.locator('[data-component="more-rows"] a');
  await expect(rows).toHaveCount(2);
  expect(
    await rows.evaluateAll(links => links.map(a => a.getAttribute('href'))),
  ).toEqual([
    'https://github.com/cbenge509/DataScienceCapstone_Oct2017',
    'https://github.com/cbenge509/1C_Regression',
  ]);
});
