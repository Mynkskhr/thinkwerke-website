import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const incidents = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/incidents" }),
  schema: z.object({
    title: z.string(),
    kicker: z.string(),
    date: z.string(),
    order: z.number(),
    summary: z.string(),
    gap: z.string(),
    facts: z.array(z.object({ label: z.string(), value: z.string() })),
    timeline: z.array(z.object({ when: z.string(), what: z.string() })),
    sources: z.array(z.object({ label: z.string(), url: z.string().url() })),
  }),
});

const story = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/story" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    summary: z.string(),
  }),
});

export const collections = { incidents, story };
