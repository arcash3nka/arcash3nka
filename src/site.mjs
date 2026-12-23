// Собирает всё вместе: читает данные, спрашивает блоки, отдаёт список картинок и разметку.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { picture } from "./lib/html.mjs";
import { checkReferences, checkSchema } from "./lib/validate.mjs";

export const resolve = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const json = async (path) => JSON.parse(await readFile(resolve(path), "utf8"));

export async function loadSite({ today = new Date() } = {}) {
  const [content, schema, activity] = await Promise.all(["content.json", "content.schema.json", "data/activity.json"].map(json));
  let errors = checkSchema(content, schema);
  if (!errors.length) errors = checkReferences(content, resolve);
  if (errors.length) throw new Error(`content.json заполнен с ошибками:\n  ${errors.join("\n  ")}`);

  const context = { content, activity, today, resolve, pic: picture };
  const sections = await Promise.all(content.sections.map(async (name) => (await import(`./sections/${name}.mjs`)).default));
  const images = (await Promise.all(sections.map((s) => s.images(context)))).flat();
  const body = sections.map((s) => s.html(context)).filter(Boolean).join("\n\n");
  return { images, readme: `<!-- Собрано автоматически. Правь content.json, а не этот файл. Инструкция: DEVELOPMENT.md -->\n\n${body}\n` };
}
