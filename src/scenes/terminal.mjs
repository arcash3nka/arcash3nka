// Монитор с двухпанельным файловым менеджером и бонсай.
import { disc, island, noise, rect, wave } from "../lib/pixels.mjs";

export default {
  frames: 32, fps: 8,
  draw(g, { p }) {
    const R = (c, x, y, w, h) => rect(g, c, x, y, w, h);
    island(g, 172, 138, 150, 30);
    R("rgba(20,17,60,.25)", 70, 148, 150, 7); R("#5a4fc4", 128, 128, 30, 20); R("#c9c2ff", 104, 143, 78, 8); R("#8f86e0", 104, 149, 78, 4);
    R("#7a70d6", 212, 22, 8, 106); R("#c9c2ff", 66, 18, 148, 112); R("#ffffff", 66, 18, 148, 3); R("#8f86e0", 66, 124, 148, 6); R("#ff5a2c", 200, 126, 5, 2); R("#14113c", 74, 26, 132, 92);
    for (const [c, x] of [["#35d0f0", 78], ["#4b50c4", 142]]) { R(c, x, 30, 60, 1); R(c, x, 104, 60, 1); R(c, x, 30, 1, 75); R(c, x + 60, 30, 1, 75); }
    const step = Math.floor(p * 16) % 16, active = step < 8 ? step : 15 - step;
    for (let i = 0; i < 8; i++) {
      const y = 36 + i * 8, on = i === active;
      if (on) R("#2b2fd8", 80, y - 2, 57, 7);
      R(i < 3 ? "#ffd24a" : on ? "#ffffff" : "#7de8b0", 83, y, 4, 3); R(on ? "#ffffff" : "#c9c2ff", 90, y, 14 + (i * 11) % 24, 2); R("#8f86e0", 146, y, 12 + ((i + active) * 13) % 38, 2);
    }
    R("#ffb43c", 78, 109, 26, 3); R("#7de8b0", 108, 109, 40, 3);
    const sway = Math.round(wave(p));
    R("#b5561f", 232, 142, 46, 12); R("#8a3d12", 236, 154, 38, 4); R("#e07a34", 230, 139, 50, 4); R("#5b3410", 252, 108, 7, 32); R("#5b3410", 244, 100, 10, 6); R("#5b3410", 238, 92, 7, 10); R("#5b3410", 258, 96, 12, 6); R("#5b3410", 254, 74, 5, 28);
    for (const [x, y, r] of [[236, 88, 13], [272, 92, 14], [255, 68, 17], [246, 78, 11], [266, 78, 11]]) { disc(g, x + sway, y + 2, r, "#1f7a63"); disc(g, x + sway, y, r, "#3fae7c"); disc(g, x + sway - 3, y - 4, Math.round(r * 0.5), "#7ddba0"); }
    for (let i = 0; i < 9; i++) R("#ff8fb0", 228 + Math.floor(noise(i, 3) * 54) + sway, 56 + Math.floor(noise(i, 4) * 42), 3, 3);
  },
};
