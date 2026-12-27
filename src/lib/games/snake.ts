import type { Cell } from "../dotMatrix";
import { hits, same, type Game } from "./utils";

const dirs: Record<string, Cell> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export const snake = (cols: number, rows: number): Game => {
  const dot: Cell = [Math.floor(cols / 2), Math.floor(rows / 2)];
  let body = [0, 1, 2].map((i): Cell => [dot[0] - i, dot[1]]);
  let dir = dirs.right;
  let queue: Cell[] = [];

  const isCorner = ([x, y]: Cell) => x % (cols - 1) === 0 && y % (rows - 1) === 0;

  const step = ([x, y]: Cell): Cell => [(x + dir[0] + cols) % cols, (y + dir[1] + rows) % rows];

  const place = () => {
    let cell: Cell;
    do {
      cell = [Math.floor(Math.random() * cols), Math.floor(Math.random() * rows)];
    } while (hits(body, cell) || isCorner(cell));
    return cell;
  };

  let food = place();

  const cells = () => [...body, food];

  return {
    dirs: Object.keys(dirs),
    dot,
    delay: 109,
    cells,
    tick() {
      dir = queue.shift() ?? dir;
      let head = step(body[0]);
      while (isCorner(head)) head = step(head);
      const eats = same(food, head);
      const rest = eats ? body : body.slice(0, -1);
      if (hits(rest, head)) return;
      body = [head, ...rest];
      if (eats) food = place();
      return cells();
    },
    steer(name, down) {
      const next = dirs[name];
      const last = queue.at(-1) ?? dir;
      if (down && queue.length < 2 && next[0] !== last[0] && next[1] !== last[1]) queue.push(next);
    },
  };
};
