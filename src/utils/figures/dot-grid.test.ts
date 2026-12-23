import {describe, expect, it} from 'vitest';
import {dealDots, fade} from './dot-grid';

/** A repeatable stand-in for Math.random. */
const seeded = (seed: number) => () =>
  (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('dealDots', () => {
  it('keeps exactly the number asked for', () => {
    const dots = dealDots(480, 24, seeded(7));
    expect(dots).toHaveLength(480);
    expect(dots.filter(dot => dot.kept)).toHaveLength(24);
  });

  it('gives every dot a delay from 0 to .55', () => {
    for (const dot of dealDots(480, 24, seeded(3))) {
      expect(dot.delay).toBeGreaterThanOrEqual(0);
      expect(dot.delay).toBeLessThanOrEqual(0.55);
    }
  });

  it('picks different dots when the random numbers differ', () => {
    const kept = (seed: number) =>
      dealDots(480, 24, seeded(seed)).flatMap((dot, i) =>
        dot.kept ? [i] : [],
      );
    expect(kept(1)).not.toEqual(kept(2));
  });
});

describe('fade', () => {
  it('leaves a kept dot lit at any progress', () => {
    for (const progress of [0, 0.3, 0.7, 1]) {
      expect(fade({kept: true, delay: 0.2}, progress)).toBe(0);
    }
  });

  it('takes the other dots from lit to quiet', () => {
    for (const delay of [0, 0.25, 0.55]) {
      const dot = {kept: false, delay};
      expect(fade(dot, 0)).toBe(0);
      expect(fade(dot, 1)).toBe(1);
    }
  });

  it('waits for its delay, then eases without going backwards', () => {
    const dot = {kept: false, delay: 0.3};
    expect(fade(dot, 0.3)).toBe(0);
    let last = 0;
    for (let progress = 0; progress <= 1; progress += 0.05) {
      const now = fade(dot, progress);
      expect(now).toBeGreaterThanOrEqual(last);
      expect(now).toBeLessThanOrEqual(1);
      last = now;
    }
  });
});
