import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://docs.thinkwerke.com",
  integrations: [
    starlight({
      title: "Thinkwerke Docs",
      description: "Hands on labs, architecture decisions, threat models and runbooks for the Thinkwerke projects.",
      logo: { src: "./src/assets/logo.svg", alt: "Thinkwerke" },
      favicon: "/favicon.svg",
      expressiveCode: { defaultProps: { wrap: true } },
      head: [
        { tag: "meta", attrs: { property: "og:image", content: "https://docs.thinkwerke.com/og.png" } },
        { tag: "meta", attrs: { property: "og:image:width", content: "1200" } },
        { tag: "meta", attrs: { property: "og:image:height", content: "630" } },
        { tag: "meta", attrs: { name: "twitter:image", content: "https://docs.thinkwerke.com/og.png" } },
        { tag: "meta", attrs: { name: "twitter:card", content: "summary_large_image" } },
      ],
      customCss: [
        "@thinkwerke/brand/fonts.css",
        "@thinkwerke/brand/tokens.css",
        "./src/styles/starlight-theme.css",
      ],
      components: {
        SocialIcons: "./src/components/SocialIcons.astro",
      },
      social: [
        { icon: "github", label: "GitHub", href: "https://github.com/mayanksekhar" },
        { icon: "gitlab", label: "GitLab", href: "https://gitlab.com/mayanksekhar" },
        { icon: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/mayank-sekhar/" },
      ],
      editLink: {
        baseUrl: "https://github.com/Mynkskhr/thinkwerke-website/edit/main/apps/docs/",
      },
      lastUpdated: true,
      sidebar: [
        { label: "Start here", items: [{ autogenerate: { directory: "start-here" } }] },
        {
          label: "Labs",
          items: [
            { label: "Agentic zero trust", items: [{ autogenerate: { directory: "labs/agentic-zero-trust" } }] },
          ],
        },
        { label: "Projects", items: [{ label: "tfledger", items: [{ autogenerate: { directory: "projects/tfledger" } }] }] },
        { label: "Identity Risk Engine", items: [{ autogenerate: { directory: "identity-risk-engine" } }] },
        { label: "Architecture decisions", items: [{ autogenerate: { directory: "decisions" } }] },
        { label: "Threat models", items: [{ autogenerate: { directory: "threat-models" } }] },
        { label: "Runbooks", items: [{ autogenerate: { directory: "runbooks" } }] },
      ],
    }),
  ],
});
