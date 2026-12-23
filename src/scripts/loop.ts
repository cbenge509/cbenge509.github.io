/** How long to hold a state, and how to show it. */
export type Step = readonly [waitMs: number, show: () => void];

/**
 * Runs a figure's steps forever, but only while at least 35% of it is on screen.
 * With reduced motion it does nothing, because the page already shows the
 * finished state. Otherwise it shows the first step at once, so the figure
 * starts from its beginning the first time it scrolls into view. After that
 * it pauses off screen and carries on from where it stopped.
 */
export function loop(el: Element, steps: readonly Step[]): void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let next = 0;
  let timer = 0;
  const run = () => {
    const [wait, show] = steps[next];
    show();
    next = (next + 1) % steps.length;
    timer = window.setTimeout(run, wait);
  };
  steps[0][1]();
  new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        if (!timer) run();
      } else {
        window.clearTimeout(timer);
        timer = 0;
      }
    },
    {threshold: 0.35},
  ).observe(el);
}
