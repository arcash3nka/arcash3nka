// Твой пиксель-арт на острове. Поле art: строки, где буква это цвет из PALETTE.
import { island, rect, sprite, wave } from "../lib/pixels.mjs";

export default {
  frames: 24, fps: 8,
  draw(g, { p, project }) {
    const art = project.art, w = Math.max(...art.map((r) => r.length)), k = Math.max(1, Math.floor(Math.min(190 / w, 128 / art.length)));
    island(g, 172, 138, 150, 30);
    rect(g, "rgba(20,17,60,.22)", Math.round(172 - w * k * 0.42), 146, Math.round(w * k * 0.84), 6);
    sprite(g, art, Math.round(172 - w * k / 2), 148 - art.length * k + Math.round(wave(p) * 1.5), k);
  },
};
