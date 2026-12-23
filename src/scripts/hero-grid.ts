/**
 * The homepage dot grid. One canvas, so every dot is painted once per frame
 * and nothing can flash. `progress` runs from 0 (every dot lit) to 1 (only a
 * few left). The dots are decoration: their number stands for nothing.
 */
import {dealDots, fade, type Dot} from '../utils/figures/dot-grid';

const KEEP = 24;
const WIDE = {cols: 48, rows: 10};
const NARROW = {cols: 24, rows: 20};

type Rgb = [number, number, number];

function start(canvas: HTMLCanvasElement, caption: HTMLElement): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const root = document.documentElement;
  const desktop = window.matchMedia('(min-width: 861px)');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let shape = WIDE;
  let dots: Dot[] = [];
  let lit: Rgb = [0, 0, 0];
  let quiet: Rgb = [0, 0, 0];
  let progress = 0;
  let frame = 0;
  let timer = 0;
  let seen = false;

  const deal = () => {
    dots = dealDots(shape.cols * shape.rows, KEEP, Math.random);
  };

  const readColors = () => {
    const style = getComputedStyle(root);
    const rgb = (name: string): Rgb => {
      const n = parseInt(style.getPropertyValue(name).trim().slice(1), 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    };
    lit = rgb('--fig-on');
    quiet = rgb('--fig-off');
  };

  /**
   * Match the bitmap to the box CSS reserved, at the current pixel ratio.
   * Done on every paint, so zooming or moving to another screen can't leave
   * the drawing at the wrong scale.
   */
  const fit = () => {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(
      (canvas.clientWidth / shape.cols) * shape.rows * ratio,
    );
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  };

  const paint = () => {
    fit();
    const width = canvas.clientWidth;
    const ratio = window.devicePixelRatio || 1;
    const cell = width / shape.cols;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.clearRect(0, 0, width, cell * shape.rows);
    dots.forEach((dot, i) => {
      const q = fade(dot, progress);
      const color = lit.map((v, j) => Math.round(v + (quiet[j] - v) * q));
      context.fillStyle = `rgb(${color.join(',')})`;
      context.beginPath();
      context.arc(
        ((i % shape.cols) + 0.5) * cell,
        (Math.floor(i / shape.cols) + 0.5) * cell,
        cell * (0.37 - 0.23 * q),
        0,
        Math.PI * 2,
      );
      context.fill();
    });
  };

  const say = (few: boolean) => {
    caption.textContent =
      (few ? caption.dataset.few : caption.dataset.full) ?? '';
  };

  /** Keep the caption as tall as its longer sentence, so swapping them moves nothing below. */
  let captionWidth = -1;
  const holdCaption = () => {
    // Only a change of width can change how the sentences wrap.
    if (caption.clientWidth === captionWidth) return;
    captionWidth = caption.clientWidth;
    const now = caption.textContent;
    caption.style.minHeight = '';
    let tallest = 0;
    for (const few of [false, true]) {
      say(few);
      tallest = Math.max(tallest, caption.offsetHeight);
    }
    caption.textContent = now;
    caption.style.minHeight = `${tallest}px`;
  };

  /** Pick the grid for this width, then redraw. */
  const resize = () => {
    const next = desktop.matches ? WIDE : NARROW;
    if (next !== shape || dots.length === 0) {
      shape = next;
      deal();
    }
    if (!still) holdCaption();
    paint();
  };

  /** Move to all dots (0) or the few (1) over `ms`, hold, then go the other way. */
  const run = (to: 0 | 1, ms: number, hold: number) => {
    const from = progress;
    const began = performance.now();
    // New dots each round, but never in the middle of a fade.
    if (to && progress === 0) deal();
    say(to === 1);
    const tick = (now: number) => {
      const u = Math.min(1, (now - began) / ms);
      progress = from + (to - from) * u;
      paint();
      if (u < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        timer = window.setTimeout(
          () => (to ? run(0, 1100, 450) : run(1, 2200, 4000)),
          hold,
        );
      }
    };
    frame = requestAnimationFrame(tick);
  };

  readColors();
  if (still) progress = 1;
  else say(false);
  resize();

  new ResizeObserver(resize).observe(canvas);
  // Zooming changes the pixel ratio without always changing the canvas's own width.
  window.addEventListener('resize', resize);
  // The web font can wrap differently from the fallback it replaces.
  void document.fonts.ready.then(() => {
    captionWidth = -1;
    resize();
  });
  new MutationObserver(() => {
    readColors();
    paint();
  }).observe(root, {attributeFilter: ['class']});

  if (still) return;
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting === seen) return;
    seen = entry.isIntersecting;
    window.clearTimeout(timer);
    cancelAnimationFrame(frame);
    if (seen) {
      timer = window.setTimeout(
        () => (progress > 0.5 ? run(0, 1100, 450) : run(1, 2200, 4000)),
        700,
      );
    }
  }).observe(canvas);
}

const canvas = document.querySelector<HTMLCanvasElement>('[data-hero-grid]');
const caption = document.querySelector<HTMLElement>('[data-hero-caption]');
if (canvas && caption) start(canvas, caption);
