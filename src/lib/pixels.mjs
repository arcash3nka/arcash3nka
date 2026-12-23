// Кирпичики рисования. Ничего не знают ни о README, ни о проектах.

export const TAU = Math.PI * 2;
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const ease = (v) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };

/** Случайность без Math.random: одинаковые входы всегда дают одинаковую картинку. */
export const noise = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Волна, которая за один цикл (p от 0 до 1) проходит целое число раз, поэтому анимация замыкается без рывка. */
export const wave = (p, turns = 1, phase = 0) => Math.sin(TAU * turns * p + phase);

export const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const css = (c, k = 1, alpha = 1) => `rgba(${c.map((v) => clamp(Math.round(v * k), 0, 255)).join(",")},${alpha})`;

export const HEAT = ["#1d1470", "#2b2fd8", "#2a86f5", "#35d0f0", "#f58fd0", "#ff4f6d", "#ff5a2c", "#ffb43c"];
const HEAT_LEFT = ["#120c4c", "#1d1fa6", "#1f63cc", "#22a3c9", "#c95fa6", "#cc3550", "#cc4020", "#d98a1f"];
const HEAT_RIGHT = ["#0c0836", "#151678", "#174b9e", "#197f9e", "#9c4480", "#a02740", "#a02f16", "#ad6b14"];

/** Буквы, которыми рисуют пиксель-арт в content.json и icons.mjs. Точка это пустота. */
export const PALETTE = {
  k: "#14113c", w: "#ffffff", o: "#ff9a3c", r: "#ff4f3c", g: "#3fae7c", y: "#ffd24a",
  b: "#2b2fd8", c: "#35d0f0", p: "#ff7db4", i: "#1d1470", l: "#c9c2ff", v: "#7a70d6",
};

export const rect = (g, color, x, y, w, h) => { g.fillStyle = color; g.fillRect(x, y, w, h); };

export function sprite(g, rows, x, y, scale = 1, palette = PALETTE) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch !== ".") rect(g, palette[ch] ?? "#ff00ff", x + i * scale, y + j * scale, scale, scale);
  }));
}

export function disc(g, x, y, r, color) {
  for (let q = -r; q <= r; q++) { const h = Math.round(Math.sqrt(r * r - q * q)); rect(g, color, x - h, y + q, h * 2 + 1, 1); }
}

export function diamond(g, cx, cy, hw, color) {
  for (let d = -hw; d <= hw; d++) { const h = (hw - Math.abs(d)) / 2; rect(g, color, cx + d, Math.round(cy - h), 1, Math.round(h * 2) + 1); }
}

/** Изометрический столбик. color это индекс в HEAT либо тройка [верх, лево, право]. */
export function prism(g, cx, cy, hw, height, color) {
  const [top, left, right] = Array.isArray(color) ? color : [HEAT[color], HEAT_LEFT[color], HEAT_RIGHT[color]];
  for (let d = -hw; d <= hw; d++) rect(g, d < 0 ? left : right, cx + d, Math.round(cy + (hw - Math.abs(d)) / 2 - height), 1, height + 1);
  diamond(g, cx, cy - height, hw, top);
}

/** Летающий остров: трава сверху, порода снизу. */
export function island(g, cx, cy, hw, depth, grass = "#93dcbc") {
  for (let d = -hw; d <= hw; d++) {
    const edge = Math.round(cy + (hw - Math.abs(d)) / 2), q = Math.floor((d + 999) / 4);
    const n = Math.floor(3 + (1 - Math.abs(d) / hw) * depth * (0.55 + 0.45 * noise(q, hw)));
    rect(g, "#4a9f9a", cx + d, edge, 1, 3);
    rect(g, d < 0 ? "#4338b8" : "#2f2796", cx + d, edge + 3, 1, n);
    rect(g, d < 0 ? "#2f2796" : "#1f1870", cx + d, edge + 3 + Math.floor(n * 0.55), 1, Math.ceil(n * 0.45));
    if (noise(q, 9 + hw) < 0.12) rect(g, "#ff6a4a", cx + d, edge + 6, 1, 2);
  }
  diamond(g, cx, cy, hw, grass);
  for (let i = 0; i < hw; i++) {
    const a = noise(i, hw) * 2 - 1, b = noise(i, 7) * 2 - 1;
    if (Math.abs(a) + Math.abs(b) < 0.9) rect(g, i % 9 ? "#6fc3a4" : "#ff8fb0", Math.round(cx + a * hw), Math.round(cy + b * hw / 2), 1, 2);
  }
}

// Символы пейзажа нарисованы точками, а не шрифтом: так картинка одинакова на любом компьютере.
const GLYPHS = {
  "/": ["....#", "....#", "...#.", "...#.", "..#..", "..#..", ".#...", ".#..."],
  "\\": [".#...", ".#...", "..#..", "..#..", "...#.", "...#.", "....#", "....#"],
  "^": [".....", "..#..", ".#.#.", ".....", ".....", ".....", ".....", "....."],
  "_": [".....", ".....", ".....", ".....", ".....", ".....", ".....", "#####"],
  "-": [".....", ".....", ".....", ".###.", ".....", ".....", ".....", "....."],
  "~": [".....", ".....", ".#...", "#.#.#", "...#.", ".....", ".....", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", ".....", "....."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", ".....", "....."],
  "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", ".....", "....."],
  "'": ["..#..", "..#..", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#..", "....."],
  v: [".....", ".....", "#...#", ".#.#.", "..#..", ".....", ".....", "....."],
};
export function glyph(g, ch, x, y, color) {
  g.fillStyle = color;
  GLYPHS[ch].forEach((row, j) => { for (let i = 0; i < 5; i++) if (row[i] === "#") g.fillRect(x + i + 0.5, y + 2 + j, 1, 1); });
}
