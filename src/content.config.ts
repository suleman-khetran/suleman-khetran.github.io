import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { validateBullet } from './lib/bullet-rules';

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
const endDate = z.union([isoDate, z.literal('Present')]);

const bullet = z.object({
  text: z.string().min(20),
  needsMetric: z.boolean().default(false),
}).superRefine((value, ctx) => {
  try {
    validateBullet(value.text, { needsMetric: value.needsMetric });
  } catch (error) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: (error as Error).message });
  }
});

const title = z.object({
  name: z.string(),
  start: isoDate,
  end: endDate,
  bullets: z.array(bullet).min(1),
});

const roles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/roles' }),
  schema: z.object({
    company: z.string(),
    location: z.string(),
    url: z.string().url().optional(),
    order: z.number(),
    kind: z.enum(['employment', 'research']).default('employment'),
    titles: z.array(title).min(1),
    tech: z.array(z.string()),
  }),
});

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string().min(40),
    role: z.string(),
    period: z.string(),
    tech: z.array(z.string()).min(1),
    outcome: z.string().min(20),
    featured: z.boolean().default(false),
    order: z.number(),
  }),
});

const profile = defineCollection({
  loader: file('./content/profile.yaml'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    headline: z.string(),
    summary: z.string(),
    email: z.string().email(),
    city: z.string(),
    country: z.string(),
    workAuthorization: z.string(),
    links: z.array(z.object({ label: z.string(), url: z.string().url() })),
  }),
});

const skills = defineCollection({
  loader: file('./content/skills.yaml'),
  schema: z.object({
    id: z.string(),
    group: z.string(),
    order: z.number(),
    items: z.array(z.object({
      name: z.string(),
      status: z.enum(['current', 'prior']).default('current'),
      searchable: z.boolean().default(true),
    })),
  }),
});

const education = defineCollection({
  loader: file('./content/education.yaml'),
  schema: z.object({
    id: z.string(),
    institution: z.string(),
    degree: z.string(),
    start: isoDate,
    end: endDate,
    thesis: z.string().optional(),
    note: z.string().optional(),
    order: z.number(),
  }),
});

const publications = defineCollection({
  loader: file('./content/publications.yaml'),
  schema: z.object({
    id: z.string(),
    title: z.string(),
    venue: z.string(),
    isbn: z.string(),
    date: z.string(),
    url: z.string().url(),
    order: z.number(),
  }),
});

export const collections = { roles, projects, profile, skills, education, publications };
