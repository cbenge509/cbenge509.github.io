import {expect, test} from '@playwright/test';
import {PAGES, PHONE} from './site';

for (const {path} of PAGES) {
  test(`${path} can be used by keyboard alone`, async ({page, browserName}) => {
    await page.goto(path);
    // Safari only tabs to links with Option held down.
    const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';

    await page.keyboard.press(tab);
    await expect(page.locator(':focus')).toHaveAttribute(
      'href',
      '#main-content',
    );
    await expect(page.locator(':focus')).toBeInViewport();

    // Number every link and button, so each stop can be matched to one of them.
    const count = await page.evaluate(() => {
      const controls =
        document.querySelectorAll<HTMLElement>('a[href], button');
      controls.forEach((el, i) => (el.dataset.control = String(i)));
      return controls.length;
    });
    const expected = Array.from({length: count}, (_, i) => String(i));
    const reached: string[] = [];
    const unmarked: string[] = [];
    // One press per link or button, plus a few for other stops such as the calendar.
    for (let i = 0; i < count + 5; i++) {
      const focus = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        // Past the last stop, focus leaves the page or wraps to the start.
        if (!el || el === document.body || el.dataset.visited) return null;
        el.dataset.visited = 'yes';
        const style = getComputedStyle(el);
        return {
          control: el.dataset.control,
          name:
            el.textContent?.trim() ||
            el.getAttribute('aria-label') ||
            el.tagName,
          outlined:
            style.outlineStyle !== 'none' &&
            parseFloat(style.outlineWidth) >= 2,
        };
      });
      if (!focus) break;
      if (focus.control !== undefined) reached.push(focus.control);
      if (!focus.outlined) unmarked.push(focus.name);
      await page.keyboard.press(tab);
    }
    expect(reached).toEqual(expected);
    expect(unmarked).toEqual([]);
  });

  test(`${path} has touch targets at least 44px tall on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize(PHONE);
    await page.goto(path);
    const short = await page
      .locator(
        'button, [data-component="header"] a, [data-component="footer"] a, [data-component="project-card"] a',
      )
      .evaluateAll(els =>
        els
          .filter(el => el.getBoundingClientRect().height < 44)
          .map(
            el =>
              `${el.textContent?.trim()} ${el.getBoundingClientRect().height}`,
          ),
      );
    expect(short).toEqual([]);
  });
}
