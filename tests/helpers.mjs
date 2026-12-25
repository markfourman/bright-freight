// Shared by the browser tests: a small web server and a player that uses the real buttons.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { createRequire } from "node:module";
export const { chromium } = createRequire("/opt/node-tools/")("playwright");
const root = new URL("../", import.meta.url).pathname, types = { html: "text/html", js: "text/javascript", json: "application/json", png: "image/png", webp: "image/webp", jpg: "image/jpeg", webmanifest: "application/manifest+json" };
// The tests never see the real leaderboard settings, so they cannot write to it.
export const serve = (more = {}, extra = { "/online.json": '{"databaseURL":"","apiKey":""}', ...more }) => new Promise(ok => { const s = createServer(async (q, r) => { const p = q.url.split("?")[0].replace(/^\/bright-freight/, "") || "/"; if (extra[p]) { r.setHeader("content-type", "application/json"); return r.end(extra[p]); } try { const f = p === "/" ? "/index.html" : p, b = await readFile(root + f.slice(1)); r.setHeader("content-type", types[f.split(".").pop()] || "text/plain"); r.end(b); } catch { r.statusCode = 404; r.end(); } }).listen(0, "127.0.0.1", () => ok({ url: `http://127.0.0.1:${s.address().port}/bright-freight/`, close: () => s.close() })); });
export { at, saved } from "./stand.mjs";
