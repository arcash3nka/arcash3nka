// Город из байтов: высота каждой башни это один байт текста. Раз за цикл по нему проходит звуковая волна.
import { ease, island, prism, wave } from "../lib/pixels.mjs";

const BYTES = new TextEncoder().encode("it takes time to accelerate"), LOW = Math.min(...BYTES), HIGH = Math.max(...BYTES);

export default {
  frames: 48, fps: 12,
  draw(g, { p }) {
    island(g, 172, 128, 160, 30, "#8bd5b7");
    const loud = ease((p - 0.35) / 0.12) - ease((p - 0.72) / 0.2);
    for (let row = 0; row < 15; row++) for (let a = 0; a < 8; a++) {
      const b = row - a;
      if (b < 0 || b > 7) continue;
      const byte = BYTES[(b * 8 + a) % BYTES.length], tone = Math.floor((byte * 37 % 256) / 32);
      const h = 5 + (byte - LOW) / (HIGH - LOW) * 40 + wave(p, 1, row * 0.55) * 1.6 + wave(p, 9, -row * 0.9) * 11 * loud;
      prism(g, 172 + (a - b) * 18, 128 + (row - 7) * 9, 13, Math.max(3, Math.round(h)), tone);
    }
  },
};
