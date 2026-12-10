// Help centre search: runs in the browser over the published FAQ (no AI, no external service).
// Matches people's own words through normalisation, light stemming, a synonym list and
// one-letter typo tolerance, and weights the curated "also asked as" keywords highest.

export type HelpArticle = {
  id: string;
  ref: string;
  section_order: number;
  section_title: string;
  sort_order: number;
  question: string;
  answer: string;
  link_href: string | null;
  keywords: string;
};

const STOPWORDS = new Set(
  ('a an and are as at be can could do does for from get got have how i if in is it its me my of on or our ' +
    'please should so that the their there this to was we what when where which who why will with would you your ' +
    'im ive dont cant garix hi hello').split(' '),
);

/** Words that mean the same thing for our purposes, mapped to one canonical form. */
const SYNONYM_GROUPS: string[][] = [
  ['tyre', 'tire', 'wheel'],
  ['nct', 'test', 'roadworthiness'],
  ['tax', 'motor tax', 'road tax'],
  ['insurance', 'insure', 'policy'],
  ['car', 'vehicle', 'van', 'motor', 'auto'],
  ['garage', 'mechanic', 'workshop', 'repairer', 'shop'],
  ['quote', 'estimate', 'offer', 'bid'],
  ['price', 'cost', 'fee', 'charge', 'much', 'expensive', 'cheap', 'pricing'],
  ['delete', 'remove', 'close', 'deactivate', 'erase'],
  ['account', 'profile'],
  ['login', 'log in', 'signin', 'sign in', 'logon', 'password', 'code', 'otp'],
  ['register', 'signup', 'sign up', 'join', 'create'],
  ['pay', 'payment', 'paid', 'card', 'cash'],
  ['refund', 'money back', 'reimburse'],
  ['review', 'rating', 'feedback', 'star'],
  ['cancel', 'stop', 'end', 'unsubscribe'],
  ['contact', 'human', 'person', 'support', 'agent', 'speak', 'call', 'phone'],
  ['report', 'complain', 'complaint', 'abuse', 'scam', 'fraud'],
  ['business', 'fleet', 'company', 'commercial'],
  ['message', 'chat', 'contact garage'],
  ['photo', 'picture', 'image', 'video'],
  ['reminder', 'alert', 'notification', 'notify'],
  ['credit', 'wallet', 'balance', 'topup', 'top up'],
  ['pro', 'premium', 'subscription', 'plan', 'upgrade'],
  ['transfer', 'sold', 'sell', 'new owner'],
  ['data', 'gdpr', 'privacy', 'personal information'],
  ['email', 'mail', 'inbox'],
  ['vat', 'tax rate'],
  ['collect', 'collection', 'pick up', 'pickup', 'tow'],
  ['expire', 'expired', 'closed', 'ended'],
];

const CANONICAL = new Map<string, string>();
for (const group of SYNONYM_GROUPS) for (const w of group) CANONICAL.set(w, group[0]);

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Very light English stemming: plurals and common endings. */
export function stem(w: string): string {
  if (w.length <= 4) return w;
  if (w.endsWith('ies')) return w.slice(0, -3) + 'y';
  if (w.endsWith('ing') && w.length > 6) return w.slice(0, -3);
  if (w.endsWith('ed') && w.length > 5) return w.slice(0, -2);
  if (w.endsWith('es') && /(s|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2);
  if (w.endsWith('s') && !w.endsWith('ss')) return w.slice(0, -1);
  return w;
}

/** Tokens for matching: phrases and words mapped to canonical synonyms, then stemmed. */
export function tokens(text: string): string[] {
  let t = ` ${normalise(text)} `;
  // multi-word synonyms first ("road tax" -> "tax")
  for (const [phrase, canon] of CANONICAL) if (phrase.includes(' ')) t = t.split(` ${phrase} `).join(` ${canon} `);
  const out: string[] = [];
  for (const raw of t.split(' ')) {
    if (!raw || STOPWORDS.has(raw)) continue;
    const s = stem(raw);
    out.push(CANONICAL.get(raw) ?? CANONICAL.get(s) ?? s);
  }
  return out;
}

/** The person's own words (stemmed, no synonym mapping) — used to break ties in favour of exact wording. */
export function rawTokens(text: string): string[] {
  return normalise(text).split(' ').filter((w) => w && !STOPWORDS.has(w)).map(stem);
}

/** True when a and b differ by at most one edit (insert, delete or substitute). */
export function withinOneEdit(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (b.length > a.length) j++;
    else { i++; j++; }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

type Indexed = { article: HelpArticle; keywords: Set<string>; question: Set<string>; answer: Set<string>; raw: Set<string> };

export function buildIndex(articles: HelpArticle[]): Indexed[] {
  return articles.map((article) => ({
    article,
    keywords: new Set(tokens(article.keywords)),
    question: new Set(tokens(article.question)),
    answer: new Set(tokens(article.answer)),
    raw: new Set([...rawTokens(article.question), ...rawTokens(article.keywords)]),
  }));
}

export type HelpResult = { article: HelpArticle; score: number };

/** Best matches for a question, most relevant first. Empty when nothing is a good match. */
export function searchHelp(index: Indexed[], query: string, limit = 3): HelpResult[] {
  const q = [...new Set(tokens(query))];
  const raw = [...new Set(rawTokens(query))];
  if (q.length === 0) return [];
  const results: HelpResult[] = [];
  for (const doc of index) {
    let score = 0;
    let matched = 0;
    for (const t of q) {
      let s = 0;
      if (doc.question.has(t)) s = Math.max(s, 4);
      if (doc.keywords.has(t)) s = Math.max(s, 3);
      if (doc.answer.has(t)) s = Math.max(s, 1);
      if (s === 0 && t.length >= 5) {
        for (const w of doc.keywords) if (w.length >= 5 && withinOneEdit(t, w)) { s = 3; break; }
        if (s === 0) for (const w of doc.question) if (w.length >= 5 && withinOneEdit(t, w)) { s = 3; break; }
      }
      if (s > 0) matched++;
      score += s;
    }
    // Exact words the person used, found in the question or keywords, break ties.
    for (const w of raw) if (doc.raw.has(w)) score += 1;
    // Reward covering more of the question; a single answer-only hit is noise.
    const coverage = matched / q.length;
    const final = score * (0.5 + coverage);
    if (final >= 3) results.push({ article: doc.article, score: final });
  }
  results.sort((a, b) => b.score - a.score || a.article.section_order - b.article.section_order || a.article.sort_order - b.article.sort_order);
  return results.slice(0, limit);
}
