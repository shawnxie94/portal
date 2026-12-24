import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { blogCategories } from "./lib/categories";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/blog", retainBody: true }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    category: z.enum(blogCategories).optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    originalPath: z.string().optional(),
  }),
});

const weekly = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/weekly", retainBody: true }),
  schema: z
    .object({
      kind: z.enum(["issue", "summary"]).default("issue"),
      issue: z.number().int().positive().optional(),
      title: z.string(),
      description: z.string().optional(),
      pubDate: z.coerce.date(),
      image: z.string().optional(),
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
      originalSlug: z.string().optional(),
    })
    .refine((data) => data.kind === "summary" || data.issue !== undefined, {
      message: "kind 为 issue 时必须填写 issue。",
      path: ["issue"],
    }),
});

export const collections = { blog, weekly };
