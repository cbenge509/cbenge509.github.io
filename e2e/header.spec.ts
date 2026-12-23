import {expect, test, type Page} from '@playwright/test';
import {PHONE} from './site';

const header = (page: Page) => page.locator('[data-component="header"]');
const top = async (page: Page) =>
  (await header(page).boundingBox())?.y ?? Number.NaN;
const scrollTo = (page: Page, y: number) =>
  page.evaluate(to => window.scrollTo(0, to), y);

test.describe('header', () => {
  test.beforeEach(async ({page}) => {
    await page.goto('/');
    // Tall enough to scroll, whatever the page holds.
    await page.addStyleTag({content: 'main { min-height: 3000px; }'});
  });

  test('leaves on the way down and returns on the way up', async ({page}) => {
    await scrollTo(page, 600);
    await expect.poll(() => top(page)).toBeLessThan(-40);

    await scrollTo(page, 500);
    await expect.poll(() => top(page)).toBe(0);
  });

  test('always shows near the top', async ({page}) => {
    await scrollTo(page, 600);
    await expect.poll(() => top(page)).toBeLessThan(-40);
    await scrollTo(page, 598);
    await scrollTo(page, 30);
    await expect.poll(() => top(page)).toBe(0);
  });

  test('comes back when a link in it takes keyboard focus', async ({page}) => {
    await scrollTo(page, 600);
    await expect.poll(() => top(page)).toBeLessThan(-40);
    await header(page).getByRole('link', {name: 'Work'}).focus();
    await expect.poll(() => top(page)).toBe(0);
  });

  test('keeps all three links in one row on a phone, with no menu button', async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    const tops = new Set<number>();
    for (const name of ['Work', 'Papers', 'About']) {
      const link = header(page).getByRole('link', {name, exact: true});
      await expect(link).toBeVisible();
      await expect(link).toBeInViewport();
      tops.add(Math.round((await link.boundingBox())?.y ?? -1));
    }
    expect(tops.size).toBe(1);
    await expect(header(page).getByRole('button')).toHaveCount(1);
  });
});
