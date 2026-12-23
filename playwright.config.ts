import {defineConfig, devices} from '@playwright/test';

/**
 * Playwright configuration for E2E tests
 *
 * Cross-browser testing configuration:
 * - Chromium: Covers Chrome and Edge (same engine - NFR7, NFR10)
 * - Firefox: Covers Firefox (NFR8)
 * - WebKit: Covers Safari (NFR9)
 *
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    baseURL: process.env.BASE_URL ?? 'http://localhost:4321',
    trace: 'on-first-retry',
    // Reduced motion by default, so nothing moves under the tests. This has to
    // go through contextOptions: a bare `reducedMotion` here is ignored.
    // Tests about motion switch it back on with page.emulateMedia().
    contextOptions: {reducedMotion: 'reduce'},
  },

  projects: [
    {
      name: 'chromium',
      use: {...devices['Desktop Chrome']},
    },
    {
      name: 'firefox',
      use: {...devices['Desktop Firefox']},
    },
    {
      name: 'webkit',
      use: {...devices['Desktop Safari']},
    },
  ],

  // Serve the production build before tests, unless BASE_URL points the
  // tests at a site that is already running (for example the live site).
  // `astro preview` moves itself to the background when it detects an AI
  // coding agent, and Playwright then loses track of it. `--ignore-lock`
  // keeps it in the foreground.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: 'npm run build && npx astro preview --ignore-lock',
        url: 'http://localhost:4321',
        reuseExistingServer: true,
        timeout: 120 * 1000,
      },
});
