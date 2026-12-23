// Архипелаг технологий, по шесть островов в ряд.
import { text } from "../lib/canvas.mjs";
import { headingImage, picture, row } from "../lib/html.mjs";
import { drawIslet } from "../lib/icons.mjs";
import { THEMES } from "../lib/themes.mjs";

const PER_ROW = 6, W = 846, STEP = W / PER_ROW, ROW_H = 172;

export default {
  async images({ content: { stack } }) {
    const islets = stack.map(drawIslet);
    return [headingImage("stack-title", "Stack"), {
      id: "stack", w: W, h: Math.ceil(stack.length / PER_ROW) * ROW_H,
      draw(g, { theme }) {
        g.imageSmoothingEnabled = false;
        stack.forEach(({ title }, i) => {
          const x = (i % PER_ROW) * STEP, y = Math.floor(i / PER_ROW) * ROW_H;
          g.drawImage(islets[i], x - 1.5, y, 144, 138);
          text(g, title, x + STEP / 2, y + 158, { font: "display", size: 27, color: THEMES[theme].ink, align: "center", max: STEP - 8 });
        });
      },
    }];
  },
  html: ({ content }) => `${row([picture("stack-title", "100%", "Stack")])}\n\n${row([picture("stack", "100%", content.stack.map((s) => s.title).join(", "))])}`,
};
