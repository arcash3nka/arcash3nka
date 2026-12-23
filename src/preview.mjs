// npm run dev: показывает README в обеих темах и пересобирает его после каждой правки.
import { spawn } from "node:child_process";
import { watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, sep } from "node:path";
import { resolve } from "./site.mjs";

const PORT = Number(process.env.PORT ?? 4173);
const TYPES = { ".webp": "image/webp", ".html": "text/html; charset=utf-8" };
const clients = new Set();

const column = (readme, theme, background) => `<div style="background:${background};padding:24px"><article>${
  readme.replace(/<picture><source [^>]*srcset="([^"]+)"><img src="([^"]+)"([^>]*)><\/picture>/g, (_, dark, light, rest) => `<img src="${theme === "dark" ? dark : light}?${Date.now()}"${rest}>`)}</article></div>`;

const page = (readme) => `<!doctype html><title>README</title><style>
body{margin:0;display:flex;flex-wrap:wrap;font:16px system-ui}article{width:846px;max-width:calc(100vw - 48px)}p{margin:0 0 16px;font-size:0}img{max-width:100%;vertical-align:bottom}</style>
${column(readme, "dark", "#0d1117")}${column(readme, "light", "#ffffff")}<script>new EventSource("/events").onmessage=()=>location.reload()</script>`;

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  if (path === "/events") {
    res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" }).write("\n");
    clients.add(res); req.on("close", () => clients.delete(res));
    return;
  }
  try {
    if (path === "/") return res.writeHead(200, { "content-type": TYPES[".html"] }).end(page(await readFile(resolve("README.md"), "utf8")));
    const file = resolve(`.${path}`);
    if (!file.startsWith(resolve("assets") + sep)) throw new Error("вне assets");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch { res.writeHead(404).end(); }
});

let busy = false, again = false, timer;
function rebuild() {
  if (busy) { again = true; return; }
  busy = true;
  spawn(process.execPath, [resolve("src/build.mjs")], { stdio: "inherit" }).on("close", (code) => {
    busy = false;
    if (code === 0) for (const c of clients) c.write("data: 1\n\n");
    if (again) { again = false; rebuild(); }
  });
}
for (const target of ["content.json", "data", "src", "art", "shots"]) watch(resolve(target), { recursive: target !== "content.json" }, () => { clearTimeout(timer); timer = setTimeout(rebuild, 200); });

server.listen(PORT, "127.0.0.1", () => console.log(`Предпросмотр: http://localhost:${PORT}`));
