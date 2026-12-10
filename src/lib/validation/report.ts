import { z } from 'zod';

/** What a person can report (reports.entity_type). */
export const REPORTABLE = ['review', 'garage'] as const;
export type Reportable = (typeof REPORTABLE)[number];

/** Why (reports.category) — wording shown in the report form. */
export const REPORT_CATEGORIES = [
  { value: 'fake_review', label: 'Fake or misleading review', for: ['review'] },
  { value: 'abusive', label: 'Abusive, hateful or harassing', for: ['review', 'garage'] },
  { value: 'scam', label: 'Scam or fraud', for: ['review', 'garage'] },
  { value: 'wrong_information', label: 'Wrong or misleading information', for: ['garage'] },
  { value: 'illegal', label: 'Illegal content or service', for: ['review', 'garage'] },
  { value: 'other', label: 'Something else', for: ['review', 'garage'] },
] as const;

const categoryValues = REPORT_CATEGORIES.map((c) => c.value) as [string, ...string[]];

export function reportCategoryLabel(value: string): string {
  return REPORT_CATEGORIES.find((c) => c.value === value)?.label ?? 'Something else';
}

export const reportSchema = z.object({
  entityType: z.enum(REPORTABLE),
  entityId: z.string().uuid(),
  category: z.enum(categoryValues, { errorMap: () => ({ message: 'Choose what the problem is' }) }),
  reason: z
    .string()
    .trim()
    .min(10, 'Tell us a little more (at least 10 characters)')
    .max(2000, 'Keep it under 2,000 characters'),
});

export type ReportData = z.output<typeof reportSchema>;

/** Admin decision on a report. */
export const reportDecisionSchema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(['actioned', 'dismissed']),
  note: z.string().trim().max(500).optional().or(z.literal('')),
});
