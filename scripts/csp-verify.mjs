// Loads every built page of each site in headless Chromium and fails on any
// Content Security Policy violation or console error.
// Usage: node scripts/csp-verify.mjs
import { createServer } from "node:http";
import { readFile, readdir } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { chromium } from "playwright";

const sites = ["apps/hub/dist", "apps/docs/dist", "apps/aws/dist", "apps/oss/dist", "apps/tfledger/dist"];
const types = {
  ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml",
  ".json": "application/json", ".woff2": "font/woff2", ".woff": "font/woff", ".wasm": "application/wasm",
  ".xml": "application/xml", ".txt": "text/plain", ".png": "image/png",
};

async function* pages(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* pages(p);
    else if (e.name === "index.html") yield p;
  }
}

function serve(root) {
  return new Promise((resolve) => {
    const srv = createServer(async (req, res) => {
      let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (p.endsWith("/")) p += "index.html";
      try {
        const body = await readFile(join(root, p));
        res.writeHead(200, { "content-type": types[extname(p)] ?? "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(404); res.end();
      }
    });
    srv.listen(0, () => resolve(srv));
  });
}

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
);
let failures = 0;
for (const site of sites) {
  const srv = await serve(site);
  const base = `http://localhost:${srv.address().port}`;
  const page = await browser.newPage();
  const errors = [];
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(String(e)));
  for await (const file of pages(site)) {
    const path = "/" + relative(site, file).replace(/index\.html$/, "");
    errors.length = 0;
    await page.goto(base + path, { waitUntil: "networkidle" });
    for (const e of errors) { console.error(`${site}${path}: ${e}`); failures++; }
  }
  await page.close();
  srv.close();
}
await browser.close();
if (failures) process.exit(1);
console.log("csp-verify: no violations");
