import { randomBetween, shuffle, type RandomSource } from '@/lib/random';
import { DECK } from '../config';
import type { Email, EmailCategory, FloatingEmail } from '../types';

const REQUIRED = new Set<EmailCategory>(DECK.requiredPhishing);

/**
 * Picks a round's emails: one of each required phishing type, a few random
 * extra phishing emails and a few legitimate ones, in random order.
 */
export function buildDeck(pool: readonly Email[], random: RandomSource = Math.random): Email[] {
  const phishing = shuffle(
    pool.filter((email) => email.isPhishing),
    random,
  );
  const legitimate = shuffle(
    pool.filter((email) => !email.isPhishing),
    random,
  ).slice(0, DECK.legitimate);

  const required = DECK.requiredPhishing
    .map((category) => phishing.find((email) => email.category === category))
    .filter((email): email is Email => email !== undefined);
  const extras = phishing
    .filter((email) => !REQUIRED.has(email.category))
    .slice(0, DECK.extraPhishing);

  return shuffle([...required, ...extras, ...legitimate], random);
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
