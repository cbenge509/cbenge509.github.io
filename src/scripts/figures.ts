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
