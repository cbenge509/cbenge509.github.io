/**
 * Motion for the figures. Every figure's HTML is already its finished state,
 * so this only adds the loop: find `[data-fig]`, list the steps, hand them to
 * `loop`, which runs them while the figure is on screen and not at all under
 * reduced motion. Text changes go through textContent and DOM nodes.
 */
import {loop} from './loop';

const each = (name: string, start: (figure: HTMLElement) => void) =>
  document.querySelectorAll<HTMLElement>(`[data-fig="${name}"]`).forEach(start);

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

each('typo', figure => {
  const posts = JSON.parse(figure.dataset.posts ?? '[]') as {
    before: string;
    mark: string;
    after: string;
    rating: number;
  }[];
  const post = figure.querySelector('[data-post]');
  const rating = figure.querySelector('[data-rating]');
  const dots = [...figure.querySelectorAll('i')];
  if (!post || !rating) return;
  const show = (i: number) => {
    const {before, mark, after, rating: score} = posts[i];
    const marked = document.createElement('u');
    marked.textContent = mark;
    post.replaceChildren(before, ...(mark ? [marked] : []), after);
    dots.forEach((dot, j) =>
      dot.toggleAttribute('data-lit', j < Math.round(score * 5)),
    );
    rating.textContent = score.toFixed(1);
  };
  loop(
    figure,
    posts.map((_, i) => [3400, () => show(i)] as const),
  );
});

each('leak', figure => {
  const leaked = [...figure.querySelectorAll<SVGElement>('[data-keep]')];
  const result = figure.querySelector<HTMLElement>('[data-result]');
  if (!result) return;
  const labels = {on: result.textContent ?? '', off: result.dataset.off ?? ''};
  const show = (on: boolean) => {
    leaked.forEach((dot, i) => {
      dot.style.transitionDelay = `${(on ? i : leaked.length - i) * 55}ms`;
      dot.toggleAttribute('data-lit', on);
    });
    result.textContent = on ? labels.on : labels.off;
  };
  loop(figure, [
    [1800, () => show(false)],
    [5200, () => show(true)],
    [900, () => show(false)],
  ]);
});

// Keypoints scatter and find the face; nuclei outlines fade out and in.
for (const name of ['keypoints', 'nuclei']) {
  each(name, figure =>
    loop(figure, [
      [1700, () => figure.removeAttribute('data-on')],
      [5200, () => figure.setAttribute('data-on', '')],
    ]),
  );
}

// The podcast wave moves in CSS. Run it only while it is on screen.
each('podcast', figure => {
  if (still) return;
  figure.setAttribute('data-live', '');
  new IntersectionObserver(([entry]) =>
    figure.toggleAttribute('data-running', entry.isIntersecting),
  ).observe(figure);
});

// ---- Papers and About: figures that step through a short story with a caption.

const captionsOf = (figure: HTMLElement) =>
  JSON.parse(figure.dataset.captions ?? '[]') as string[];
const say = (figure: HTMLElement, text: string) => {
  const result = figure.querySelector('[data-result]');
  if (result) result.textContent = text;
};
const light = (figure: HTMLElement, selector: string, on: boolean) =>
  figure
    .querySelectorAll(selector)
    .forEach(el => el.toggleAttribute('data-lit', on));

// Memory errors appear over three days, then the failing chip is marked.
each('stim', figure => {
  const captions = captionsOf(figure);
  const show = (step: number) => {
    for (let day = 1; day <= 3; day++) {
      light(figure, `[data-day="${day}"]`, step >= day);
    }
    light(figure, '[data-target]', step > 3);
    say(figure, captions[step]);
  };
  loop(
    figure,
    [1500, 1300, 1300, 1500, 4200].map(
      (wait, step) => [wait, () => show(step)] as const,
    ),
  );
});

// One ticket hops from the top to each pile in turn.
each('ticket', figure => {
  const captions = captionsOf(figure);
  const ticket = figure.querySelector<SVGElement>('[data-ticket]');
  const labels = [...figure.querySelectorAll('span')];
  const stops = [
    [150, 14],
    [50, 92],
    [150, 80],
    [250, 104],
  ];
  if (!ticket) return;
  const show = (step: number) => {
    ticket.style.transform = `translate(${stops[step][0]}px,${stops[step][1]}px)`;
    labels.forEach((label, i) =>
      label.toggleAttribute('data-in', i === step - 1),
    );
    say(figure, captions[step]);
  };
  loop(
    figure,
    [1100, 2700, 2700, 4600].map(
      (wait, step) => [wait, () => show(step)] as const,
    ),
  );
});

// The whole grid lights up, then only our one dot stays.
each('comp', figure => {
  const captions = captionsOf(figure);
  const show = (all: boolean) => {
    light(figure, 'circle', all);
    light(figure, '[data-keep]', true);
    say(figure, captions[all ? 0 : 1]);
  };
  loop(figure, [
    [2200, () => show(true)],
    [4200, () => show(false)],
  ]);
});

// Machines drop, then the part their servers share lights up.
each('vm', figure => {
  const captions = captionsOf(figure);
  const show = (step: number) => {
    light(figure, '[data-down]', step > 0);
    light(figure, '[data-share]', step > 1);
    say(figure, captions[step]);
  };
  loop(
    figure,
    [1700, 2400, 4600].map((wait, step) => [wait, () => show(step)] as const),
  );
});
