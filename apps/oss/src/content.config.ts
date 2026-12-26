import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

export const THEMES = ["detection", "supply-chain", "ai-security", "own"] as const;

const ref = z.object({
  repo: z.string(),
  number: z.number(),
  kind: z.enum(["pull", "issue"]),
  label: z.string().optional(),
  role: z.enum(["author", "reviewer"]).default("author"),
  fallback: z.enum(["merged", "open", "closed"]),
});

const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: z.object({
    title: z.string(),
    project: z.string(),
    theme: z.enum(THEMES),
    order: z.number(),
    summary: z.string(),
    refs: z.array(ref).default([]),
    links: z.array(z.object({ label: z.string(), url: z.string().url() })).default([]),
    status: z.enum(["maintained", "building"]).optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work };
