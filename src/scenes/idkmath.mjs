// Плита с логотипом idk.math и граф перед ней: раз за цикл обход проходит по всем вершинам.
import { HEAT, disc, ease, island, prism, rect, wave } from "../lib/pixels.mjs";

const IDK = [
  ".##....##.##......",
  ".##....##.##......",
  ".......##.##......",
  "###..####.##.##...",
  ".##.##.##.####....",
  ".##.##.##.###.....",
  ".##.##.##.####....",
  ".##.##.##.##.##.##",
  ".##..####.##.##.##",
];
const MATH = [
  "...........#..#....",
  "...........#..#....",
  "####...##.###.###..",
  "#.#.#....#.#..#..#.",
  "#.#.#..###.#..#..#.",
  "#.#.#.#..#.#..#..#.",
  "#.#.#..###.##.#..#.",
];
const NODES = [[50, 140], [106, 163], [172, 192], [238, 163], [294, 140], [172, 161]];
const LOOP = [0, 1, 2, 3, 4, 5], CHORDS = [[1, 5], [2, 5], [3, 5]];
const CELL = 5, X = 114, Y = 14, W = 116, H = 112;

const cells = (rows, fn) => rows.forEach((row, j) => [...row].forEach((ch, i) => ch === "#" && fn(i, j)));

function line(g, [x0, y0], [x1, y1], color) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) rect(g, color, Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), 2, 2);
}

export default {
  frames: 48, fps: 12,
  draw(g, { p }) {
    island(g, 172, 138, 150, 30);

    // плита: тень, бок, лицо
    rect(g, "rgba(20,17,60,.25)", X - 4, Y + H, W + 16, 6);
    for (let i = 8; i > 0; i--) rect(g, i > 6 ? "#5a4fc4" : "#2f2796", X + i, Y - Math.round(i / 2) + 2, W, H);
    rect(g, "#0b0a14", X, Y, W, H); rect(g, "#7a70d6", X, Y, W, 2);
    cells(IDK, (i, j) => rect(g, "#ffffff", X + 14 + i * CELL, Y + 12 + j * CELL, CELL, CELL));
    cells(MATH, (i, j) => {
      const lit = wave(p, 1, -i * 0.33); // цветная волна проходит по точкам слева направо
      disc(g, X + 14 + i * CELL + 2, Y + 66 + j * CELL + 2, 2, lit > 0.72 ? HEAT[2 + (i + j) % 6] : "#ffffff");
    });

    // граф: рёбра, вершины и точка обхода
    LOOP.forEach((a, i) => line(g, NODES[a], NODES[LOOP[(i + 1) % LOOP.length]], "#2f2796"));
    CHORDS.forEach(([a, b]) => line(g, NODES[a], NODES[b], "#4a9f9a"));
    const at = p * LOOP.length, from = Math.floor(at) % LOOP.length, t = ease(at - Math.floor(at));
    const [a, b] = [NODES[LOOP[from]], NODES[LOOP[(from + 1) % LOOP.length]]];
    disc(g, Math.round(a[0] + (b[0] - a[0]) * t), Math.round(a[1] + (b[1] - a[1]) * t), 4, "#ffd24a");
    [...LOOP].sort((m, n) => NODES[m][1] - NODES[n][1]).forEach((k) => {
      const away = Math.min(Math.abs(at - k), LOOP.length - Math.abs(at - k)); // подскакивает, когда обход рядом
      prism(g, ...NODES[k], 11, Math.round(8 + 16 * ease(1 - away)), [2, 5, 3, 6, 4, 7][k]);
    });
  },
};
