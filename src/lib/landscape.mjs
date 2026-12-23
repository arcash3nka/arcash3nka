// Пейзаж из символов: небо, луна или солнце, горы, вода с отражением.
import { canvas } from "./canvas.mjs";
import { clamp, css, glyph, mix, noise, rgb, wave } from "./pixels.mjs";
import { THEMES } from "./themes.mjs";

export const CELL = { w: 6, h: 12 };
const cell = (g, x, y, color) => { g.fillStyle = color; g.fillRect(x * CELL.w, y * CELL.h, CELL.w, CELL.h); };
const mark = (g, ch, x, y, color) => glyph(g, ch, x * CELL.w, y * CELL.h, color);

const RIDGES = [ // от дальнего хребта к ближнему: линия подножия, высота, число вершин
  { base: 0.68, height: 0.52, peaks: 6 }, { base: 0.7, height: 0.42, peaks: 6 }, { base: 0.74, height: 0.25, peaks: 6 },
  { base: 0.77, height: 0.32, peaks: 5 }, { base: 0.81, height: 0.19, peaks: 6 },
];

export function skyColor(theme, k) {
  const stops = THEMES[theme].sky.map(rgb), f = clamp(k, 0, 0.999) * (stops.length - 1), i = Math.floor(f);
  return mix(stops[i], stops[i + 1], f - i);
}

function paintSky(g, t, theme, cols, rows, horizon) {
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) cell(g, x, y, css(skyColor(theme, y / horizon), 1 + (noise(x >> 2, y) - 0.5) * 0.035));
  if (t.night) for (let i = 0; i < cols * 0.42; i++) mark(g, ".'+*.'."[i % 7], Math.floor(noise(i, 21) * cols), Math.floor(noise(i, 22) * rows * 0.48), `rgba(255,255,255,${0.45 + noise(i, 23) * 0.5})`);
}

function paintLight(g, t, { x, y, r }) {
  const R = 30;
  for (let j = -R / 2; j < R / 2; j++) for (let i = -R; i < R; i++) {
    const d = Math.hypot((i + 0.5) / R, (j + 0.5) / (R / 2));
    if (d < 1) cell(g, x + i, y + j, `rgba(${t.glow},${((1 - d) ** 1.7 * t.glowAlpha).toFixed(3)})`);
  }
  for (let j = -r; j < r; j++) for (let i = -r * 2; i < r * 2; i++) {
    const nx = (i + 0.5) / (r * 2), ny = (j + 0.5) / r;
    if (nx * nx + ny * ny > 1) continue;
    const crater = t.night ? Math.sin(nx * 5.4 + 1) * Math.sin(ny * 4.5 + nx * 2) * 0.9 + (nx > 0.15 ? 0.25 : 0) - 0.15 : 0;
    cell(g, x + i, y + j, css(mix(rgb(t.light), rgb(t.lightShade), clamp(crater, 0, 1))));
  }
}

function paintClouds(g, t, cols, rows) {
  for (let i = 0; i < cols / 7; i++) {
    const y = Math.floor(noise(i, 31) * rows * 0.56), x0 = Math.floor(noise(i, 32) * cols), len = 9 + Math.floor(noise(i, 33) * 26);
    for (let k = 0; k < len; k++) {
      const e = Math.sin((k + 0.5) / len * Math.PI);
      cell(g, x0 + k, y, `rgba(${t.cloud},${(t.cloudAlpha * (0.45 + noise(i, 34) * 0.55) * Math.min(1, e * 1.5)).toFixed(2)})`);
      if (e > 0.3 && noise(x0 + k, y + 7) < 0.5) mark(g, noise(k, y) < 0.3 ? "~" : "-", x0 + k, y, `rgba(${t.glyph},.6)`);
    }
  }
}

function ridgeLine({ base, height, peaks }, index, cols, rows) {
  const tops = Array.from({ length: peaks + Math.floor(cols / 40) }, (_, i) => ({
    x: noise(i, index + 41) * cols, h: height * rows * (0.22 + 0.78 * noise(i, index + 51) ** 1.4),
    left: 0.35 + noise(i, index + 61) * 0.75, right: 0.35 + noise(i, index + 65) * 0.75, flat: noise(i, index + 69) < 0.4 ? 2 + noise(i, index + 73) * 3 : 0,
  }));
  return Array.from({ length: cols + 2 }, (_, k) => {
    const x = k - 1; let rise = noise(Math.floor(x / 5), index + 71) * 2.2, peak = x;
    for (const p of tops) {
      const dx = Math.max(0, Math.abs(x - p.x) - p.flat);
      const v = p.h - dx * (x < p.x ? p.left : p.right) * (1 + 0.35 * Math.sin(dx * 0.55 + p.x)) + Math.sin(x * 0.9 + index) * 0.5;
      if (v > rise) { rise = v; peak = p.x; }
    }
    return { top: Math.round(base * rows - rise), shade: x > peak };
  });
}

