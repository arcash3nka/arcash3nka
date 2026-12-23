// Учёба: каждый семестр это фаза луны. Номер семестра считается по дате.
import { canvas, text } from "../lib/canvas.mjs";
import { link, picture, row } from "../lib/html.mjs";
import { rect } from "../lib/pixels.mjs";
import { THEMES } from "../lib/themes.mjs";

const W = 846, H = 96, SIZE = 13, STEP = 16;

/** Осенний семестр идёт с сентября по январь, весенний с февраля по август. */
export function semesterOf(startYear, date) {
  const y = date.getUTCFullYear(), m = date.getUTCMonth() + 1;
  if (m >= 9) return (y - startYear) * 2 + 1;
  return m === 1 ? (y - startYear) * 2 - 1 : (y - startYear) * 2;
}

const label = ({ place, startYear, semesters }, today) => {
  const now = semesterOf(startYear, today);
  return now > semesters ? `${place}, graduated` : `${place}, semester ${Math.max(1, now)} of ${semesters}`;
};

function phases(total, now, colors) {
  const [c, g] = canvas(total * STEP - 3, SIZE);
  for (let k = 1; k <= total; k++) for (let y = -6; y <= 6; y++) {
    const half = Math.round(Math.sqrt(6.4 ** 2 - y * y));
    for (let x = -half; x <= half; x++) {
      const lit = x >= half - (half * 2 + 1) * k / total;
      rect(g, lit ? (k === now ? colors.now : k < now ? colors.past : colors.next) : colors.shade, (k - 1) * STEP + 6 + x, 6 + y, 1, 1);
    }
  }
  return c;
}

export default {
  async images({ content: { education: e }, today }) {
    return [{
      id: "education", w: W, h: H,
      draw(g, { theme }) {
        const t = THEMES[theme], moons = phases(e.semesters, semesterOf(e.startYear, today), t.moon), w = moons.width * 3;
        text(g, label(e, today), 0, 46, { font: "display", size: 34, color: t.ink, max: W - w - 32 });
        text(g, e.program, 0, 74, { size: 17, color: t.muted, max: W - w - 32 });
        g.imageSmoothingEnabled = false; g.drawImage(moons, W - w, 34, w, SIZE * 3);
      },
    }];
  },
  html: ({ content: { education: e }, today }) => row([link(e.url, picture("education", "100%", `${label(e, today)}. ${e.program}`))]),
};
