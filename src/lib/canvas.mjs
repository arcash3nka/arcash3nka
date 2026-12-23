// Холст, шрифты и сборка анимации. Единственное место, где используются внешние библиотеки.
import { createCanvas, GlobalFonts, loadImage, Path2D } from "@napi-rs/canvas";
import sharp from "sharp";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

export { loadImage, Path2D };

const require = createRequire(import.meta.url);
const font = (pkg, file, name) => {
  const path = join(dirname(require.resolve(`@fontsource/${pkg}/package.json`)), "files", file);
  if (!GlobalFonts.registerFromPath(path, name)) throw new Error(`Не удалось загрузить шрифт ${path}`);
};
for (const set of ["latin", "cyrillic"]) {
  font("handjet", `handjet-${set}-500-normal.woff2`, `Display-${set}`);
  for (const weight of [400, 600]) font("onest", `onest-${set}-${weight}-normal.woff2`, `Text${weight}-${set}`);
}
const FAMILY = { display: "Display-latin, Display-cyrillic", text: "Text400-latin, Text400-cyrillic", bold: "Text600-latin, Text600-cyrillic" };

export const canvas = (w, h) => { const c = createCanvas(w, h); return [c, c.getContext("2d")]; };

/** Текст. Если не влезает в max, шрифт уменьшается. Возвращает ширину. */
export function text(g, value, x, y, { font: name = "text", size = 16, color = "#fff", align = "left", max = Infinity, shadow } = {}) {
  const set = (s) => { g.font = `${s}px ${FAMILY[name]}`; };
  set(size);
  const natural = g.measureText(value).width;
  if (natural > max) set(size * max / natural);
  g.textAlign = align; g.textBaseline = "alphabetic";
  if (shadow) { g.fillStyle = shadow; g.fillText(value, x + 2, y + 2); }
  g.fillStyle = color; g.fillText(value, x, y);
  return Math.min(natural, max);
}
export function measure(value, name, size) { const [, g] = canvas(1, 1); g.font = `${size}px ${FAMILY[name]}`; return g.measureText(value).width; }

export const SCALE = 2; // картинки вдвое крупнее, чем на странице: чётко на ретине

/** Рисует один кадр и возвращает холст. */
export function renderFrame(image, theme, index) {
  const [c, g] = canvas(image.w * SCALE, image.h * SCALE);
  g.scale(SCALE, SCALE);
  image.draw(g, { p: index / (image.frames ?? 1), frame: index, theme });
  return c;
}

/** Все кадры в один зацикленный WebP без потерь. */
export async function renderWebp(image, theme) {
  const frames = image.frames ?? 1, width = image.w * SCALE, height = image.h * SCALE;
  const pages = [];
  for (let i = 0; i < frames; i++) pages.push(renderFrame(image, theme, i).data());
  // Холст хранит цвет умноженным на прозрачность, а WebP ждёт обычный.
  const raw = Buffer.concat(pages);
  for (let i = 0; i < raw.length; i += 4) {
    const a = raw[i + 3];
    if (a === 0) raw[i] = raw[i + 1] = raw[i + 2] = 0;
    else if (a < 255) for (let k = 0; k < 3; k++) raw[i + k] = Math.min(255, Math.round(raw[i + k] * 255 / a));
  }
  const input = { width, height: height * frames, channels: 4, ...(frames > 1 ? { pageHeight: height } : {}) };
  return sharp(raw, { raw: input, limitInputPixels: false })
    .webp({ lossless: true, effort: 4, ...(frames > 1 ? { loop: 0, delay: Array(frames).fill(Math.round(1000 / image.fps)), minSize: true } : {}) })
    .toBuffer();
}
