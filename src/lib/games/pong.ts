import type { Cell } from "../dotMatrix";
import { clamp, covers, deflect, stride, type Game } from "./utils";

const height = 4;
const moves: Record<string, number> = { up: -1, down: 1 };

const coin = () => (Math.random() < 0.5 ? -1 : 1);

export const pong = (cols: number, rows: number): Game => {
  let ball: Cell = [Math.floor(cols / 2), Math.floor(rows / 2)];
  let dx = -1;
  let slant = 2;
  let steps = 0;
  let frame = 0;
  let spin = coin();
  let you = (rows - height) / 2;
  let move = 0;
  let tap = 0;
  let returns = 0;

  const fit = (top: number) => clamp(top, 1, rows - 1 - height);

  const paddle = (x: number, top: number) =>
    Array.from({ length: height }, (_, i): Cell => [x, top + i]);

  const cells = () => {
    const width = cols - 2;
    const score = Array.from({ length: returns }, (_, i): Cell => [
      1 + (i % width),
      i < width ? 0 : rows - 1,
    ]);
    const sweep = dx > 0 ? clamp(ball[0] - (cols - 3), -1, 1) : 0;
    const cpu = fit(ball[1] - 1 + sweep * spin);
    return [...score, ...paddle(0, you), ...paddle(cols - 1, cpu), ball];
  };

  return {
    dirs: Object.keys(moves),
    dot: [0, Math.floor(rows / 2)],
    delay: 50,
    cells,
    tick() {
      const main = frame++ % 2 === 0;
      you = fit(you + (tap || (main ? move : 0)));
      tap = 0;
      if (!main) return cells();
      const [x, y] = ball;
      if (x === 0) return;
      const onPaddle = covers(you, height, y) || covers(you, height, y + Math.sign(slant));
      if (x + dx === 0 && onPaddle) {
        dx = 1;
        slant = deflect(slant, 2 * move);
        returns++;
        this.delay *= 0.95;
      }
      if (x + dx === cols - 1) {
        dx = -1;
        slant = deflect(slant, spin);
        spin = coin();
      }
      if (!covers(1, rows - 2, y + Math.sign(slant))) slant = -slant;
      ball = [x + dx, y + stride(slant, steps++)];
      return cells();
    },
    steer(name, down) {
      if (down) move = tap = moves[name];
      else if (move === moves[name]) move = 0;
    },
  };
};
