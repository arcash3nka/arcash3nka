// Кнопки внизу. Ширина делится поровну.
import { canvas } from "../lib/canvas.mjs";
import { link, picture, pill, row } from "../lib/html.mjs";
import { ICONS } from "../lib/icons.mjs";
import { PALETTE, sprite } from "../lib/pixels.mjs";
import { THEMES } from "../lib/themes.mjs";

const PER_ROW = 3, perRow = (n) => Math.min(PER_ROW, n);

export default {
  async images({ content: { links } }) {
    const w = Math.floor(846 / perRow(links.length));
    return links.map(({ title, icon }, i) => ({
      id: `link-${i + 1}`, w, h: 72,
      draw(g, { theme }) {
        const t = THEMES[theme], [c, s] = canvas(16, 16);
        sprite(s, ICONS[icon], 0, 0, 1, { ...PALETTE, k: t.iconInk });
        pill(g, { x: 6, y: 6, w: w - 12, h: 60, color: t.soft, label: title, ink: t.ink, icon: c });
      },
    }));
  },
  html({ content: { links } }) {
    const n = perRow(links.length), width = `${Math.floor(1000 / n) / 10}%`;
    return row(links.map((l, i) => link(l.url, picture(`link-${i + 1}`, width, l.title))));
  },
};