/** Один хребет. line[k] описывает колонку k-1: высоту вершины и теневую сторону. */
function paintRidge(g, t, line, { color, deep, bottom, fade, seed = 0 }) {
  const a = rgb(color), b = rgb(deep);
  for (let x = 0; x < line.length - 2; x++) {
    const { top, shade } = line[x + 1], left = line[x].top, right = line[x + 2].top;
    if (top >= bottom) continue;
    const tip = left > top && right > top ? "^" : left > top ? "/" : right > top ? "\\" : "";
    if (tip) mark(g, tip, x, top - 1, css(a, t.edge, 0.95));
    for (let y = top; y < bottom; y++) {
      const depth = clamp((y - top) / fade, 0, 1), first = y === top, run = noise(x >> 2, y * 3 + seed);
      cell(g, x, y, css(mix(a, b, depth * 0.8 + 0.1), (shade ? 0.93 : 1.03) * (1 + (noise(x >> 1, y + seed * 9) - 0.5) * 0.05)));
      const onLine = shade ? (x - y + 900) % 4 === 0 : (x + y) % 4 === 0;
      const ch = onLine ? (run < 0.72 ? (shade ? "\\" : "/") : "") : run > 0.8 ? (first ? "-" : "_") : "";
      if (ch) mark(g, ch, x, y, first ? `rgba(${t.glyph},.6)` : `rgba(${t.mark},${(t.markAlpha * (1 - depth * 0.45)).toFixed(2)})`);
    }
  }
}

function paintWater(g, t, cols, rows, horizon) {
  const [a, b, tint] = t.water.map(rgb);
  for (let y = 0; y < rows - horizon; y++) for (let x = 0; x < cols; x++) {
    let c = mix(a, b, y / (rows - horizon));
    if (y > 1 && Math.sin(x * 0.045 + y * 0.9) + Math.sin(x * 0.11 - y * 0.5) > 1.05) c = mix(c, tint, 0.55);
    cell(g, x, y + horizon, css(c, 1 + (noise(x >> 3, y) - 0.5) * 0.07));
  }
}

/** Рябь: символы вспыхивают каждый в свою долю цикла. */
export function paintRipples(g, t, cols, rows, horizon, p) {
  for (let y = horizon; y < rows; y++) for (let x = 0; x < cols; x++) {
    const h = noise(x + y * 37, 3);
    if (h > 0.09) continue;
    const on = wave(p, 1, noise(x, y) * 6.28);
    if (on > -0.2) mark(g, h < 0.045 ? "~" : h < 0.075 ? "-" : ".", x, y, `rgba(${t.glyph},.4)`);
  }
}

function paintReflection(g, t, light, rows, horizon, p) {
  const steps = 8, step = Math.floor(p * steps);
  for (let r = 0; r < rows - horizon; r++) {
    const hw = 3 + r * 0.9;
    for (let i = -Math.ceil(hw); i <= hw; i++) {
      const q = noise(i * 3 + r * 17, (step + r * 3) % steps);
      if (q < 0.36 + Math.abs(i) / hw * 0.3) continue;
      cell(g, light.x + i, horizon + r, `rgba(${t.shine},.5)`); mark(g, q > 0.7 ? "=" : "-", light.x + i, horizon + r, `rgba(${t.shineInk},.95)`);
    }
  }
}

function paintBirds(g, w, h, p) {
  for (let i = 0; i < 4; i++) glyph(g, (p * 8 + i) % 4 < 3 ? "v" : "-", w * (0.08 + noise(i, 81) * 0.6), h * (0.06 + noise(i, 82) * 0.14) + wave(p, 1, i) * 4, "#2b2560");
}

/** Неподвижная часть рисуется один раз, живая поверх неё в каждом кадре. */
export function createLandscape({ w, h, theme, light }) {
  const t = THEMES[theme], cols = Math.ceil(w / CELL.w), rows = Math.ceil(h / CELL.h), horizon = Math.round(rows * 0.8);
  const [still, g] = canvas(w, h);
  paintSky(g, t, theme, cols, rows, horizon);
  paintLight(g, t, light);
  paintClouds(g, t, cols, rows);
  RIDGES.forEach((r, i) => paintRidge(g, t, ridgeLine(r, i, cols, rows), { color: t.ridges[i], deep: t.ridgesDeep[i], bottom: horizon, fade: rows * 0.3, seed: i }));
  paintWater(g, t, cols, rows, horizon);
  return (out, p) => {
    out.imageSmoothingEnabled = false; out.drawImage(still, 0, 0);
    paintRipples(out, t, cols, rows, horizon, p);
    paintReflection(out, t, light, rows, horizon, p);
    if (!t.night) paintBirds(out, w, h, p);
  };
}
