import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const url = z.url({ protocol: /^https$/ });
const resource = z.union([url, z.enum(['not supplied', 'private', 'unavailable'])]);
const work = defineCollection({
  loader: glob({ base: './src/content/work', pattern: '**/*.md' }),
  schema: ({ image }) => z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    category: z.enum(['Scientific ML', 'Computer vision', 'Applied AI', 'Data science']),
    dates: z.string().optional(),
    role: z.string(),
    team: z.string().optional(),
    status: z.string(),
    featured: z.number().int().positive().optional(),
    study: z.boolean().default(false),
    draft: z.boolean().default(false),
    hidden: z.boolean().default(false),
    tools: z.array(z.string()).min(1),
    repository: resource.default('not supplied'),
    demo: resource.default('not supplied'),
    report: resource.default('not supplied'),
    sources: z.array(z.object({ label: z.string(), url })).default([]),
    checked: z.iso.date(),
    metrics: z.array(z.object({ label: z.string(), value: z.string(), context: z.string() })).default([]),
    figures: z.array(z.object({ src: image(), alt: z.string(), caption: z.string() })).default([])
  })
});

export const collections = { work };
