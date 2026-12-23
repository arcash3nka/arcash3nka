// Экран с работающим сайтом. С полем shot внутри едет настоящий скриншот, без него нарисованная заглушка.
import { loadImage } from "../lib/canvas.mjs";
import { disc, ease, island, rect, sprite, wave } from "../lib/pixels.mjs";

const CURSOR = ["k.....", "kk....", "kwk...", "kwwk..", "kwwwk.", "kwwwwk", "kwwkk.", "kkwk..", "k..kk."];

export default {
  frames: 64, fps: 8,
  crisp: true, // рисовать сразу в полном размере, чтобы скриншот не стал мозаикой
  async load({ shot }, resolve) { return { shot: shot && await loadImage(resolve(shot)) }; },
  draw(g, { p, assets }) {
    const R = (c, x, y, w, h) => rect(g, c, x, y, w, h);
    island(g, 172, 138, 150, 30);
    R("rgba(20,17,60,.25)", 74, 150, 196, 7); R("#7a70d6", 104, 122, 5, 32); R("#7a70d6", 235, 122, 5, 32); R("#7a70d6", 268, 14, 7, 114); R("#c9c2ff", 70, 10, 198, 118); R("#ffffff", 70, 10, 198, 3);
    R("#ff4f3c", 77, 17, 5, 5); R("#ffb43c", 85, 17, 5, 5); R("#3fae7c", 93, 17, 5, 5); R("#ffffff", 104, 16, 156, 7); R("#8f86e0", 108, 19, 52, 1);
    if (assets.shot) {
      const { shot } = assets, view = shot.width * 96 / 188, scroll = ease((p - 0.25) / 0.18) - ease((p - 0.78) / 0.18);
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
      g.drawImage(shot, 0, Math.max(0, shot.height - view) * scroll, shot.width, Math.min(view, shot.height), 75, 27, 188, 96);
      g.imageSmoothingEnabled = false;
    } else {
      R("#1d1470", 75, 27, 188, 96); R("#2b2fd8", 75, 27, 188, 46); R("#ffffff", 84, 37, 66, 6); R("#ffffff", 84, 47, 44, 6); R("#ffb43c", 84, 59, 30, 8); disc(g, 226, 50, 17, "#ff5a2c"); disc(g, 221, 46, 9, "#ffb43c");
      ["#35d0f0", "#f58fd0", "#7de8b0"].forEach((c, i) => { R(c, 84 + i * 60, 80, 50, 22); R("#c9c2ff", 84 + i * 60, 106, 36, 3); R("#8f86e0", 84 + i * 60, 112, 24, 3); });
    }
    sprite(g, CURSOR, Math.round(153 + wave(p) * 55), Math.round(66 + wave(p, 1, 1.6) * 20), 2);
  },
};
