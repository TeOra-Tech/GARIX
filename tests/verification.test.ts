import { describe, expect, it } from 'vitest';
import { missingDocuments, reviewChecks, verificationSchema } from '@/lib/validation/verification';

const base = { businessType: 'company', croNumber: '', businessName: '', vatRegistered: false, vatNumber: '' };
const messages = (v: unknown) => {
  const r = verificationSchema.safeParse(v);
  return r.success ? [] : r.error.issues.map((i) => i.path.join('.'));
};

describe('garage verification', () => {
  it('needs a business type', () => {
    expect(messages({ ...base, businessType: null })).toContain('businessType');
  });

  it('accepts a company with a CRO number or a registered business name', () => {
    expect(messages({ ...base, croNumber: '828001' })).toEqual([]);
    expect(messages({ ...base, businessName: 'Naas Road Motors' })).toEqual([]);
    expect(messages(base)).toEqual(['croNumber']);
    expect(messages({ ...base, croNumber: 'CRO 12' })).toEqual(['croNumber']);
  });

  it('needs a business name from a sole trader and drops a stray CRO number', () => {
    expect(messages({ ...base, businessType: 'sole_trader' })).toEqual(['businessName']);
    const v = verificationSchema.parse({ ...base, businessType: 'sole_trader', businessName: 'Pat Motors', croNumber: '828001' });
    expect(v.croNumber).toBeNull();
  });

  it('checks the VAT number only when registered, and tidies it', () => {
    expect(verificationSchema.parse({ ...base, croNumber: '828001', vatNumber: 'nonsense' }).vatNumber).toBeNull();
    expect(messages({ ...base, croNumber: '828001', vatRegistered: true })).toEqual(['vatNumber']);
    for (const n of ['1234567fa', 'IE 1234567 FA', 'ie1234567T', 'IE1X23456T']) {
      expect(messages({ ...base, croNumber: '828001', vatRegistered: true, vatNumber: n })).toEqual([]);
    }
    expect(verificationSchema.parse({ ...base, croNumber: '828001', vatRegistered: true, vatNumber: '1234567 fa' }).vatNumber).toBe('IE1234567FA');
  });

  it('asks each business type for its own documents', () => {
    expect(missingDocuments('company', [])).toEqual(['proof_of_address', 'premises_photo']);
    expect(missingDocuments('sole_trader', ['proof_of_address', 'premises_photo'])).toEqual(['business_name', 'photo_id']);
  });

  it('gives the reviewer checks that fit the garage', () => {
    const ids = (t: string, vat: string | null) => reviewChecks({ business_type: t, vat_number: vat }).map((c) => c.id);
    expect(ids('company', null)).toEqual(['cro', 'proof_of_address', 'premises_photo']);
    expect(ids('sole_trader', 'IE1234567T')).toEqual(['business_name', 'photo_id', 'vat', 'proof_of_address', 'premises_photo']);
  });
});
