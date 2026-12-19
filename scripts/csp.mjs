// Post build Content Security Policy generator.
// For every HTML file in a dist folder, hashes each inline <script>, <style>
// and style attribute, and injects a per page <meta> CSP with those hashes.
// Usage: node scripts/csp.mjs <distDir> [--wasm]
import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const dist = process.argv[2];
const wasm = process.argv.includes("--wasm");
if (!dist) {
  console.error("usage: node scripts/csp.mjs <distDir> [--wasm]");
  process.exit(1);
}

const sha = (s) => `'sha256-${createHash("sha256").update(s, "utf8").digest("base64")}'`;
const decode = (s) =>
  s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#x27;/g, "'")
   .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

async function* htmlFiles(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* htmlFiles(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let pages = 0;
for await (const file of htmlFiles(dist)) {
  let html = await readFile(file, "utf8");
  html = html.replace(/<meta http-equiv="content-security-policy"[^>]*>/gi, "");

  const scripts = new Set();
  for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/gi)) {
    const attrs = m[1] ?? "";
    if (/\ssrc\s*=/.test(attrs)) continue;
    if (/type\s*=\s*["']?application\/(ld\+)?json/i.test(attrs)) continue;
    scripts.add(sha(m[2]));
  }

  const styles = new Set();
  for (const m of html.matchAll(/<style(\s[^>]*)?>([\s\S]*?)<\/style>/gi)) styles.add(sha(m[2]));
  let attrHashes = 0;
  for (const m of html.matchAll(/\sstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    styles.add(sha(decode(m[1] ?? m[2])));
    attrHashes++;
  }

  const policy = [
    "default-src 'self'",
    `script-src 'self'${wasm ? " 'wasm-unsafe-eval'" : ""} ${[...scripts].join(" ")}`.trim(),
    `style-src 'self'${attrHashes ? " 'unsafe-hashes'" : ""} ${[...styles].join(" ")}`.trim(),
    "img-src 'self' data:",
    "font-src 'self'",
    "connect-src 'self'",
    "manifest-src 'self'",
  ].join("; ");

  const meta = `<meta http-equiv="content-security-policy" content="${policy}">`;
  const injected = html.replace(/<meta charset="?utf-8"?\s*\/?>/i, (m) => `${m}${meta}`);
  if (injected === html) throw new Error(`no <meta charset> found in ${file}`);
  await writeFile(file, injected);
  pages++;
}
console.log(`csp: wrote per page policies for ${pages} pages in ${dist}`);
