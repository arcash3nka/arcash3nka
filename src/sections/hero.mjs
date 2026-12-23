// Шапка: пейзаж, .arc из пикселей с тепловым переливом, голова на фоне луны.
import { canvas, loadImage, Path2D, measure, text } from "../lib/canvas.mjs";
import { link, picture, pill, row, rounded } from "../lib/html.mjs";
import { createLandscape } from "../lib/landscape.mjs";
import { clamp, rgb, wave } from "../lib/pixels.mjs";
import { THEMES } from "../lib/themes.mjs";

const W = 846, H = 400, GRID = { w: 148, h: 50 };
const LIGHT = { x: 119, y: 13, r: 8 }; // луна или солнце, в клетках пейзажа
const HEAD = { frames: 24, w: 92, h: 108, x: 622, y: 66, scale: 2.125 };
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function wordMask() {
  const [, g] = canvas(GRID.w, GRID.h);
  g.translate(41.5, 25); g.scale(0.171, 0.171); g.lineWidth = 66;
  g.stroke(new Path2D("M100 0A100 100 0 1 1 100 -0.01M100 -133V133M212 -133V133M212 0A100 100 0 0 1 312 -100h22M558.1 -68.2A100 100 0 1 0 558.1 68.2"));
  g.beginPath(); g.arc(-198, 92, 41, 0, 7); g.fill();
  const { data } = g.getImageData(0, 0, GRID.w, GRID.h);
  return Array.from({ length: GRID.w * GRID.h }, (_, i) => data[i * 4 + 3] > 110);
}

function paintWord(g, mask, ramp, p) {
  const [c, s] = canvas(GRID.w, GRID.h), image = s.createImageData(GRID.w, GRID.h);
  mask.forEach((on, i) => {
    if (!on) return;
    const x = i % GRID.w, y = Math.floor(i / GRID.w);
    const heat = 0.1 + 0.009 * y + 0.13 * wave(p, -1, x * 0.055 + y * 0.06) + 0.08 * wave(p, 2, x * 0.13 - y * 0.1);
    const color = ramp[Math.round(clamp(heat * (ramp.length - 1) + (BAYER[(y % 4) * 4 + x % 4] / 16 - 0.5) * 0.9, 0, ramp.length - 1))];
    image.data.set([...color, 255], i * 4);
  });
  s.putImageData(image, 0, 0);
  g.imageSmoothingEnabled = false; g.drawImage(c, 32, 62, GRID.w * 4, GRID.h * 4);
}

export default {
  async images({ content, resolve }) {
    const head = await loadImage(resolve("art/head.png")), mask = wordMask(), { tagline, button } = content.hero, scenery = {};
    const buttonW = Math.max(150, measure(button, "bold", 16) + 56);
    return [{
      id: "hero", w: W, h: H, frames: 48, fps: 12,
      draw(g, { p, frame, theme }) {
        const t = THEMES[theme];
        scenery[theme] ??= createLandscape({ w: W, h: H, theme, light: LIGHT });
        rounded(g, W, H, 28, () => {
          scenery[theme](g, p);
          paintWord(g, mask, t.word.map(rgb), p);
          g.drawImage(head, (frame % HEAD.frames) * HEAD.w, 0, HEAD.w, 105, HEAD.x, HEAD.y, HEAD.w * HEAD.scale, 105 * HEAD.scale);
          text(g, tagline, 40, 357, { font: "bold", size: 27, color: "#ffffff", shadow: "rgba(10,6,40,.6)", max: W - buttonW - 110 });
          pill(g, { x: W - buttonW - 40, y: 323, w: buttonW, h: 50, color: t.button, label: button, ink: t.buttonInk });
        });
      },
    }];
  },
  html: ({ content }) => row([link(content.site, picture("hero", "100%", `.arc. ${content.hero.tagline} ${content.hero.button}`))]),
};
