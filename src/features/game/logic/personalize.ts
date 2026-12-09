import { type RandomSource } from '@/lib/random';
import type { Email } from '../types';

/** Colleagues who can appear in emails (first name, last name). */
const COLLEAGUES = [
  ['Sara', 'Khan'],
  ['Ali', 'Raza'],
  ['Hina', 'Malik'],
  ['Omar', 'Farooq'],
  ['Ayesha', 'Siddiqui'],
  ['Zara', 'Hussain'],
  ['Usman', 'Tariq'],
  ['Fatima', 'Sheikh'],
] as const;

/** Senior leaders, used by executive-fraud scenarios. One is picked per round. */
const EXECUTIVES = [
  ['Imran', 'Qureshi'],
  ['Nadia', 'Rahman'],
  ['Kamran', 'Aslam'],
  ['Sana', 'Javed'],
] as const;

/** Fictional suppliers: display name, domain slug and real domain. */
const SUPPLIERS = [
  ['Apex Packaging', 'apexpackaging', 'apexpackaging.pk'],
  ['Bright Chemicals', 'brightchem', 'brightchem.pk'],
  ['Delta Logistics', 'deltalogistics', 'deltalogistics.pk'],
  ['Crescent Pigments', 'crescentpigments', 'crescentpigments.pk'],
] as const;

const AMOUNTS = ['PKR 84,500', 'PKR 126,000', 'PKR 248,750', 'PKR 312,400', 'PKR 487,900'];
const HOURS = ['12', '24', '48'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const TIMES = ['10:00 AM', '11:30 AM', '2:00 PM', '3:30 PM'];

/** Every token an email may use. A test checks that no email uses anything else. */
export type DetailToken =
  | 'name'
  | 'first'
  | 'handle'
  | 'boss'
  | 'bossFirst'
  | 'bossHandle'
  | 'supplier'
  | 'supplierSlug'
  | 'supplierDomain'
  | 'invoice'
  | 'order'
  | 'ticket'
  | 'otp'
  | 'amount'
  | 'hours'
  | 'day'
  | 'time';

export type Details = Readonly<Record<DetailToken, string>>;

const pick = <T>(items: readonly T[], random: RandomSource): T =>
  items[Math.floor(random() * items.length)] as T;

const digits = (count: number, random: RandomSource): string =>
  String(Math.floor(10 ** (count - 1) + random() * 9 * 10 ** (count - 1)));

const person = ([first, last]: readonly [string, string]) => ({
  name: `${first} ${last}`,
  first,
  handle: `${first}.${last}`.toLowerCase(),
});

/** Rolls a fresh set of names, numbers and deadlines. */
export function rollDetails(
  random: RandomSource,
  boss: readonly [string, string] = pick(EXECUTIVES, random),
): Details {
  const colleague = person(pick(COLLEAGUES, random));
  const executive = person(boss);
  const [supplier, supplierSlug, supplierDomain] = pick(SUPPLIERS, random);
  return {
    ...colleague,
    boss: executive.name,
    bossFirst: executive.first,
    bossHandle: executive.handle,
    supplier,
    supplierSlug,
    supplierDomain,
    invoice: digits(4, random),
    order: digits(5, random),
    ticket: digits(5, random),
    otp: digits(6, random),
    amount: pick(AMOUNTS, random),
    hours: pick(HOURS, random),
    day: pick(DAYS, random),
    time: pick(TIMES, random),
  };
}

const TOKEN = /\{(\w+)\}/g;

/** Replaces `{tokens}` in text. Unknown tokens are left as they are (and caught by tests). */
export function fillTokens(text: string, details: Details): string {
  return text.replace(TOKEN, (match, key: string) =>
    key in details ? details[key as DetailToken] : match,
  );
}

/** Lists the `{tokens}` a text uses. */
export function tokensIn(text: string): string[] {
  return [...text.matchAll(TOKEN)].map((match) => match[1] ?? '');
}

const TEXT_FIELDS = ['from', 'subject', 'body', 'replyTo', 'linkTarget', 'explanation'] as const;

export function personalizeEmail(email: Email, details: Details): Email {
  const filled: Partial<Record<(typeof TEXT_FIELDS)[number], string>> = {};
  for (const field of TEXT_FIELDS) filled[field] = fillTokens(email[field], details);
  return { ...email, ...filled };
}

/**
 * Returns a function that personalizes each email with its own random details. The executive is
 * fixed for the whole round, so the "boss" is the same person in every email of one game.
 */
export function createPersonalizer(random: RandomSource): (email: Email) => Email {
  const boss = pick(EXECUTIVES, random);
  return (email) => personalizeEmail(email, rollDetails(random, boss));
}
