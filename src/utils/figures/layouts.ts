/**
 * Where the dots of the About figures sit. All of them are drawn in a
 * 300 by 176 box, except `follow`, which uses 300 by 130.
 */
export type Point = readonly [x: number, y: number];

/** `count` points spread over the figure, the same every time for one seed. */
export function scatter(count: number, seed: number): Point[] {
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return Array.from({length: count}, () => {
    const x = 8 + random() * 284;
    return [x, 8 + random() * 160] as const;
  });
}

const BELL_COLUMNS = [1, 2, 3, 5, 8, 11, 14, 16, 16, 14, 11, 8, 5, 3, 2, 1];

/** The same 120 points stacked into a bell curve, left column first. */
export function bell(): Point[] {
  return BELL_COLUMNS.flatMap((height, column) =>
    Array.from(
      {length: height},
      (_, row) => [20 + column * 17.3, 168 - row * 10.2] as const,
    ),
  );
}

const TEAM_SIZE = 120;
const CENTER: Point = [150, 88];

/** A sunflower spiral around the center: one big team. */
function crowd(i: number): Point {
  const radius = Math.sqrt(i + 0.5) * 6.9;
  const turn = i * 2.39996;
  return [150 + radius * Math.cos(turn) * 1.25, 88 + radius * Math.sin(turn)];
}

/** Twenty teams of six in a 5 by 4 grid: one dot in the middle, five around it. */
function squad(i: number): Point {
  const group = Math.floor(i / 6);
  const member = i % 6;
  const x = 30 + (group % 5) * 60;
  const y = 22 + Math.floor(group / 5) * 44;
  const turn = member * 1.2566;
  return member ? [x + 11 * Math.cos(turn), y + 11 * Math.sin(turn)] : [x, y];
}

/** The teams figure: 0 a small team, 1 a very big one, 2 small teams again. */
export function team(
  step: 0 | 1 | 2,
): {at: Point; visible: boolean; lit: boolean}[] {
  return Array.from({length: TEAM_SIZE}, (_, i) => {
    const founder = i < 6;
    const visible = step > 0 || founder;
    return {
      at: step === 2 ? squad(i) : visible ? crowd(i) : CENTER,
      visible,
      lit: step === 2 || founder,
    };
  });
}

const FOLLOWERS: readonly Point[] = [
  [0, -22],
  [-18, 4],
  [0, 6],
  [18, 4],
  [-18, 26],
  [0, 28],
  [18, 26],
];

/** The follow figure: a lead dot and six teammates in box 0 to 3. */
export function follow(stop: 0 | 1 | 2 | 3): Point[] {
  return FOLLOWERS.map(([x, y]) => [37 + stop * 75 + x, 64 + y] as const);
}
