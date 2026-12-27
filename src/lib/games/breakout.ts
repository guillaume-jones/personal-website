import type { Cell } from "../dotMatrix";
import { clamp, covers, deflect, hits, stride, type Game } from "./utils";

const width = 5;
const wall = [
  ".###.###.###.###.###.###.###.",
  "..###.###.###.###.###.###.###",
  "##.###.###.###.###.###.###.##",
  "###.###.###.###.###.###.###..",
];
const moves: Record<string, number> = { left: -1, right: 1 };

const row = (x: number, y: number, length: number) =>
  Array.from({ length }, (_, i): Cell => [x + i, y]);

export const breakout = (cols: number, rows: number): Game => {
  const dot: Cell = [Math.floor(cols / 2), rows - 2];
  let ball = dot;
  let slant = 2;
  let dy = -1;
  let steps = 0;
  let frame = 0;
  let bricks = wall.flatMap((pattern, i) =>
    [...pattern.matchAll(/#+/g)].map((match) => row(match.index, 2 + 2 * i, match[0].length)),
  );
  let breaking: { brick: Cell[]; ticks: number }[] = [];
  let pad = (cols - width) / 2;
  let lastPad = pad;
  let move = 0;
  let tap = 0;

  const cells = () => [
    ...bricks.flat(),
    ...breaking.filter(({ ticks }) => ticks % 2).flatMap(({ brick }) => brick),
    ...row(pad, rows - 1, width),
    ball,
  ];

  return {
    dirs: Object.keys(moves),
    dot,
    delay: 50,
    cells,
    tick() {
      pad = clamp(pad + (tap || move), 1, cols - 1 - width);
      tap = 0;
      if (frame++ % 2 === 0) return cells();
      const shift = pad - lastPad;
      lastPad = pad;
      for (const shard of breaking) shard.ticks--;
      breaking = breaking.filter(({ ticks }) => ticks > 0);
      const [x, y] = ball;
      if (y === rows - 1) return;
      const onPaddle = covers(pad, width, x) || covers(pad, width, x + Math.sign(slant));
      if (y + dy === rows - 1 && onPaddle) {
        slant = deflect(slant, shift);
        dy = -1;
      }
      if (!covers(1, cols - 2, x + Math.sign(slant))) slant = -slant;
      if (y + dy < 0) dy = -dy;
      const next: Cell = [x + stride(slant, steps++), y + dy];
      const hit = bricks.findIndex((brick) => hits(brick, next));
      if (hit < 0) ball = next;
      else {
        const [brick] = bricks.splice(hit, 1);
        breaking.push({ brick, ticks: 5 });
        dy = -dy;
        this.delay *= 0.96;
      }
      return bricks.length || breaking.length ? cells() : undefined;
    },
    steer(name, down) {
      if (down) move = tap = moves[name];
      else if (move === moves[name]) move = 0;
    },
  };
};
