import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import {
  CATEGORY_SLUGS,
  PROJECT_TYPE_VALUES,
  PROJECT_STATUS_VALUES,
} from './site.config';

const projects = defineCollection({
  loader: glob({
    pattern: '**/[^_]*.{md,mdx}',
    base: './src/content/projects',
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string().min(2).max(80),
      slug: z
        .string()
        .regex(
          /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
          'Slug must be lowercase kebab-case (letters, numbers, hyphens).'
        ),
      summary: z
        .string()
        .min(20, 'Summary should be at least 20 characters.')
        .max(160, 'Summary must be 160 characters or fewer.'),
      category: z.enum(CATEGORY_SLUGS),
      type: z.enum(PROJECT_TYPE_VALUES),
      status: z.enum(PROJECT_STATUS_VALUES),
      tags: z.array(z.string().min(1).max(32)).min(1).max(10),
      startedDate: z.coerce.date(),
      updatedDate: z.coerce.date(),
      featured: z.boolean().default(false),
      isSample: z.boolean().default(false),
      cover: z.object({
        src: image(),
        alt: z.string().min(10, 'Descriptive alt text (min 10 chars) is required.'),
      }),
      gallery: z
        .array(
          z.object({
            src: image(),
            alt: z.string().min(10, 'Descriptive alt text (min 10 chars) is required.'),
            caption: z.string().max(160).optional(),
          })
        )
        .default([]),
      links: z
        .object({
          appUrl: z.string().url().optional(),
          demoUrl: z.string().url().optional(),
          repoUrl: z.string().url().optional(),
          writeupUrl: z.string().url().optional(),
          videoUrl: z.string().url().optional(),
        })
        .default({}),
      techStack: z.array(z.string().min(1)).min(1),
      capabilities: z
        .array(z.string().min(3).max(90))
        .min(3, 'Include at least 3 capability bullets.')
        .max(5, 'Include at most 5 capability bullets.'),
      agentInfo: z.object({
        model: z.string().min(2),
        runsOn: z.string().min(2),
        tools: z.array(z.string()).default([]),
        humanInTheLoop: z.string().min(5),
        costToUse: z.enum(['free', 'bring-your-own-key', 'login-required', 'paid']),
      }),
      disclaimerLevel: z
        .enum(['none', 'general', 'health', 'finance', 'spiritual'])
        .default('none'),
      visibility: z.enum(['public', 'draft']).default('public'),
    }),
});

const labNotes = defineCollection({
  loader: glob({
    pattern: '**/[^_]*.{md,mdx}',
    base: './src/content/lab-notes',
  }),
  schema: z.object({
    title: z.string().min(3).max(110),
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug must be lowercase kebab-case.'),
    date: z.coerce.date(),
    summary: z.string().min(15).max(220),
    projectSlug: z.string().optional(),
    category: z.enum(CATEGORY_SLUGS).optional(),
    kind: z
      .enum(['launch', 'milestone', 'iteration', 'architecture', 'note'])
      .default('iteration'),
    tags: z.array(z.string()).default([]),
    isSample: z.boolean().default(false),
    visibility: z.enum(['public', 'draft']).default('public'),
  }),
});

export const collections = { projects, labNotes };
