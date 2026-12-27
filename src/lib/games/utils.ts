import type { Cell } from "../dotMatrix";

export type Game = {
  dirs: string[];
  dot: Cell;
  delay: number;
  cells(): Cell[];
  tick(): Cell[] | undefined;
  steer(dir: string, down: boolean): void;
};

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export const covers = (start: number, length: number, n: number) =>
  n >= start && n < start + length;

// slant: the ball's angle off the paddle's normal in 22.5° steps, from -2 to 2
export const deflect = (slant: number, push: number) => clamp(slant + push, -2, 2);

export const stride = (slant: number, steps: number) =>
  Math.abs(slant) === 1 && steps % 2 ? 0 : Math.sign(slant);

export const same = (a: Cell, b: Cell) => a[0] === b[0] && a[1] === b[1];

export const hits = (cells: Cell[], cell: Cell) => cells.some((c) => same(c, cell));
