import { z } from 'zod';

export const BUSINESS_TYPES = ['company', 'sole_trader'] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

export const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  company: 'Company',
  sole_trader: 'Sole trader',
};

export type DocumentKind = 'business_name' | 'photo_id' | 'proof_of_address' | 'premises_photo';

export const DOCUMENT_COPY: Record<DocumentKind, { label: string; hint: string }> = {
  business_name: {
    label: 'Proof of business name',
    hint: 'Your business name registration certificate. If you trade under your own name, a letter from Revenue or your bank that shows it.',
  },
  photo_id: {
    label: 'Photo ID of the owner',
    hint: 'Passport, driving licence or passport card. We delete our copy once we’ve made a decision.',
  },
  proof_of_address: {
    label: 'Proof of address',
    hint: 'A utility bill, bank statement or official letter from the last 6 months. You can cover account numbers and amounts.',
  },
  premises_photo: {
    label: 'Photo of the premises',
    hint: 'The front of the garage with its sign if it has one. Mobile mechanics: a photo of your work van.',
  },
};

/** Documents each business type has to send (submit_garage_verification enforces the same list). */
export const REQUIRED_DOCUMENTS: Record<BusinessType, DocumentKind[]> = {
  company: ['proof_of_address', 'premises_photo'],
  sole_trader: ['business_name', 'photo_id', 'proof_of_address', 'premises_photo'],
};

const blankToNull = z.literal('').transform(() => null);

const vatNumber = z
  .string()
  .trim()
  .toUpperCase()
  .transform((v) => v.replace(/\s/g, ''))
  .transform((v) => (v && !v.startsWith('IE') ? `IE${v}` : v))
  .pipe(z.string().regex(/^IE\d[0-9A-Z+*]\d{5}[A-W][A-I]?$/, 'Enter a valid Irish VAT number, e.g. IE1234567FA'));

export const verificationSchema = z
  .object({
    businessType: z.enum(BUSINESS_TYPES, { errorMap: () => ({ message: 'Choose company or sole trader' }) }),
    croNumber: blankToNull.or(z.string().trim().regex(/^\d{3,7}$/, 'Enter the number only, e.g. 123456')),
    businessName: blankToNull.or(z.string().trim().min(2, 'Enter the business name').max(160)),
    vatRegistered: z.boolean(),
    vatNumber: z.string(),
  })
  .transform((v, ctx) => {
    const issue = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message });
    if (v.businessType === 'sole_trader' && !v.businessName) issue('businessName', 'Enter your business name');
    if (v.businessType === 'company' && !v.croNumber && !v.businessName) {
      issue('croNumber', 'Enter your CRO company number or your registered business name');
    }
    let vat: string | null = null;
    if (v.vatRegistered) {
      const parsed = vatNumber.safeParse(v.vatNumber);
      if (parsed.success) vat = parsed.data;
      else issue('vatNumber', parsed.error.issues[0].message);
    }
    return {
      businessType: v.businessType,
      croNumber: v.businessType === 'company' ? v.croNumber : null,
      businessName: v.businessName,
      vatNumber: vat,
    };
  });

export type VerificationData = z.output<typeof verificationSchema>;

export function missingDocuments(type: BusinessType, uploaded: readonly string[]): DocumentKind[] {
  return REQUIRED_DOCUMENTS[type].filter((k) => !uploaded.includes(k));
}

/** What the reviewer ticks before approving. Stored with the decision. */
export function reviewChecks(v: { business_type: string; vat_number: string | null }): { id: string; label: string }[] {
  const sole = v.business_type === 'sole_trader';
  return [
    sole
      ? { id: 'business_name', label: 'The business name proof matches the name given' }
      : { id: 'cro', label: 'The company number or business name is on the CRO register and matches' },
    ...(sole ? [{ id: 'photo_id', label: 'The photo ID matches the account holder' }] : []),
    ...(v.vat_number ? [{ id: 'vat', label: 'The VAT number is valid on VIES' }] : []),
    { id: 'proof_of_address', label: 'The proof of address matches the garage’s address' },
    { id: 'premises_photo', label: 'The photo shows the premises or work van' },
  ];
}
