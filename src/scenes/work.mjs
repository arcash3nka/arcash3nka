// Стройка из коммитов: каждая башня это число из commits. Без чисел высоты условные.
import { HEAT, clamp, island, noise, prism, rect, wave } from "../lib/pixels.mjs";

const COLS = 10, ROWS = 6;

export default {
  frames: 48, fps: 12,
  draw(g, { p, project }) {
    const R = (c, x, y, w, h) => rect(g, c, x, y, w, h), top = Math.max(1, ...(project.commits ?? []));
    island(g, 172, 138, 150, 30);
    for (let s = 0; s < COLS + ROWS - 1; s++) for (let a = 0; a < COLS; a++) {
      const b = s - a;
      if (b < 0 || b >= ROWS) continue;
      const i = b * COLS + a, v = project.commits ? (project.commits[i] ?? 0) / top : noise(i, 7) ** 1.6;
      prism(g, 158 + (a - b) * 13, 148 + (s - 7) * 6.5, 9, Math.max(2, Math.round(v * 52 + wave(p, 1, s * 0.5))), v < 0.08 ? 0 : clamp(1 + Math.floor(v * 6.9), 0, HEAT.length - 1));
    }
    R("#c9621a", 262, 18, 8, 124); for (let y = 22; y < 140; y += 8) R("#ffb43c", 263, y, 6, 3);
    R("#c9621a", 96, 18, 196, 6); for (let x = 100; x < 288; x += 9) R("#ffb43c", x, 19, 4, 4);
    R("#5a4fc4", 256, 24, 20, 13); R("#35d0f0", 259, 27, 8, 7); R("#7a70d6", 278, 24, 13, 13); R("#ff4f3c", 264, 11, 4, 7);
    const x = Math.round(175 + wave(p) * 55), rope = Math.round(20 + wave(p, 2) * 8);
    R("#7a70d6", x, 24, 1, rope); prism(g, x, 37 + rope, 10, 10, ["#ff9ad0", "#ff4f8d", "#c92f74"]);
  },
};
