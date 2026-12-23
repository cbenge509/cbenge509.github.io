import {expect, test} from '@playwright/test';
import {watch} from './site';

const isDark = 'document.documentElement.classList.contains("dark")';
const button = 'button[aria-label="Switch between light and dark"]';

test.describe('theme', () => {
  for (const system of ['light', 'dark'] as const) {
    test(`follows a ${system} system when nothing is saved`, async ({page}) => {
      await page.emulateMedia({colorScheme: system});
      await page.goto('/');
      expect(await page.evaluate(isDark)).toBe(system === 'dark');
    });
  }

  test('the button switches it and the choice is remembered', async ({
    page,
  }) => {
    await page.emulateMedia({colorScheme: 'light'});
    await page.goto('/');
    await page.locator(button).click();
    expect(await page.evaluate(isDark)).toBe(true);
    await expect(page.locator('body')).toHaveCSS(
      'background-color',
      'rgb(14, 24, 40)',
    );

    await page.reload();
    expect(await page.evaluate(isDark)).toBe(true);

    await page.goto('/about/');
    expect(await page.evaluate(isDark)).toBe(true);

    await page.locator(button).click();
    expect(await page.evaluate(isDark)).toBe(false);
    await page.goto('/');
    expect(await page.evaluate(isDark)).toBe(false);
  });

  test('still works when the browser refuses storage', async ({
    page,
    baseURL,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('storage is blocked');
        },
      });
    });
    await page.emulateMedia({colorScheme: 'light'});
    const {errors} = watch(page, baseURL);
    await page.goto('/');
    expect(await page.evaluate(isDark)).toBe(false);
    await page.locator(button).click();
    expect(await page.evaluate(isDark)).toBe(true);
    await page.locator(button).click();
    expect(await page.evaluate(isDark)).toBe(false);
    expect(errors).toEqual([]);
  });
});
