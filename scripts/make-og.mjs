// Renders the social share card (1200 x 630) for each site into apps/<site>/public/og.png.
// Run by hand after changing the copy below: node scripts/make-og.mjs
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const font = (pkg, file) => readFileSync(require.resolve(`${pkg}/files/${file}`)).toString("base64");
const serif = font("@fontsource-variable/source-serif-4", "source-serif-4-latin-wght-normal.woff2");
const sans = font("@fontsource-variable/source-sans-3", "source-sans-3-latin-wght-normal.woff2");
const mono = font("@fontsource/ibm-plex-mono", "ibm-plex-mono-latin-500-normal.woff2");

const cards = {
  hub: { url: "thinkwerke.com", kicker: "Mayank Sekhar", head: "Security engineering for AI agents, supply chains and cloud platforms." },
  docs: { url: "docs.thinkwerke.com", kicker: "Documentation", head: "Hands on labs, decisions, threat models and runbooks." },
  aws: { url: "aws.thinkwerke.com", kicker: "AWS security architecture", head: "Landing zones, security services, Bedrock and EKS, with the evidence." },
  oss: { url: "oss.thinkwerke.com", kicker: "Open source", head: "Security contributions, explained: the gap, the fix, where it stands." },
  tfledger: { url: "tfledger.thinkwerke.com", kicker: "tfledger", head: "Every Terraform run is a trust decision. Nobody writes it down." },
};
const html = (c) => `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:S;src:url(data:font/woff2;base64,${serif}) format("woff2");font-weight:200 900}
@font-face{font-family:B;src:url(data:font/woff2;base64,${sans}) format("woff2");font-weight:200 900}
@font-face{font-family:M;src:url(data:font/woff2;base64,${mono}) format("woff2");font-weight:500}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;background:#FAF9F6;font-family:B;position:relative;overflow:hidden}
.bar{position:absolute;left:0;top:0;bottom:0;width:18px;background:#0B2545}
.rule{position:absolute;left:96px;top:196px;width:96px;height:6px;background:#DC7C00}
.brand{position:absolute;left:96px;top:64px;display:flex;align-items:center;gap:16px;font-family:S;font-size:34px;font-weight:600;color:#0B2545}
.kick{position:absolute;left:96px;top:150px;font-family:M;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:#9A5500}
h1{position:absolute;left:96px;top:236px;width:980px;font-family:S;font-size:68px;line-height:1.12;font-weight:600;color:#0B2545}
.url{position:absolute;left:96px;bottom:56px;font-family:M;font-size:26px;color:#4A5568}
</style><body><div class="bar"></div>
<div class="brand"><svg width="48" height="48" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#0B2545"/><rect x="7" y="8" width="18" height="4" rx="1" fill="#DC7C00"/><rect x="14" y="12" width="4" height="13" rx="1" fill="#fff"/></svg>Thinkwerke</div>
<div class="kick">${c.kicker}</div><div class="rule"></div>
<h1>${c.head}</h1><div class="url">${c.url}</div></body>`;

const b = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const pg = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [site, c] of Object.entries(cards)) {
  await pg.setContent(html(c));
  await pg.evaluate(() => document.fonts.ready);
  writeFileSync(`apps/${site}/public/og.png`, await pg.screenshot({ type: "png" }));
  console.log("wrote apps/" + site + "/public/og.png");
}
await b.close();
