import { describe, expect, it } from 'vitest';
import { buildIndex, normalise, searchHelp, stem, tokens, withinOneEdit, type HelpArticle } from '@/lib/help/search';

const a = (ref: string, question: string, answer: string, keywords: string): HelpArticle => ({
  id: ref, ref, section_order: Number(ref.split('.')[0]), section_title: 's', sort_order: Number(ref.split('.')[1]),
  question, answer, link_href: null, keywords,
});

const ARTICLES = [
  a('1.4', 'Is Garix free?', 'Yes, for car owners. You pay the garage directly.', 'cost, price, fee, charge, how much'),
  a('3.2', 'How do I pay for the repair?', 'You pay the garage directly, by card or cash.', 'pay, payment, card, cash, invoice'),
  a('4.8', 'How does the NCT work?', 'Cars are first tested at 4 years old, then every 2 years until 10.', 'NCT, test, 10 year old car'),
  a('4.9', 'How do I add my motor tax or insurance?', 'Add a reminder and choose Motor tax or Insurance.', 'road tax, motor tax, insurance'),
  a('9.6', 'How do I delete my account?', 'Go to Account and choose Delete account.', 'delete account, close account, remove my data'),
  a('10.1', 'How do I contact a person?', 'Tap Talk to a person, or email support@garix.ie.', 'contact, human, support, speak to someone'),
];
const index = buildIndex(ARTICLES);
const top = (q: string) => searchHelp(index, q, 3).map((r) => r.article.ref);

describe('help search text handling', () => {
  it('normalises case, accents and punctuation', () => {
    expect(normalise("Ciarán's CAR — NCT?")).toBe('ciarans car nct');
  });
  it('stems plurals and endings', () => {
    expect(stem('tyres')).toBe('tyre');
    expect(stem('reminders')).toBe('reminder');
    expect(stem('policies')).toBe('policy');
  });
  it('maps synonyms, including phrases, and drops filler words', () => {
    expect(tokens('How do I pay the mechanic?')).toEqual(['pay', 'garage']);
    expect(tokens('road tax')).toEqual(['tax']);
    expect(tokens('sign in')).toEqual(['login']);
  });
  it('allows one typo', () => {
    expect(withinOneEdit('insurence', 'insurance')).toBe(true);
    expect(withinOneEdit('acount', 'account')).toBe(true);
    expect(withinOneEdit('reminder', 'remainders')).toBe(false);
  });
});

describe('help search ranking', () => {
  it('finds answers from people’s own words', () => {
    expect(top('delete my account')[0]).toBe('9.6');
    expect(top('how do I pay the mechanic')[0]).toBe('3.2');
    expect(top('my car is 10 years old, when is the nct')[0]).toBe('4.8');
    expect(top('speak to a human')[0]).toBe('10.1');
    expect(top('is it free')[0]).toBe('1.4');
  });
  it('copes with typos', () => {
    expect(top('insurence')).toContain('4.9');
    expect(top('delet acount')[0]).toBe('9.6');
  });
  it('returns nothing for unrelated text', () => {
    expect(top('xyz blah')).toEqual([]);
    expect(top('the and of')).toEqual([]);
  });
});
