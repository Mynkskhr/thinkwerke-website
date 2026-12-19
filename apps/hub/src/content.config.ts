import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const work = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/work" }),
  schema: z.object({
    title: z.string(),
    order: z.number(),
    status: z.enum(["building", "shipping", "planned"]),
    summary: z.string(),
    proves: z.string(),
    tags: z.array(z.string()),
    invariant: z.string(),
    repo: z.string().url().optional(),
    docs: z.string().url().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { work };
