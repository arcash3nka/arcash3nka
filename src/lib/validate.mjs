// Проверка content.json по схеме. Понимает только то подмножество JSON Schema, которое есть в content.schema.json.
import { existsSync, readdirSync } from "node:fs";
import { ICONS, ISLETS } from "./icons.mjs";

const kind = (v) => (Array.isArray(v) ? "array" : v === null ? "null" : Number.isInteger(v) ? "integer" : typeof v);

export function checkSchema(value, schema, root = schema, at = "content") {
  if (schema.$ref) return checkSchema(value, schema.$ref.slice(2).split("/").reduce((s, k) => s[k], root), root, at);
  if (schema.type && kind(value) !== schema.type) return [`${at}: нужен тип ${schema.type}, а стоит ${kind(value)}`];
  const errors = [];
  if (schema.pattern && !new RegExp(schema.pattern).test(value)) errors.push(`${at}: «${value}» не подходит под ${schema.pattern}`);
  if (schema.items) value.forEach((v, i) => errors.push(...checkSchema(v, schema.items, root, `${at}[${i}]`)));
  if (schema.properties) {
    for (const key of schema.required ?? []) if (!(key in value)) errors.push(`${at}: не хватает поля ${key}`);
    for (const [key, v] of Object.entries(value)) {
      if (schema.properties[key]) errors.push(...checkSchema(v, schema.properties[key], root, `${at}.${key}`));
      else if (schema.additionalProperties === false) errors.push(`${at}: лишнее поле ${key}. Можно: ${Object.keys(schema.properties).join(", ")}`);
    }
  }
  return errors;
}

const names = (dir) => readdirSync(new URL(`../${dir}/`, import.meta.url)).filter((f) => f.endsWith(".mjs")).map((f) => f.slice(0, -4));

/** Всё, что схема проверить не может: есть ли такие файлы и рисунки. */
export function checkReferences(content, resolve) {
  const errors = [], pick = (list, value, at) => { if (!list.includes(value)) errors.push(`${at}: нет «${value}». Есть: ${list.join(", ")}`); };
  content.sections.forEach((s) => pick(names("sections"), s, "sections"));
  content.links.forEach((l) => pick(Object.keys(ICONS), l.icon, `links «${l.title}» icon`));
  content.stack.forEach((s) => s.icon && pick(Object.keys(ISLETS), s.icon, `stack «${s.title}» icon`));
  for (const key of ["projects", "cases"]) {
    const ids = content[key].map((p) => p.id);
    ids.forEach((id, i) => { if (ids.indexOf(id) !== i) errors.push(`${key}: id «${id}» повторяется`); });
    for (const p of content[key]) {
      if (p.scene) pick(names("scenes"), p.scene, `${key} «${p.id}» scene`);
      if (p.scene === "art" && !p.art) errors.push(`${key} «${p.id}»: для сцены art нужно поле art`);
      if (p.shot && !existsSync(resolve(p.shot))) errors.push(`${key} «${p.id}»: нет файла ${p.shot}`);
    }
  }
  return errors;
}
