import {expect, test} from '@playwright/test';
import {overflow} from './site';

test('awards and certifications are listed newest first', async ({page}) => {
  await page.goto('/about/');
  const list = (heading: string) =>
    page
      .locator('div', {
        has: page.getByRole('heading', {name: heading, exact: true}),
      })
      .last()
      .locator('li');
  const awards = await list('Awards').allInnerTexts();
  expect(awards).toHaveLength(8);
  expect(awards[0].replace(/\s+/g, ' ')).toBe(
    '2026 Manager Excellence Award, Google Public Sector',
  );
  expect(awards[7].replace(/\s+/g, ' ')).toBe(
    '2017 First place, graduate earnings, DrivenData',
  );
  const certifications = await list('Certifications').allInnerTexts();
  expect(certifications).toHaveLength(5);
  expect(certifications[0].replace(/\s+/g, ' ')).toBe(
    '2023 Azure Solutions Architect Expert',
  );
});

test('with motion on, the code window types BASIC and later assembly', async ({
  page,
}) => {
  test.setTimeout(40000);
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/about/');
  const code = page.locator('[data-fig="basic"] pre');
  await code.scrollIntoViewIfNeeded();
  await expect(code).toContainText('20 GOTO 10', {timeout: 20000});
  await expect(code).toHaveAttribute('data-program', 'basic');
  await expect(code).toContainText('.MODEL TINY', {timeout: 20000});
  await expect(code).toHaveAttribute('data-program', 'assembly');
});

test('the staircase text fits its steps at every width', async ({page}) => {
  await page.goto('/about/');
  const steps = page.locator('[data-fig="stairs"] [data-step]');
  await expect(steps).toHaveCount(4);
  for (const width of [320, 390, 460, 520, 600, 861, 900, 980, 1024, 1440]) {
    await page.setViewportSize({width, height: 800});
    const misfits = await steps.evaluateAll(els =>
      els.flatMap(step => {
        const box = step.getBoundingClientRect();
        return [...step.children]
          .filter(child => {
            const text = child.getBoundingClientRect();
            return (
              text.left < box.left - 0.5 ||
              text.right > box.right + 0.5 ||
              text.top < box.top - 0.5 ||
              text.bottom > box.bottom + 0.5 ||
              child.scrollWidth > child.clientWidth + 1
            );
          })
          .map(() => step.textContent);
      }),
    );
    expect(misfits, `at ${width}px`).toEqual([]);
  }
});

test('on a small phone with motion on, the assembly program stays inside its window', async ({
  page,
}) => {
  test.setTimeout(40000);
  await page.setViewportSize({width: 320, height: 700});
  await page.emulateMedia({reducedMotion: 'no-preference'});
  await page.goto('/about/');
  const code = page.locator('[data-fig="basic"] pre');
  await code.scrollIntoViewIfNeeded();
  await expect(code).toContainText('END  START', {timeout: 25000});
  expect(
    await code.evaluate(el => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(0);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
});
