// Рисунки островков стека (96x92) и иконки ссылок (16x16).
// Новая технология: добавь функцию в ISLETS и её имя в поле icon в content.json.
import { canvas, text } from "./canvas.mjs";
import { disc, island, prism, rect, sprite } from "./pixels.mjs";

const board = (g) => {
  rect(g, "#14113c", 32, 40, 3, 12); rect(g, "#14113c", 61, 40, 3, 12);
  rect(g, "#1d1470", 26, 14, 46, 28); rect(g, "#2b2fd8", 24, 12, 46, 28); rect(g, "#6f8cf5", 24, 12, 46, 2);
};

export const ISLETS = {
  cpp(g) { board(g); sprite(g, [".www..........", "w..w..w....w..", "w.....w....w..", "w....www..www.", "w.....w....w..", "w..w..w....w..", ".www.........."], 28, 16, 3); },
  terminal(g) {
    rect(g, "#1d1470", 42, 42, 12, 8); rect(g, "#1d1470", 36, 49, 24, 3); rect(g, "#c9c2ff", 24, 8, 48, 36); rect(g, "#8f86e0", 24, 41, 48, 3); rect(g, "#14113c", 28, 12, 40, 27);
    rect(g, "#35d0f0", 30, 14, 17, 1); rect(g, "#35d0f0", 49, 14, 17, 1); rect(g, "#35d0f0", 30, 36, 36, 1); rect(g, "#35d0f0", 47, 14, 1, 23);
    for (let i = 0; i < 5; i++) { rect(g, i === 1 ? "#ff5a2c" : "#7de8b0", 31, 18 + i * 3, 8 + (i * 5) % 7, 1); rect(g, "#ffd24a", 50, 18 + i * 3, 6 + (i * 7) % 9, 1); }
  },
  binary(g) {
    prism(g, 34, 45, 13, 13, ["#ffb43c", "#ff5a2c", "#d93a2a"]); prism(g, 62, 45, 13, 13, ["#35d0f0", "#2a86f5", "#2b2fd8"]); prism(g, 48, 34, 13, 13, ["#ff9ad0", "#ff4f8d", "#c92f74"]);
    const one = [".w", "ww", ".w", ".w", ".w"];
    sprite(g, one, 40, 28, 1.5); sprite(g, ["www", "w.w", "w.w", "w.w", "www"], 25, 40, 1.5); sprite(g, one, 54, 40, 1.5);
  },
  python(g) { sprite(g, ["........ggggg..", ".......ggwkggg.", ".......gggggggr", ".......gyygggr.", ".......ggg.....", ".......gggg....", "..gggg..gggg...", ".ggyygg..ggyg..", ".gg..gggggyyg..", ".gyg..ggyygg...", "..gg...gggg...."], 25, 16, 3); },
  git(g) {
    const stem = "#7a70d6"; rect(g, stem, 46, 12, 4, 40);
    for (let i = 0; i < 12; i++) { rect(g, stem, 48 + i, 36 - i, 4, 4); rect(g, stem, 44 - i, 44 - i, 4, 4); }
    rect(g, stem, 58, 16, 4, 11);
    for (const [x, y, c] of [[48, 10, "#ff5a2c"], [60, 14, "#ffb43c"], [34, 32, "#35d0f0"], [48, 40, "#ff5a2c"], [48, 26, "#ff7db4"]]) { disc(g, x, y, 5, stem); disc(g, x, y, 3, c); }
  },
  linux(g) { sprite(g, ["....kkkkkk....", "...kkkkkkkk...", "...kwwkkwwk...", "...kwkkkkwk...", "...kkkooookk..", "...kkwoowwkk..", "..kkwwwwwwkk..", "..kwwwwwwwwk..", ".kkwwwwwwwwkk.", ".kkwwwwwwwwkk.", "..kwwwwwwwwk..", "..kkwwwwwwkk..", "..oooo..oooo.."], 27, 11, 3); },
};

export function drawIslet({ title, icon }) {
  const [c, g] = canvas(96, 92);
  island(g, 48, 46, 44, 26);
  if (icon) ISLETS[icon](g);
  else { board(g); text(g, title.slice(0, 5), 47, 33, { font: "display", size: 22, align: "center", max: 40 }); }
  return c;
}

export const ICONS = {
  telegram: ["................", ".............bb.", "...........bbcb.", ".........bbccb..", ".......bbcccb...", ".....bbccccwb...", "...bbccccwwcb...", ".bbccccwwccb....", ".bcccwwwcccb....", "..bbwwbccccb....", "....wbbcccb.....", "....wb.bccb.....", "....b...bcb.....", ".........b......", "................", "................"],
  github: ["................", "..oo............", ".oyyo.......oo..", ".oyyo......oyyo.", "..oo.......oyyo.", "..kk........oo..", "..kk........kk..", "..kk.......kkk..", "..kkkkkkkkkkk...", "..kkkkkkkkkk....", "..kk............", "..kk............", "..oo............", ".oyyo...........", ".oyyo...........", "..oo............"],
  mail: ["................", "................", ".pppppppppppppp.", ".prwwwwwwwwwwrp.", ".pwrwwwwwwwwrwp.", ".pwwrwwwwwwrwwp.", ".pwwwrwwwwrwwwp.", ".pwwwwrwwrwwwwp.", ".pwwwwwrrwwwwwp.", ".pwwwwwwwwwwwwp.", ".pwwwwwwwwwwwwp.", ".pwwwwwwwwwwwwp.", ".pppppppppppppp.", "................", "................", "................"],
  site: ["................", ".bbbbbbbbbbbbbb.", ".brbybgbbbbbbbb.", ".bbbbbbbbbbbbbb.", ".bwwwwwwwwwwwwb.", ".bwccccccccccwb.", ".bwccccccccccwb.", ".bwwwwwwwwwwwwb.", ".bwppwwoowwggwb.", ".bwppwwoowwggwb.", ".bwwwwwwwwwwwwb.", ".bbbbbbbbbbbbbb.", "................", "................", "................", "................"],
};
