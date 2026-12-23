import {describe, expect, it} from 'vitest';
import {bell, follow, scatter, team, type Point} from './layouts';

const inside = (points: readonly Point[], width: number, height: number) => {
  for (const [x, y] of points) {
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x).toBeLessThanOrEqual(width);
    expect(y).toBeGreaterThanOrEqual(0);
    expect(y).toBeLessThanOrEqual(height);
  }
};

describe('scatter', () => {
  it('places 120 points inside the 300 by 176 figure', () => {
    const points = scatter(120, 9);
    expect(points).toHaveLength(120);
    inside(points, 300, 176);
  });

  it('gives the same points for the same seed', () => {
    expect(scatter(120, 9)).toEqual(scatter(120, 9));
    expect(scatter(120, 9)).not.toEqual(scatter(120, 10));
  });
});

describe('bell', () => {
  it('stacks 120 points into a bell inside the figure', () => {
    const points = bell();
    expect(points).toHaveLength(120);
    inside(points, 300, 176);
  });

  it('is tallest in the middle and one dot high at the ends', () => {
    const heights = new Map<number, number>();
    for (const [x] of bell()) heights.set(x, (heights.get(x) ?? 0) + 1);
    const columns = [...heights.entries()].sort((a, b) => a[0] - b[0]);
    expect(columns).toHaveLength(16);
    expect(columns[0][1]).toBe(1);
    expect(columns[15][1]).toBe(1);
    expect(Math.max(...columns.map(c => c[1]))).toBe(16);
  });
});

describe('team', () => {
  it('has 120 dots inside the figure at every step', () => {
    for (const step of [0, 1, 2] as const) {
      const dots = team(step);
      expect(dots).toHaveLength(120);
      inside(
        dots.map(dot => dot.at),
        300,
        176,
      );
    }
  });

  it('starts as a small team of six', () => {
    const dots = team(0);
    expect(dots.filter(dot => dot.visible)).toHaveLength(6);
    expect(dots.filter(dot => dot.lit)).toHaveLength(6);
  });

  it('grows to everyone, with the first six still lit', () => {
    const dots = team(1);
    expect(dots.every(dot => dot.visible)).toBe(true);
    expect(dots.filter(dot => dot.lit)).toHaveLength(6);
  });

  it('ends as twenty lit teams of six', () => {
    const dots = team(2);
    expect(dots.every(dot => dot.visible && dot.lit)).toBe(true);
    // Each team's first dot is its center, and the centers form a 5 by 4 grid.
    const centers = dots.filter((_, i) => i % 6 === 0).map(dot => dot.at);
    expect(new Set(centers.map(([x]) => x)).size).toBe(5);
    expect(new Set(centers.map(([, y]) => y)).size).toBe(4);
  });
});

describe('follow', () => {
  it('has seven dots inside the 300 by 130 figure at every stop', () => {
    for (const stop of [0, 1, 2, 3] as const) {
      const points = follow(stop);
      expect(points).toHaveLength(7);
      inside(points, 300, 130);
    }
  });

  it('moves the whole group one box to the right per stop', () => {
    const first = follow(0);
    follow(3).forEach(([x, y], i) => {
      expect(x - first[i][0]).toBeCloseTo(225);
      expect(y).toBe(first[i][1]);
    });
  });
});
