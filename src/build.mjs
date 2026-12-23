// npm run build                      собрать всё
// npm run build -- --only hero       только картинки, чей id содержит hero
// npm run build -- --only hero --frame 12   сохранить один кадр в preview/ для отладки
import { mkdir, readdir, readFile, unlink, writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { renderFrame, renderWebp } from "./lib/canvas.mjs";
import { THEMES } from "./lib/themes.mjs";
import { loadSite, resolve } from "./site.mjs";

const { values: args } = parseArgs({ options: { only: { type: "string" }, frame: { type: "string" }, theme: { type: "string" } } });

/** Пишет файл, только если он изменился: git не видит лишних правок. */
async function save(path, data) {
  const old = await readFile(resolve(path)).catch(() => null);
  if (old?.equals(Buffer.from(data))) return false;
  await writeFile(resolve(path), data);
  return true;
}

const { images, readme } = await loadSite();
const picked = images.filter((i) => !args.only || i.id.includes(args.only));
const themes = Object.keys(THEMES).filter((t) => !args.theme || t === args.theme);
if (!picked.length) throw new Error(`Нет картинки «${args.only}». Есть: ${images.map((i) => i.id).join(", ")}`);

if (args.frame !== undefined) {
  await mkdir(resolve("preview"), { recursive: true });
  for (const image of picked) for (const theme of themes) {
    const path = `preview/${image.id}-${theme}.png`;
    await writeFile(resolve(path), renderFrame(image, theme, Number(args.frame) % (image.frames ?? 1)).toBuffer("image/png"));
    console.log(path);
  }
} else {
  await mkdir(resolve("assets"), { recursive: true });
  for (const image of picked) for (const theme of themes) {
    const started = performance.now(), path = `assets/${image.id}-${theme}.webp`, data = await renderWebp(image, theme), changed = await save(path, data);
    console.log(`${changed ? "+" : "="} ${path.padEnd(44)} ${String(Math.round(data.length / 1024)).padStart(5)} КБ  ${Math.round(performance.now() - started)} мс`);
  }
  if (!args.only && !args.theme) {
    const expected = new Set(images.flatMap((i) => Object.keys(THEMES).map((t) => `${i.id}-${t}.webp`)));
    for (const file of await readdir(resolve("assets"))) if (file.endsWith(".webp") && !expected.has(file)) { await unlink(resolve(`assets/${file}`)); console.log(`- assets/${file}`); }
  }
  console.log(`${await save("README.md", readme) ? "+" : "="} README.md`);
}
