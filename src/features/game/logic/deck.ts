import { randomBetween, shuffle, type RandomSource } from '@/lib/random';
import { DECK } from '../config';
import type { Email, FloatingEmail } from '../types';
import { createPersonalizer } from './personalize';

/**
 * Picks a round's emails and fills in their random details:
 * - one of each required phishing type (each type has several scenarios to choose from),
 * - a random number of safe emails (so always answering "phishing" doesn't pay),
 * - extra phishing emails from other types, preferring a different type each.
 * Emails seen in recent rounds (`recent`) are used only when nothing fresh is left.
 */
export function buildDeck(
  pool: readonly Email[],
  random: RandomSource = Math.random,
  recent: ReadonlySet<string> = new Set(),
): Email[] {
  const freshFirst = (emails: readonly Email[]): Email[] => {
    const shuffled = shuffle(emails, random);
    return [
      ...shuffled.filter((email) => !recent.has(email.id)),
      ...shuffled.filter((email) => recent.has(email.id)),
    ];
  };

  const phishing = freshFirst(pool.filter((email) => email.isPhishing));
  const legitimateCount =
    DECK.legitimate.min + Math.floor(random() * (DECK.legitimate.max - DECK.legitimate.min + 1));
  const legitimate = freshFirst(pool.filter((email) => !email.isPhishing)).slice(
    0,
    legitimateCount,
  );

  const picked: Email[] = [];
  for (const category of DECK.requiredPhishing) {
    const email = phishing.find((candidate) => candidate.category === category);
    if (email) picked.push(email);
  }

  const phishingNeeded = DECK.size - legitimate.length;
  const usedCategories = new Set(picked.map((email) => email.category));
  // First pass: a new category each; second pass: fill any remaining slots.
  for (const distinct of [true, false]) {
    for (const email of phishing) {
      if (picked.length >= phishingNeeded) break;
      if (picked.includes(email) || (distinct && usedCategories.has(email.category))) continue;
      picked.push(email);
      usedCategories.add(email.category);
    }
  }

  return shuffle([...picked, ...legitimate], random).map(createPersonalizer(random));
}

/** Lays emails out on a loose grid with a little randomness and a random starting drift. */
export function scatterEmails(
  emails: readonly Email[],
  random: RandomSource = Math.random,
): FloatingEmail[] {
  return emails.map((email, index) => ({
    email,
    position: {
      x: 50 + (index % DECK.columns) * 75 + randomBetween(-12, 12, random),
      y: 45 + Math.floor(index / DECK.columns) * 82 + randomBetween(-10, 20, random),
    },
    velocity: {
      x: randomBetween(-15, 15, random),
      y: randomBetween(-15, 15, random),
    },
  }));
}
