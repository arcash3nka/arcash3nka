// Доска активности: клетка это день, столбец это неделя. Активные дни горят над водой и отражаются в ней.
import { canvas, text } from "../lib/canvas.mjs";
import { link, picture, row, rounded } from "../lib/html.mjs";
import { CELL, paintRipples, skyColor } from "../lib/landscape.mjs";
import { css, glyph, mix, noise, rect, rgb, wave } from "../lib/pixels.mjs";
import { THEMES } from "../lib/themes.mjs";

const W = 846, H = 324, COLS = W / CELL.w, ROWS = H / CELL.h, SEA = 21; // SEA: строка, где начинается вода
const BOARD = { x: 32, y: 136, size: 11, width: W - 64 };
const SHADOW = "rgba(10,6,40,.6)";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Подпись месяца стоит над первой его неделей. Слишком тесные подписи пропускаются. */
export function monthLabels(from, count) {
  const labels = [];
  for (let i = 0, last = -1; i < count; i++) {
    const month = new Date(Date.parse(from) + i * 7 * 864e5).getUTCMonth();
    if (month === last) continue;
    last = month;
    if (labels.length && i - labels.at(-1).week < 3) labels.pop();
    if (i < count - 1) labels.push({ week: i, name: MONTHS[month] });
  }
  return labels;
}

function paintStill(theme) {
  const t = THEMES[theme], [c, g] = canvas(W, H), [a, b] = t.water.map(rgb);
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    rect(g, css(y < SEA ? skyColor(theme, y / SEA) : mix(a, b, (y - SEA) / (ROWS - SEA))), x * CELL.w, y * CELL.h, CELL.w, CELL.h);
    if (t.night && y < 10 && x > 74 && noise(x, y + 50) < 0.03) glyph(g, ".'+*"[x % 4], x * CELL.w, y * CELL.h, `rgba(255,255,255,${0.4 + noise(y, x) * 0.45})`);
  }
  return c;
}

/** Клетка со срезанными уголками, как у пиксельной кнопки. */
function tile(g, color, x, y, w, h = w) { rect(g, color, x + 1, y, w - 2, h); rect(g, color, x, y + 1, 1, h - 2); rect(g, color, x + w - 1, y + 1, 1, h - 2); }

function paintBoard(g, t, activity, p) {
  const { weeks, from } = activity, step = BOARD.width / weeks.length, sea = SEA * CELL.h;
  for (const { week, name } of monthLabels(from, weeks.length)) text(g, name, BOARD.x + week * step, BOARD.y - 10, { size: 13, color: "#ffffff", shadow: SHADOW });
  weeks.forEach((days, i) => [...days].forEach((level, day) => {
    if (level === ".") return;
    const x = Math.round(BOARD.x + i * step), y = Math.round(BOARD.y + day * step), n = Number(level);
    tile(g, t.levels[n], x, y, BOARD.size);
    if (!n) return;
    const glow = Math.max(0, wave(p, 1, -i * 0.12 - day * 0.3)); // свет пробегает по доске слева направо
    tile(g, `rgba(255,255,255,${(glow * 0.45).toFixed(2)})`, x, y, BOARD.size);
    const depth = sea + 4 + (6 - day) * 7, drift = Math.round(wave(p, 1, i + day) * 2);
    g.globalAlpha = 0.5 - (6 - day) * 0.045; rect(g, t.levels[n], x + drift, depth, BOARD.size, 3); g.globalAlpha = 1;
  }));
  const right = W - BOARD.x, box = 11, gap = 4, start = right - 34 - 5 * (box + gap);
  text(g, "Less", start - 8, 87, { size: 13, color: "#ffffff", align: "right", shadow: SHADOW });
  t.levels.forEach((c, i) => tile(g, c, start + i * (box + gap), 77, box));
  text(g, "More", right, 87, { size: 13, color: "#ffffff", align: "right", shadow: SHADOW });
}

export default {
  async images({ content, activity }) {
    const still = {};
    return [{
      id: "activity", w: W, h: H, frames: 32, fps: 8,
      draw(g, { p, theme }) {
        const t = THEMES[theme];
        still[theme] ??= paintStill(theme);
        rounded(g, W, H, 28, () => {
          g.imageSmoothingEnabled = false; g.drawImage(still[theme], 0, 0);
          paintRipples(g, t, COLS, ROWS, SEA, p);
          paintBoard(g, t, activity, p);
          text(g, `${activity.total} contributions in a year`, BOARD.x, 60, { font: "display", size: 46, color: "#ffffff", shadow: SHADOW, max: 560 });
          text(g, content.activity.caption, BOARD.x, 88, { size: 17, color: "#ffffff", shadow: SHADOW, max: 560 });
        });
      },
    }];
  },
  html: ({ content, activity }) => row([link(`https://github.com/${content.github}`, picture("activity", "100%", `${activity.total} contributions in a year. ${content.activity.caption}`))]),
};
