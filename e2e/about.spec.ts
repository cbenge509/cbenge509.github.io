import {expect, test} from '@playwright/test';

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

for (const width of [320, 390]) {
  test(`the staircase text fits its steps at ${width}`, async ({page}) => {
    await page.setViewportSize({width, height: 800});
    await page.goto('/about/');
    const steps = page.locator('[data-fig="stairs"] [data-step]');
    await expect(steps).toHaveCount(4);
    const misfits = await steps.evaluateAll(els =>
      els.flatMap(step => {
        const box = step.getBoundingClientRect();
        return [...step.children]
          .map(child => child.getBoundingClientRect())
          .filter(
            text =>
              text.left < box.left - 0.5 ||
              text.right > box.right + 0.5 ||
              text.top < box.top - 0.5 ||
              text.bottom > box.bottom + 0.5,
          )
          .map(() => step.textContent);
      }),
    );
    expect(misfits).toEqual([]);
    // Nothing is clipped inside a line either.
    const clipped = await steps.evaluateAll(
      els =>
        els.filter(step =>
          [...step.children].some(
            child => child.scrollWidth > child.clientWidth + 1,
          ),
        ).length,
    );
    expect(clipped).toBe(0);
  });
}
