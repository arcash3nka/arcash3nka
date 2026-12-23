// Плитка проекта: остров со сценой и подпись. Одна на пет-проекты и кейсы.
import { canvas, text } from "./canvas.mjs";
import { headingImage, link, picture, row } from "./html.mjs";
import { THEMES } from "./themes.mjs";

const W = 344, SCENE_H = 240, PER_ROW = 3;

export async function tileImage(project, prefix, resolve) {
  const { default: scene } = await import(`../scenes/${project.scene ?? (project.art ? "art" : "town")}.mjs`);
  const assets = await scene.load?.(project, resolve) ?? {};
  return {
    id: `${prefix}-${project.id}`, w: W, h: 312, frames: scene.frames, fps: scene.fps,
    draw(g, { p, frame, theme }) {
      const t = THEMES[theme], args = { p, frame, theme, project, assets };
      if (scene.crisp) scene.draw(g, args);
      else { const [c, s] = canvas(W, SCENE_H); scene.draw(s, args); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0); }
      text(g, project.title, W / 2, 272, { font: "display", size: 38, color: t.ink, align: "center", max: W - 12 });
      text(g, project.line, W / 2, 299, { size: 19, color: t.muted, align: "center", max: W - 12 });
    },
  };
}

export function tileRows(projects, prefix) {
  const rows = [];
  for (let i = 0; i < projects.length; i += PER_ROW) {
    rows.push(row(projects.slice(i, i + PER_ROW).map((p) => link(p.url, picture(`${prefix}-${p.id}`, "33.3%", `${p.title}. ${p.line}`)))));
  }
  return rows.join("\n\n");
}

/** Блок с заголовком и плитками. Пустой список прячет его целиком. */
export const tileSection = (key, title) => ({
  async images({ content, resolve }) {
    if (!content[key].length) return [];
    return [headingImage(`${key}-title`, title), ...await Promise.all(content[key].map((p) => tileImage(p, key, resolve)))];
  },
  html({ content }) {
    if (!content[key].length) return "";
    return `${row([picture(`${key}-title`, "100%", title)])}\n\n${tileRows(content[key], key)}`;
  },
});
