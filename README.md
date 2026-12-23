# cbenge509.github.io

[![Build and Deploy](https://github.com/cbenge509/cbenge509.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/cbenge509/cbenge509.github.io/actions/workflows/deploy.yml)

This is the code for my personal site, [cbenge509.github.io](https://cbenge509.github.io). I lead a team at Google, and I still like to build things myself. The site shows some of that work: projects, papers and patents, and a little about how I got here.

![The homepage in the light theme](docs/screenshot.png)

I kept it small and easy to check. It is a static site with no tracking, and it makes no requests to other servers. All the text is there with JavaScript turned off.

## What's in it

- Four main pages: home (`/`), Work (`/projects/`), Papers (`/publications/`) and About (`/about/`).
- Eight project pages under `/projects/`, all built from one layout and one content file each.
- A light theme and a dark theme. The site follows your system setting. The button in the header switches it, and your browser remembers the choice.
- Small moving figures, one per idea. Each is drawn in its finished state in the HTML, and a script then animates it while it is on screen. With reduced motion turned on, nothing moves. With JavaScript off, the figures hold still and the homepage dot grid is hidden.

### Built with

- [Astro](https://astro.build) 7, as a static site
- [Tailwind CSS](https://tailwindcss.com) 4, configured in CSS in `src/styles/global.css`
- TypeScript in strict mode
- [Vitest](https://vitest.dev) for unit tests and [Playwright](https://playwright.dev) for browser tests
- [gts](https://github.com/google/gts) (Google TypeScript Style) for lint and formatting
- One typeface, Onest, served from the site

### Where things are

```
src/
├── assets/images/     Pictures, optimized at build time
├── components/        Page parts, each with a test beside it
│   └── figures/       One component per figure
├── content/           Projects, papers, awards and certifications as YAML
├── content.config.ts  The schemas those files must match
├── data/              Profile facts, the career timeline, the code calendar
├── layouts/           BaseLayout.astro, the frame every page shares
├── pages/             One file per address
├── scripts/           Header, hero grid and figure motion
├── styles/global.css  Colors, type and the focus ring
└── utils/figures/     The maths that places dots, as pure functions
e2e/                   Browser tests
test/                  The content test and a test helper
public/                Files served as they are, such as the paper PDFs
```

## Run it

You need Node 22.23.4 or newer, which is what Astro 7.5 asks for. CI uses the latest Node 22.

```bash
git clone https://github.com/cbenge509/cbenge509.github.io.git
cd cbenge509.github.io
npm install

npm run dev        # development server at http://localhost:4321
npm run build      # build the site into dist/
npm run preview    # serve the built site
```

## Tests and checks

```bash
npm run lint             # gts lint
npm run check            # gts formatting check
npm run test             # unit tests, watching for changes
npm run test:coverage    # unit tests once, with coverage
npm run test:e2e         # browser tests in Chromium, Firefox and WebKit
npx playwright test --project=chromium    # one browser
```

The browser tests build the site and start a preview server on port 4321 by themselves. If something is already listening on that port, they use it. To test a site that is already running, such as the live one, set `BASE_URL`:

```bash
BASE_URL=https://cbenge509.github.io npx playwright test --project=chromium
```

What the tests cover:

- Unit tests render every component and check the figure maths and the content files. Coverage must stay at 90% or more for statements, branches, functions and lines. Pages, browser scripts and content files are left out of that number, because the browser tests cover them.
- Browser tests load every page in both themes, on a desktop and a phone screen. They check for script errors, broken links and pictures, sideways scrolling, requests to other servers, and accessibility problems that [axe](https://github.com/dequelabs/axe-core) can find. They also check the theme button, the header, keyboard use, touch target sizes, page titles and share tags, the old addresses that redirect, and that figures move only when they should.

A pre-commit hook runs the lint and formatting checks. It also runs `npm audit` and Semgrep, if Semgrep is installed, but those two only warn.

## Accessibility

Three things are checked automatically on every page, in both themes:

- Text contrast meets WCAG AA.
- Every link and button can be reached by keyboard and shows a focus outline.
- axe reports no violations.

The figures loop and have no pause button, which WCAG 2.2.2 asks for, so I don't claim full WCAG AA. With reduced motion turned on, they don't move at all.

## How it deploys

GitHub Actions runs `.github/workflows/deploy.yml` on every pull request and on every push to `master`:

1. `npm audit` for high and critical advisories in production dependencies, a Semgrep scan, lint, formatting and a type check.
2. The build, and the unit tests with coverage.
3. The browser tests in Chromium, Firefox and WebKit, and Lighthouse on five pages.
4. On a push to `master` only, and only if everything above passed, the built site is published to the `gh-pages` branch, which GitHub Pages serves.

Lighthouse runs three times per page and fails the build if any of these is missed: a score of 90 or more for performance, accessibility, best practices and SEO, first contentful paint within 2 seconds, largest contentful paint within 2.5 seconds, layout shift of 0.1 or less, and a page weight of 1 MB or less. The limits are in `lighthouserc.json`.

## Adding content

Projects, papers, awards and certifications are YAML files in `src/content/`. [docs/content-guide.md](docs/content-guide.md) explains how to add each kind and how to refresh the code calendar.

## License

MIT, as declared in `package.json`.
