// Renders "/" and "/thank-you" with the built Node server and writes plain HTML into dist/,
// together with all static assets, ready for GitHub Pages.
import { spawn } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync, existsSync } from "node:fs";

const PORT = 4789;
const srv = spawn("node", [".output/server/index.mjs"], { env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: "inherit" });
const BASE = (process.env.PAGES_BASE || "/").replace(/\/$/, "");
const base = `http://127.0.0.1:${PORT}` + BASE;
for (let i = 0; i < 60; i++) { try { await fetch(base + "/"); break; } catch { await new Promise(r => setTimeout(r, 250)); } }
rmSync("dist", { recursive: true, force: true });
cpSync(".output/public", "dist", { recursive: true });
for (const [route, file] of [["/", "index.html"], ["/thank-you", "thank-you/index.html"]]) {
  const res = await fetch(base + route);
  if (res.status !== 200) { srv.kill(); throw new Error(`${route} -> ${res.status}`); }
  const html = await res.text();
  mkdirSync("dist/" + file.split("/").slice(0, -1).join("/"), { recursive: true });
  writeFileSync("dist/" + file, html);
  console.log("wrote", file, html.length, "bytes");
}
// 404 fallback for unknown paths (keeps the site working for any stray URL)
const nf = await fetch(base + "/__definitely_missing__"); writeFileSync("dist/404.html", await nf.text());
writeFileSync("dist/.nojekyll", "");          // let GitHub Pages serve the /__l5e/ folder
// CNAME (promo.finspurt.com) is added only at cutover, with approval.
srv.kill();
