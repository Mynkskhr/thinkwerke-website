import { defineConfig } from "astro/config";
import sitemap from "@astrojs/sitemap";

export default defineConfig({
  site: "https://oss.thinkwerke.com",
  trailingSlash: "ignore",
  integrations: [sitemap()],
  markdown: { shikiConfig: { theme: "github-dark-default" } },
});
