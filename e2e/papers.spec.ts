import {expect, test, type Page} from '@playwright/test';
import {DESKTOP, PHONE} from './site';

/** The heading is on screen and the header, if showing, ends above it. */
async function headingIsClear(page: Page, id: string) {
  const heading = page.locator(`#${id} h2`);
  await expect(heading).toBeInViewport({ratio: 1});
  await expect
    .poll(async () => {
      const top = (await heading.boundingBox())?.y ?? -1;
      const header = await page
        .locator('[data-component="header"]')
        .boundingBox();
      return top - Math.max(0, (header?.y ?? 0) + (header?.height ?? 0));
    })
    .toBeGreaterThanOrEqual(0);
}

test('the page header links to Google Scholar', async ({page}) => {
  await page.goto('/publications/');
  await expect(
    page.getByRole('link', {name: 'View all on Google Scholar'}),
  ).toHaveAttribute(
    'href',
    'https://scholar.google.com/citations?user=Kg3sh7QAAAAJ&hl=en',
  );
});

for (const size of [DESKTOP, PHONE]) {
  test.describe(`at ${size.width}`, () => {
    test.use({viewport: size});

    test('a link straight to a paper shows its heading', async ({page}) => {
      await page.goto('/publications/#ticket');
      await headingIsClear(page, 'ticket');
    });

    test('clicking a page in the fan jumps to its section', async ({page}) => {
      await page.goto('/publications/');
      await page
        .getByRole('navigation', {name: 'Jump to a paper'})
        .locator('a[href="#comp"]')
        .click();
      await expect(page).toHaveURL(/#comp$/);
      await headingIsClear(page, 'comp');
    });

    test('with motion on, the jump still lands clear of the header', async ({
      page,
    }) => {
      await page.emulateMedia({reducedMotion: 'no-preference'});
      await page.goto('/publications/');
      await page
        .getByRole('navigation', {name: 'Jump to a paper'})
        .locator('a[href="#vm"]')
        .click();
      await headingIsClear(page, 'vm');
    });
  });
}

test('with motion on, a paper figure changes its caption while on screen', async ({
  page,
}) => {
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/publications/');
  const figure = page.locator('[data-fig="vm"]');
  await figure.scrollIntoViewIfNeeded();
  const seen = new Set<string>();
  await expect
    .poll(
      async () => {
        seen.add((await figure.locator('[data-result]').textContent()) ?? '');
        return seen.size;
      },
      {timeout: 10000, intervals: [200]},
    )
    .toBe(3);
});
