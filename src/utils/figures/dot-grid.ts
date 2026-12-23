/** One dot of the hero grid: does it stay lit, and how late does it start to fade. */
export interface Dot {
  kept: boolean;
  /** 0 to .55, as a share of the whole thinning. */
  delay: number;
}

/** Picks which `keep` of `count` dots stay lit and gives every dot its own delay. */
export function dealDots(
  count: number,
  keep: number,
  random: () => number,
): Dot[] {
  const kept = new Set<number>();
  while (kept.size < Math.min(keep, count)) {
    kept.add(Math.floor(random() * count));
  }
  return Array.from({length: count}, (_, i) => ({
    kept: kept.has(i),
    delay: random() * 0.55,
  }));
}

/**
 * How far a dot has faded when the grid's thinning is at `progress` (0 to 1):
 * 0 is lit, 1 is quiet. Each dot eases over its own slice of the progress.
 */
export function fade(dot: Dot, progress: number): number {
  if (dot.kept) return 0;
  const q = Math.min(1, Math.max(0, (progress - dot.delay) / 0.45));
  return q * q * (3 - 2 * q);
}
