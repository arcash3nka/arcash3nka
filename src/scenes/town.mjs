// Городок по умолчанию: собирается из id, поэтому у каждого проекта он свой.
import { island, noise, prism, rect } from "../lib/pixels.mjs";

export default {
  frames: 24, fps: 4,
  draw(g, { p, project }) {
    const seed = [...project.id].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7), blink = Math.floor(p * 6);
    island(g, 172, 138, 150, 30);
    for (let s = 0; s < 9; s++) for (let a = 0; a < 5; a++) {
      const b = s - a, r = noise(a * 7 + b, seed);
      if (b < 0 || b > 4 || r < 0.28) continue;
      const x = 172 + (a - b) * 28, y = 138 + (s - 4) * 14, h = Math.round(12 + r * 44);
      prism(g, x, y, 17, h, Math.floor(r * 40) % 8);
      for (let q = 6; q < h - 4; q += 8) { const c = (blink + q + a) % 6 ? "#ffe28a" : "#14113c"; rect(g, c, x - 11, y + 5 - q, 3, 3); rect(g, c, x + 7, y + 7 - q, 3, 3); }
    }
  },
};
