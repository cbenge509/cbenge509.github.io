import type {Page} from '@playwright/test';

/** Every page the site serves, with its full document title. */
export const PAGES: readonly {path: string; title: string}[] = [
  {path: '/', title: 'Cris Benge'},
  {path: '/projects/', title: 'Work | Cris Benge'},
  {path: '/publications/', title: 'Papers | Cris Benge'},
  {path: '/about/', title: 'About | Cris Benge'},
];

export const THEMES = ['light', 'dark'] as const;
export const DESKTOP = {width: 1440, height: 900};
export const PHONE = {width: 390, height: 844};

/** Collects console errors, page errors, failed requests and requests to other sites. */
export function watch(page: Page, baseURL: string | undefined) {
  const errors: string[] = [];
  const thirdParty: string[] = [];
  const home = new URL(baseURL ?? 'http://localhost:4321').origin;
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request =>
    errors.push(`${request.url()} ${request.failure()?.errorText ?? ''}`),
  );
  page.on('request', request => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== home) {
      thirdParty.push(request.url());
    }
  });
  return {errors, thirdParty};
}

/** Scrolls to the bottom and back so lazy pictures load. */
export async function scrollThrough(page: Page): Promise<void> {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    window.scrollTo(0, 0);
    await document.fonts.ready;
  });
  await page.waitForLoadState('networkidle');
}

/** How many pixels the page is wider than the window. */
export function overflow(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
}

export function brokenImages(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.images]
      .filter(image => !image.complete || image.naturalWidth === 0)
      .map(image => image.currentSrc || image.src),
  );
}
