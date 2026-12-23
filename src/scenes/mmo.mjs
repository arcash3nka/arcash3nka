// Карта из MERGEIT-MMO: '.' равнина, '^' лес, '~' болото. Всадник объезжает её по кругу.
import { canvas } from "../lib/canvas.mjs";
import { noise, rect, wave } from "../lib/pixels.mjs";

const MAP = [
  "....................", "..^^^.......~~......", "..^^^...^...~~...^^.", ".......^^^.......^^.", "....~~..^...........", "....~~......^^......", "............^^...~~.",
  "..~~.............~~.", "..........^^^.......", "...^^.....^^^...~~~.", "...^^...........~~~.", "........~~..........", "........~~.....^^...", ".^^.............^^..",
  ".^^......^^^........", ".........^^^...~~...", "....~~.........~~...", "....~~....^.........", "..........^^^.......", "....................",
];
const THINGS = [["base", 0, 0], ["chest", 14, 0], ["chest", 18, 18], ["altar", 6, 1], ["altar", 13, 16], ["spring", 2, 4], ["spring", 17, 4], ["trap", 9, 6], ["trap", 7, 10]];
const ROUTE = [[5, 7], [9, 7], [9, 11], [5, 11]]; // углы замкнутого маршрута
const OX = 172, OY = 34;
const iso = (x, y) => [OX + (x - y) * 8, OY + (x + y) * 4];
const cells = MAP.flatMap((row, y) => [...row].map((kind, x) => ({ kind, x, y })));
const objects = [...cells.filter((c) => c.kind === "^").map((c) => ["tree", c.x, c.y]), ...THINGS].sort((a, b) => a[1] + a[2] - b[1] - b[2]);

const path = ROUTE.flatMap(([x, y], i) => {
  const [nx, ny] = ROUTE[(i + 1) % ROUTE.length], n = Math.abs(nx - x) + Math.abs(ny - y);
  return Array.from({ length: n }, (_, k) => [x + (nx - x) * k / n, y + (ny - y) * k / n]);
});

function tile(g, x, y, color) {
  const [a, b] = iso(x, y);
  [2, 4, 6, 8, 8, 6, 4, 2].forEach((w, i) => rect(g, color, a - w, b + i, w * 2, 1));
}

let ground;
function paintGround() {
  const [c, g] = canvas(344, 240);
  for (let x = 12; x < 332; x++) {
    const u = Math.abs(x - 172), edge = Math.floor(OY + 160 - u / 2), q = Math.floor(x / 5), d = Math.floor(8 + (1 - u / 160) * 26 * (0.55 + 0.45 * noise(q, 4)));
    rect(g, "#4a9f9a", x, edge, 1, 4); rect(g, x < 172 ? "#4338b8" : "#2f2796", x, edge + 4, 1, d); rect(g, x < 172 ? "#2f2796" : "#1f1870", x, edge + 4 + Math.floor(d * 0.55), 1, Math.ceil(d * 0.45));
    if (noise(q, 9) < 0.14) rect(g, "#ff6a4a", x, edge + 8 + (q % 4) * 2, 1, 2);
  }
  for (const { kind, x, y } of cells) {
    const r = noise(x, y);
    tile(g, x, y, kind === "~" ? "#4cc6e8" : kind === "^" ? "#6cbfa9" : r < 0.33 ? "#93dcbc" : r < 0.66 ? "#8bd5b7" : "#9be2c3");
    if (kind === "." && r > 0.8) { const [a, b] = iso(x, y), c2 = r > 0.95 ? "#ff8fb0" : "#6fc3a4"; rect(g, c2, a - 2, b + 3, 1, 2); rect(g, c2, a + 2, b + 4, 1, 1); }
  }
  return c;
}

const DRAW = {
  tree(R, x, y) { const h = 9 + Math.floor(noise(x, y) * 5); R("#1f1870", -1, 2, 2, 4); R("#2b2a9c", -4, -1, 8, 4); R("#2b2a9c", -3, 5 - h, 6, h - 4); R("#4a5be0", -3, 5 - h, 3, h - 5); R("#4a5be0", -4, -1, 3, 2); R("#6f8cf5", -2, 3 - h, 3, 2); },
  base(R) { R("#9a90ea", -7, -8, 14, 13); R("#c9c2ff", -7, -8, 6, 13); R("#e4dfff", -9, -12, 4, 16); R("#8075d8", 5, -12, 4, 16); R("#ffb43c", -1, 0, 3, 5); R("#7a70d6", 0, -20, 1, 12); R("#ff4f3c", 1, -20, 6, 4); },
  chest(R) { R("#b5561f", -3, 0, 7, 5); R("#ffb43c", -3, -1, 7, 2); R("#fff2b8", 0, 1, 1, 2); },
  altar(R, x, y, p) { R("#e9e6ff", -4, 3, 8, 2); R("#c9c2ff", -2, -3, 4, 6); R("#c05cff", -1, -7 + Math.round(wave(p, 2)), 2, 3); },
  spring(R, x, y, p) { R("#ffffff", -4, 2, 8, 3); R("#35d0f0", -3, 2, 6, 2); R("#ffffff", 0, -3 + Math.floor(p * 24) % 3, 1, 3); },
  trap(R) { R("#5b2b6b", -4, 3, 8, 2); for (let i = -3; i < 4; i += 2) R("#ff4f6d", i, 1, 1, 3); },
};

function rider(g, p) {
  const at = p * path.length, i = Math.floor(at) % path.length, k = at - Math.floor(at), [x0, y0] = path[i], [x1, y1] = path[(i + 1) % path.length];
  const [a, ground0] = iso(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k), x = Math.round(a), hop = Math.round(Math.sin(k * Math.PI) * 3), y = Math.round(ground0) - hop;
  const flip = (x1 - x0) - (y1 - y0) < 0, leg = k > 0.5 ? 1 : 0;
  rect(g, "rgba(20,17,60,.3)", x - 6, Math.round(ground0) + 5, 12, 2);
  const R = (c, dx, dy, w, h) => rect(g, c, x + (flip ? -dx - w : dx), y + dy, w, h);
  R("#ffffff", -6, -3, 11, 5); R("#ffffff", 4, -8, 3, 7); R("#ffffff", 6, -7, 3, 3); R("#c9c2ff", -6, 1, 11, 1); R("#ffffff", -5 + leg, 2, 2, 4); R("#ffffff", 3 - leg, 2, 2, 4);
  R("#14113c", 3, -9, 2, 4); R("#14113c", -8, -3, 2, 5); R("#ff3b2f", -3, -10, 5, 7); R("#ffb43c", -3, -5, 5, 1); R("#ffd9c2", -2, -14, 4, 4); R("#1d1470", -3, -16, 6, 3); R("#ff4f6d", -3, -18, 2, 2);

}

export default {
  frames: 48, fps: 12,
  draw(g, { p }) {
    g.drawImage(ground ??= paintGround(), 0, 0);
    for (const { kind, x, y } of cells) if (kind === "~") { const [a, b] = iso(x, y); rect(g, "#a6ecfa", a - 3 + Math.round(wave(p, 1, x * 1.7 + y) * 2), b + 3, 5, 1); }
    const at = p * path.length, i = Math.floor(at) % path.length, depth = path[i][0] + path[i][1] + 0.1;
    let placed = false;
    for (const [kind, x, y] of objects) {
      if (!placed && x + y > depth) { rider(g, p); placed = true; }
      const [a, b] = iso(x, y); DRAW[kind]((c, dx, dy, w, h) => rect(g, c, a + dx, b + dy, w, h), x, y, p);
    }
    if (!placed) rider(g, p);
  },
};
