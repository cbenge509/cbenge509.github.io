import {expect, test, type Page} from '@playwright/test';
import {DESKTOP, overflow, PAGES, PHONE, scrollThrough} from './site';

const canvas = '[data-hero-grid]';
const typoCard = '[data-fig="typo"]';
const picture = (page: Page) =>
  page.locator(canvas).evaluate((el: HTMLCanvasElement) => el.toDataURL());
const figureMarkup = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('[data-fig]')].map(el => el.outerHTML),
  );

test.describe('with motion allowed', () => {
  test.beforeEach(async ({page}) => {
    await page.emulateMedia({reducedMotion: 'no-preference'});
  });

  test('a figure moves while it is on screen and stops once it is off', async ({
    page,
  }) => {
    await page.goto('/');
    const card = page.locator(typoCard).first();
    await card.scrollIntoViewIfNeeded();
    const before = await card.textContent();
    await expect
      .poll(() => card.textContent(), {timeout: 5000})
      .not.toBe(before);

    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(card).not.toBeInViewport();
    await page.waitForTimeout(500);
    const resting = await card.evaluate(el => el.outerHTML);
    await page.waitForTimeout(4000);
    expect(await card.evaluate(el => el.outerHTML)).toBe(resting);
  });

  test('the hero caption shows both sentences', async ({page}) => {
    await page.goto('/');
    const seen = new Set<string>();
    await expect
      .poll(
        async () => {
          seen.add(
            (await page.locator('[data-hero-caption]').textContent()) ?? '',
          );
          return [...seen].sort();
        },
        {timeout: 9000, intervals: [100]},
      )
      .toEqual([
        'A typical year at work; only a couple dozen reach production.',
        'A typical year at work; we build hundreds of prototypes.',
      ]);
  });

  test('the hero grid thins out, then fills again', async ({page}) => {
    await page.goto('/');
    const first = await picture(page);
    await expect.poll(() => picture(page), {timeout: 4000}).not.toBe(first);
  });
});

test.describe('with reduced motion', () => {
  for (const path of ['/', '/projects/', '/publications/', '/about/']) {
    test(`nothing moves on ${path}`, async ({page}) => {
      await page.goto(path);
      await scrollThrough(page);
      const still = await figureMarkup(page);
      const grid = path === '/' ? await picture(page) : '';
      await page.waitForTimeout(3000);
      expect(await figureMarkup(page)).toEqual(still);
      if (path === '/') expect(await picture(page)).toBe(grid);
    });
  }

  test('the hero grid rests on the few dots that are left', async ({page}) => {
    await page.goto('/');
    await expect(page.locator('[data-hero-caption]')).toHaveText(
      'A typical year at work; only a couple dozen reach production.',
    );
  });

  test('the hero grid changes color with the theme', async ({page}) => {
    await page.emulateMedia({colorScheme: 'light', reducedMotion: 'reduce'});
    await page.goto('/');
    const light = await picture(page);
    await page
      .getByRole('button', {name: 'Switch between light and dark'})
      .click();
    await expect.poll(() => picture(page)).not.toBe(light);
  });

  test('the hero grid keeps its shape when the window narrows', async ({
    page,
  }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('/');
    const shape = () =>
      page.locator(canvas).evaluate((el: HTMLCanvasElement) => ({
        drawn: el.width / el.height,
        shown: el.clientWidth / el.clientHeight,
      }));
    expect((await shape()).drawn).toBeCloseTo(48 / 10, 1);

    await page.setViewportSize(PHONE);
    await expect
      .poll(async () => Math.abs((await shape()).drawn / (24 / 20) - 1))
      .toBeLessThan(0.02);
    const {drawn, shown} = await shape();
    expect(Math.abs(drawn / shown - 1)).toBeLessThan(0.02);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
  });
});

test.describe('with JavaScript off', () => {
  test.use({javaScriptEnabled: false});

  for (const {path} of PAGES) {
    test(`${path} still shows its heading`, async ({page}) => {
      await page.goto(path);
      await expect(page.locator('h1')).toBeVisible();
    });
  }

  test('figures show their finished state and the hero grid steps aside', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.locator(typoCard).first()).toContainText(
      'Intelligence rated 3.4 out of 7',
    );
    await expect(page.locator(canvas)).toBeHidden();
    await expect(page.locator('[data-hero-caption]')).toBeVisible();
  });
});
