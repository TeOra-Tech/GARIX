import { z } from 'zod';

/** "Talk to a person" form in the Help window. `website` is a honeypot: people never fill it in. */
export const helpContactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(200),
  message: z.string().trim().min(10, 'Tell us a little more (at least 10 characters)').max(3000, 'Keep it under 3,000 characters'),
  page: z.string().trim().max(300).optional(),
  context: z
    .object({
      query: z.string().trim().max(200).optional(),
      articleRef: z.string().trim().max(10).optional(),
    })
    .default({}),
  website: z.string().max(0).optional(),
});

export type HelpContactInput = z.input<typeof helpContactSchema>;
export type HelpContactData = z.output<typeof helpContactSchema>;

/** Admin editor for a help article. */
export const helpArticleSchema = z.object({
  ref: z.string().trim().regex(/^\d{1,2}\.\d{1,2}$/, 'Use the form 2.4'),
  sectionOrder: z.coerce.number().int().min(1).max(99),
  sectionTitle: z.string().trim().min(2).max(80),
  sortOrder: z.coerce.number().int().min(0).max(999),
  question: z.string().trim().min(3, 'Enter the question').max(200),
  answer: z.string().trim().min(3, 'Enter the answer').max(4000),
  linkHref: z
    .string()
    .trim()
    .regex(/^(\/|https:\/\/)/, 'Start with / for a Garix page, or https://')
    .max(300)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  keywords: z.string().trim().max(500).default(''),
  published: z.boolean().default(true),
});

export type HelpArticleData = z.output<typeof helpArticleSchema>;
