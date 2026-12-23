// Кусочки разметки, общие для всех блоков.
import { measure, text } from "./canvas.mjs";
import { THEMES } from "./themes.mjs";

export const escape = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
export const link = (url, inner) => `<a href="${escape(url)}">${inner}</a>`;
export const row = (items) => `<p>\n${items.join("")}\n</p>`; // без пробелов между картинками, иначе ряд не влезет

/** Картинка в двух темах. GitHub сам выбирает нужную. */
export const picture = (id, width, alt) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${id}-dark.webp"><img src="assets/${id}-light.webp" width="${width}" alt="${escape(alt)}"></picture>`;

/** Заголовок блока пиксельным шрифтом. */
export const headingImage = (id, title) => ({
  id, w: 846, h: 64,
  draw(g, { theme }) { text(g, title, 0, 50, { font: "display", size: 46, color: THEMES[theme].ink }); },
});

export function pill(g, { x, y, w, h, color, label, ink, size = 16, icon }) {
  g.fillStyle = color; g.beginPath(); g.roundRect(x, y, w, h, h / 2); g.fill();
  const tw = measure(label, "bold", size), iw = icon ? 44 : 0, start = x + (w - tw - iw) / 2;
  if (icon) { g.imageSmoothingEnabled = false; g.drawImage(icon, start, y + h / 2 - 16, 32, 32); }
  text(g, label, start + iw, y + h / 2 + size * 0.36, { font: "bold", size, color: ink });
}

export function rounded(g, w, h, r, draw) { g.save(); g.beginPath(); g.roundRect(0, 0, w, h, r); g.clip(); draw(); g.restore(); }
