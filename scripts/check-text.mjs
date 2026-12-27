// Fails the build if published HTML contains en or em dashes, or TODO markers.
// Usage: node scripts/check-text.mjs
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const dists = ["apps/hub/dist", "apps/docs/dist", "apps/aws/dist", "apps/oss/dist", "apps/tfledger/dist"];
const rules = [
  { name: "en or em dash", re: /[\u2013\u2014]/ },
  { name: "TODO marker", re: /\bTODO\b/ },
];

async function* html(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* html(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let failures = 0;
for (const d of dists) {
  for await (const f of html(d)) {
    const text = (await readFile(f, "utf8"))
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<[^>]+>/g, " ");
    for (const r of rules) {
      const m = text.match(r.re);
      if (m) {
        const i = m.index ?? 0;
        console.error(`${f}: ${r.name}: "${text.slice(Math.max(0, i - 40), i + 40).replace(/\s+/g, " ")}"`);
        failures++;
      }
    }
  }
}
if (failures) process.exit(1);
console.log("check-text: ok");
