/**
 * Motion for the figures. Every figure's HTML is already its finished state,
 * so this only adds the loop: find `[data-fig]`, list the steps, hand them to
 * `loop`, which runs them while the figure is on screen and not at all under
 * reduced motion. Text changes go through textContent and DOM nodes.
 */
import {codeFrames} from '../utils/figures/code-window';
import {
  bell,
  follow,
  scatter,
  team,
  type Point,
} from '../utils/figures/layouts';
import {loop} from './loop';

const each = (name: string, start: (figure: HTMLElement) => void) =>
  document.querySelectorAll<HTMLElement>(`[data-fig="${name}"]`).forEach(start);

const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Keeps an element as tall as its tallest state while its figure moves, so
 * swapping text never pushes anything around. `show` puts state i into it.
 * Still pages are left alone: they only ever show one state.
 */
const holdHeight = (
  el: HTMLElement,
  states: number,
  show: (state: number) => void,
) => {
  if (still) return;
  let width = -1;
  const measure = () => {
    // Only a change of width can change how the text wraps. Phones fire
    // resize on every scroll that hides the address bar; skip those.
    if (el.clientWidth === width) return;
    width = el.clientWidth;
    const now = [...el.childNodes];
    el.style.minHeight = '';
    let tallest = 0;
    for (let state = 0; state < states; state++) {
      show(state);
      tallest = Math.max(tallest, el.offsetHeight);
    }
    el.replaceChildren(...now);
    el.style.minHeight = `${tallest}px`;
  };
  measure();
  window.addEventListener('resize', measure);
  // The web font can wrap differently from the fallback it replaces.
  void document.fonts.ready.then(() => {
    width = -1;
    measure();
  });
};

each('typo', figure => {
  const posts = JSON.parse(figure.dataset.posts ?? '[]') as {
    before: string;
    mark: string;
    after: string;
    rating: number;
  }[];
  const post = figure.querySelector<HTMLElement>('[data-post]');
  const rating = figure.querySelector('[data-rating]');
  const dots = [...figure.querySelectorAll('i')];
  if (!post || !rating) return;
  const write = (i: number) => {
    const {before, mark, after} = posts[i];
    const marked = document.createElement('u');
    marked.textContent = mark;
    post.replaceChildren(before, ...(mark ? [marked] : []), after);
  };
  holdHeight(post, posts.length, write);
  const show = (i: number) => {
    const score = posts[i].rating;
    write(i);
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

/** A figure's captions, with room held for the longest one. */
const captionsOf = (figure: HTMLElement) => {
  const captions = JSON.parse(figure.dataset.captions ?? '[]') as string[];
  const result = figure.querySelector<HTMLElement>('[data-result]');
  if (result) {
    holdHeight(result, captions.length, i => {
      result.textContent = captions[i];
    });
  }
  return captions;
};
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

const moveTo = (el: SVGElement, [x, y]: Point) => {
  el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
};

// The code window types BASIC, runs it, clears, types assembly, and repeats.
each('basic', figure => {
  const screen = figure.querySelector('pre');
  if (!screen) return;
  loop(
    figure,
    codeFrames().map(
      frame =>
        [
          frame.wait,
          () => {
            screen.dataset.program = frame.program;
            screen.textContent = frame.text + '\u2588';
          },
        ] as const,
    ),
  );
});

// The stairs build one step at a time while the dot hops up them.
each('stairs', figure => {
  const steps = [...figure.querySelectorAll('[data-step]')];
  const hop = figure.querySelector<HTMLElement>('[data-hop]');
  if (!hop) return;
  const show = (climbed: number) => {
    steps.forEach((step, i) => step.toggleAttribute('data-in', i < climbed));
    hop.style.setProperty('--c', String(climbed));
  };
  loop(
    figure,
    [1000, 1500, 1500, 1500, 4800].map(
      (wait, climbed) => [wait, () => show(climbed)] as const,
    ),
  );
});

// Scattered dots fall into a bell curve.
each('curve', figure => {
  const dots = [...figure.querySelectorAll<SVGElement>('circle')];
  const loose = scatter(dots.length, 9);
  const curve = bell();
  dots.forEach(dot =>
    dot.style.setProperty('--w', `${Math.floor(Math.random() * 500)}ms`),
  );
  const show = (settled: boolean) =>
    dots.forEach((dot, i) => {
      moveTo(dot, settled ? curve[i] : loose[i]);
      dot.toggleAttribute('data-lit', settled);
    });
  loop(figure, [
    [2300, () => show(false)],
    [5400, () => show(true)],
  ]);
});

// A small team, a very big one, small teams again.
each('teams', figure => {
  const captions = captionsOf(figure);
  const dots = [...figure.querySelectorAll<SVGElement>('circle')];
  const show = (step: 0 | 1 | 2) => {
    team(step).forEach(({at, visible, lit}, i) => {
      moveTo(dots[i], at);
      dots[i].style.opacity = visible ? '1' : '0';
      dots[i].toggleAttribute('data-lit', lit);
    });
    say(figure, captions[step]);
  };
  loop(figure, [
    [2000, () => show(0)],
    [2900, () => show(1)],
    [5000, () => show(2)],
  ]);
});

// The lead moves to the next box and the teammates follow.
each('follow', figure => {
  const dots = [...figure.querySelectorAll<SVGElement>('circle')];
  const show = (stop: 0 | 1 | 2 | 3) =>
    follow(stop).forEach((point, i) => moveTo(dots[i], point));
  loop(
    figure,
    ([0, 1, 2, 3] as const).map(
      stop => [stop === 3 ? 3600 : 2700, () => show(stop)] as const,
    ),
  );
});
