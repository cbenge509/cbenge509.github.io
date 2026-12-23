# Content guide

How to add or change what the site says. Everything here is checked when you run `npm run test:coverage` and `npm run build`.

The site has four content collections, all YAML files under `src/content/`. Their schemas are in `src/content.config.ts`, and a file that doesn't match its schema fails the build.

| Collection       | Folder                        | Shown on                           |
| ---------------- | ----------------------------- | ---------------------------------- |
| `projects`       | `src/content/projects/`       | Home, Work and each project's page |
| `publications`   | `src/content/publications/`   | Papers                             |
| `awards`         | `src/content/awards/`         | About                              |
| `certifications` | `src/content/certifications/` | About                              |

A few things are not in collections:

- Words that belong to one page, such as the headline or the About sections, are in that page's file in `src/pages/`.
- Name, profile links and degrees are in `src/data/profile.ts`.
- The "How I got here" timeline is in `src/data/timeline.ts`.
- The code calendar is in `src/data/calendar.ts`.

`test/content.test.ts` rejects an em dash in any content file.

## Add a project

Create `src/content/projects/<address>.yaml`. The file name becomes the page's address, so `my-project.yaml` is served at `/projects/my-project/`.

```yaml
title: "Reading for the World Bank"
card: "The paragraph shown on the project's card."
year: 2019
order: 3 # position among the cards, lowest first
home: true # also show the card on the homepage
figure: "leak" # the picture or moving figure, see below
lead: "The page's opening line. It is also the description search engines show."
when: "2019"
where: "DrivenData competition"
people: "Optional. Who I worked with."
part: "Optional. What I did myself."
links:
  - label: "See the code"
    url: "https://github.com/cbenge509/wb2019"
sections:
  - title: "The job"
    blocks:
      - type: "text"
        text: "One paragraph."
      - type: "figure"
        figure: "leak"
      - type: "image"
        src: "../../assets/images/some-picture.webp"
        alt: "What the picture shows."
        caption: "A line under the picture."
      - type: "bars"
        label: "Read aloud in place of the chart: what it shows and each value."
        note: "A line under the chart."
        start: 0 # the value at the left end of the bars
        end: 7 # the value at the right end
        rows:
          - name: "Typos"
            value: 4.0
            shown: "4.0" # the number as printed
            accent: true # true for the accent color, false for gray
```

Then:

1. Add the page to `PAGES` in `e2e/site.ts`, with its full title (`<title> | Cris Benge`). The browser tests and the sitemap test use that list.
2. Put any new picture in `src/assets/images/`. Paths in YAML are relative to the YAML file.
3. Update the tests that pin the list of projects: the ids and `home` flags in `test/content.test.ts`, and the card counts in the "Work lists" test in `e2e/pages.spec.ts`.

The Work page shows the `home: true` projects first, then the rest under "More".

### Figures

`figure` must be one of the names in `src/content.config.ts`: `attention`, `typo`, `leak`, `map`, `keypoints`, `nuclei`, `podcast` or `flights`. Each is a component in `src/components/figures/`.

To add a new one:

1. Write the component and a test beside it. Its HTML must be the finished state, because that is what people see with JavaScript off or with reduced motion.
2. Add its name to `figureName` in `src/content.config.ts` and to the list in `src/components/figures/ProjectFigure.astro`.
3. If it moves, give its root `data-fig="<name>"` and `aria-hidden="true"`, and add its steps to `src/scripts/figures.ts`.

## Add a paper or patent

Create `src/content/publications/<anchor>.yaml`. The file name becomes the section's anchor, so `stim.yaml` can be linked as `/publications/#stim`.

```yaml
headline: "The big idea, as a sentence."
paragraphs:
  - "One paragraph."
  - "Another."
title: "The paper's full title"
authors: "First Author, Cris Benge, Third Author"
venue: "Where and when, for example arXiv, 2022"
links:
  - label: "Read the paper"
    url: "/papers/STIM.pdf"
figure: "stim" # stim, ticket, attention, comp or vm
firstPage: "../../assets/images/paper-stim.webp"
order: 1 # position on the page, lowest first
```

- `firstPage` is a picture of the paper's first page, 720 pixels wide, for the fan at the top of the page.
- My name in `authors` is set in bold automatically, so spell it "Cris Benge".
- To serve a PDF from this site, put it in `public/papers/` and link it as `/papers/<file name>`.
- A new paper needs its own figure. Follow the three steps under Figures, but register it in the `figure` list of the `publications` schema and in `FIGURES` in `src/pages/publications.astro`.

Sections alternate sides and background by their order, so no layout setting is needed.

`test/content.test.ts` pins the list of paper ids, so add the new one there.

## Add an award or certification

Create a file in `src/content/awards/` or `src/content/certifications/`. The file name is not shown; the convention is `<year>-<short-name>.yaml`.

```yaml
name: "Manager Excellence Award, Google Public Sector"
year: 2026
order: 1 # position in the list, lowest first
```

Lists are sorted by `order`, so renumber the other files if the new one goes first.

Two tests pin the counts and the first and last entries: `test/content.test.ts` and `e2e/about.spec.ts`. Update them to match.

## Change the timeline

Edit `TIMELINE` in `src/data/timeline.ts`. Stops are listed newest first. `years` is the number of dots on the rail beside that stop, and `notes` are the dated lines on the other side.

## Refresh the code calendar

The calendar is a still picture of one year of GitHub activity. `CALENDAR_RADII` in `src/data/calendar.ts` holds one dot radius per day, oldest first, starting on a Sunday. A day with no activity is 1.8. Other days grow with the number of contributions, up to 7.

This prints a fresh list for the signed-in GitHub account, with the two numbers for the label:

```bash
gh api graphql -f query='{ viewer { contributionsCollection { contributionCalendar { weeks { contributionDays { contributionCount } } } } } }' \
  --jq '[.data.viewer.contributionsCollection.contributionCalendar.weeks[].contributionDays[].contributionCount]
        | map(if . > 0 then ([7, 3 + ((. + 1) | log2) * 0.75] | min | . * 100 | round / 100) else 1.8 end)
        | {days: length, active: (map(select(. > 1.8)) | length), radii: .}'
```

Paste `radii` into `CALENDAR_RADII`, and update `CALENDAR_LABEL` to "`<active>` days with code in the past year, out of `<days>`". Then update the expected length in `test/content.test.ts` if the number of days changed.

## Before you push

```bash
npm run lint && npm run check
npm run test:coverage
npx playwright test --project=chromium
```
