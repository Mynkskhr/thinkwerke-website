import { getCollection } from "astro:content";
import type { APIContext } from "astro";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET(context: APIContext) {
  const site = context.site!.href.replace(/\/$/, "");
  const all = (await getCollection("articles", (a) => !a.data.draft)).sort(
    (a, b) => b.data.published.getTime() - a.data.published.getTime(),
  );
  const items = all
    .map((a) => {
      const link = `${site}/articles/${a.id}/`;
      return `    <item>
      <title>${esc(a.data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${a.data.published.toUTCString()}</pubDate>
      <description>${esc(a.data.summary)}</description>
    </item>`;
    })
    .join("\n");
  const updated = all[0]?.data.published ?? new Date();
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>AWS security architecture, Thinkwerke</title>
    <link>${site}/</link>
    <description>Landing zones, security services, Bedrock and EKS, each with a diagram and a Well Architected mapping.</description>
    <language>en</language>
    <lastBuildDate>${updated.toUTCString()}</lastBuildDate>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
