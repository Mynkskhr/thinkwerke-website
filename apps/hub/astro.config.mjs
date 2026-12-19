import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://thinkwerke.com",
  trailingSlash: "ignore",
  integrations: [sitemap()],
  markdown: { syntaxHighlight: false },
});
