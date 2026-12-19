import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const THEMES = ["landing-zone", "security-services", "bedrock-ai", "eks-runtime"] as const;

const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    theme: z.enum(THEMES),
    published: z.coerce.date(),
    services: z.array(z.string()),
    repo: z.string().url().optional(),
    video: z.string().url().optional(),
    wellArchitected: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
