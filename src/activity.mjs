// npm run activity: берёт доску активности за год с GitHub и кладёт в data/activity.json.
// Нужна переменная GITHUB_TOKEN. В GitHub Actions она есть сама, дома хватит токена без прав.
import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { resolve } from "./site.mjs";

const QUERY = `query($login: String!) { user(login: $login) { contributionsCollection { contributionCalendar {
  totalContributions weeks { firstDay contributionDays { weekday contributionLevel } } } } } }`;

const LEVELS = ["NONE", "FIRST_QUARTILE", "SECOND_QUARTILE", "THIRD_QUARTILE", "FOURTH_QUARTILE"];

/** Неделя это строка из 7 цифр, с воскресенья по субботу: 0 пусто, 4 самый активный день, точка значит дня в году нет. */
export function toActivity(calendar) {
  const weeks = calendar.weeks.map(({ contributionDays }) => {
    const days = Array(7).fill(".");
    for (const d of contributionDays) days[d.weekday] = String(Math.max(0, LEVELS.indexOf(d.contributionLevel)));
    return days.join("");
  });
  return { total: calendar.totalContributions, from: calendar.weeks[0].firstDay, weeks };
}

async function main() {
  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Нет GITHUB_TOKEN");
  const { github: login } = JSON.parse(await readFile(resolve("content.json"), "utf8"));
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST", signal: AbortSignal.timeout(20000),
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": login },
    body: JSON.stringify({ query: QUERY, variables: { login } }),
  });
  const { data, errors } = response.ok ? await response.json() : { errors: [{ message: `HTTP ${response.status}` }] };
  if (errors || !data?.user) throw new Error(`GitHub не отдал активность: ${errors?.[0].message ?? `нет пользователя ${login}`}`);
  const next = toActivity(data.user.contributionsCollection.contributionCalendar);
  await writeFile(resolve("data/activity.json"), `${JSON.stringify(next, null, 2)}\n`);
  console.log(`Активность обновлена: ${next.total} за год`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main();
