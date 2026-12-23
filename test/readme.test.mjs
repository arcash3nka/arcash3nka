import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import { toActivity } from "../src/activity.mjs";
import { renderFrame } from "../src/lib/canvas.mjs";
import { drawIslet, ICONS, ISLETS } from "../src/lib/icons.mjs";
import { tileImage } from "../src/lib/tile.mjs";
import { checkReferences, checkSchema } from "../src/lib/validate.mjs";
import { monthLabels } from "../src/sections/activity.mjs";
import { semesterOf } from "../src/sections/education.mjs";
import { loadSite, resolve } from "../src/site.mjs";

const read = (path) => readFileSync(resolve(path), "utf8");
const content = JSON.parse(read("content.json")), schema = JSON.parse(read("content.schema.json"));
const site = await loadSite();
const pixels = (image, frame, theme = "dark") => renderFrame(image, theme, frame).data();
const distance = (a, b) => { let d = 0; for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) d++; return d; };

test("README.md собран из текущего content.json", () => {
  assert.equal(read("README.md"), site.readme, "Запусти npm run build");
});

test("все картинки из README лежат в assets и не слишком тяжёлые", () => {
  const files = [...site.readme.matchAll(/assets\/[\w-]+\.webp/g)].map((m) => m[0]);
  assert.ok(files.length > 0);
  for (const file of files) {
    assert.ok(existsSync(resolve(file)), `нет ${file}`);
    assert.ok(statSync(resolve(file)).size < 1.5 * 1024 * 1024, `${file} тяжелее 1,5 МБ`);
  }
});

test("на странице не осталось заглушек в [скобках]", () => {
  assert.doesNotMatch(site.readme, /\[[^\]]+\]/);
});

test("анимации замыкаются без рывка", () => {
  for (const image of site.images.filter((i) => i.frames > 1)) {
    const n = image.frames, seam = distance(pixels(image, n - 1), pixels(image, 0));
    const usual = Math.max(...Array.from({ length: n - 1 }, (_, k) => distance(pixels(image, k), pixels(image, k + 1))));
    assert.ok(seam <= usual * 1.6 + 200, `${image.id}: стык ${seam}, обычный шаг ${usual}`);
  }
});

test("каждая сцена и каждый рисунок отрисовываются", async () => {
  const scenes = readdirSync(resolve("src/scenes")).filter((f) => f.endsWith(".mjs")).map((f) => f.slice(0, -4));
  for (const scene of scenes) {
    const image = await tileImage({ id: "demo", title: "Demo", line: "Line", url: "https://example.com", scene, art: ["kw", "rb"] }, "test", resolve);
    assert.ok(pixels(image, 0).some((v) => v > 0), scene);
  }
  for (const icon of Object.keys(ISLETS)) drawIslet({ title: icon, icon });
  drawIslet({ title: "Rust" });
  for (const [name, rows] of Object.entries(ICONS)) assert.ok(rows.length === 16 && rows.every((r) => r.length === 16), `иконка ${name} должна быть 16x16`);
});

test("ошибки в content.json понятны", () => {
  assert.deepEqual(checkSchema(content, schema), []);
  assert.match(checkSchema({ ...content, projetcs: [] }, schema).join(), /лишнее поле projetcs/);
  assert.match(checkSchema({ ...content, site: "arc" }, schema).join(), /content\.site/);
  const broken = { ...content, projects: [{ ...content.projects[0], scene: "nope" }, content.projects[0]] };
  assert.match(checkReferences(broken, resolve).join(), /повторяется[\s\S]*нет «nope»/);
});

test("семестр считается по дате", () => {
  const at = (d) => semesterOf(2025, new Date(d));
  assert.deepEqual(["2025-09-01", "2026-01-20", "2026-02-10", "2026-08-31", "2026-12-24", "2027-01-15", "2029-06-30"].map(at), [1, 1, 2, 2, 3, 3, 8]);
});

test("активность: ответ GitHub превращается в доску", () => {
  const day = (weekday, contributionLevel) => ({ weekday, contributionLevel });
  const calendar = { totalContributions: 6, weeks: [
    { firstDay: "2025-12-24", contributionDays: [day(3, "NONE"), day(4, "FIRST_QUARTILE"), day(5, "FOURTH_QUARTILE"), day(6, "NONE")] },
    { firstDay: "2025-12-28", contributionDays: [0, 1, 2, 3, 4, 5, 6].map((d) => day(d, "NONE")) },
  ] };
  assert.deepEqual(toActivity(calendar), { total: 6, from: "2025-12-24", weeks: ["...0140", "0000000"] });
});

test("подписи месяцев идут по порядку и не налезают друг на друга", () => {
  const labels = monthLabels("2025-12-21", 53);
  assert.ok(labels.length >= 11);
  labels.slice(1).forEach((l, i) => assert.ok(l.week - labels[i].week >= 3));
});
