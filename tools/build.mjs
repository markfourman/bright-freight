// Packs everything in src/ into one file, index.html, plus a new version name for the offline copy.
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from "node:fs";
import { createHash } from "node:crypto";
const read = f => readFileSync(new URL("../" + f, import.meta.url)), b64 = f => read(f).toString("base64");
const ranges = { cyrillic: "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116", latin: "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+20AC,U+2122,U+2212,U+FEFF,U+FFFD" };
let css = ""; for (const w of [500, 700, 900]) for (const s in ranges) css += `@font-face{font-family:"Sofia Sans Semi Condensed";font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/sofia-sans-semi-condensed/files/sofia-sans-semi-condensed-${s}-${w}-normal.woff2`)}) format("woff2");unicode-range:${ranges[s]}}`;
for (const s in ranges) css += `@font-face{font-family:"Yeseva One";font-weight:400;font-display:swap;src:url(data:font/woff2;base64,${b64(`node_modules/@fontsource/yeseva-one/files/yeseva-one-${s}-400-normal.woff2`)}) format("woff2");unicode-range:${ranges[s]}}`;
css += read("src/style.css");
const made = (await build({ entryPoints: [new URL("../src/main.js", import.meta.url).pathname], bundle: true, minify: true, format: "iife", target: "es2021", write: false, outdir: new URL("..", import.meta.url).pathname, assetNames: "pics/[name]-[hash]", legalComments: "none", charset: "utf8", loader: { ".webp": "file" } })).outputFiles;
// Pictures go to pics/. Their names change when they change, so an old copy is never shown.
const pics = made.filter(f => f.path.endsWith(".webp")), dir = new URL("../pics/", import.meta.url); mkdirSync(dir, { recursive: true });
for (const f of readdirSync(dir)) if (!pics.some(p => p.path.endsWith("/" + f))) rmSync(new URL(f, dir)); for (const p of pics) writeFileSync(p.path, p.contents);
const js = made.find(f => f.path.endsWith(".js")).text.replace(/<\/script/g, "<\\/script");
const html = read("src/index.template.html").toString().replace("/*CSS*/", () => css).replace("/*COVER*/", () => "data:image/webp;base64," + b64("src/art/title.webp")).replace("/*TALL*/", () => "data:image/webp;base64," + b64("src/art/start.webp")).replace("/*LOGO*/", () => "data:image/webp;base64," + b64("src/art/logo.webp")).replace("/*JS*/", () => js);
writeFileSync(new URL("../index.html", import.meta.url), html);
const vox = (h => { for (const f of readdirSync(new URL("../voice/", import.meta.url)).sort()) h.update(f).update(read("voice/" + f)); return h.digest("hex").slice(0, 8); })(createHash("sha256"));
const id = createHash("sha256").update(html).update(read("privacy.html")).digest("hex").slice(0, 10);
writeFileSync(new URL("../sw.js", import.meta.url), read("src/sw.js").toString().replace("VERSION", id).replace("VOICES", vox).replace("/*PICS*/", pics.map(p => `"pics/${p.path.split("/").pop()}"`).join(", ")));
console.log("index.html", (html.length / 1024).toFixed(0) + " KB", id);
