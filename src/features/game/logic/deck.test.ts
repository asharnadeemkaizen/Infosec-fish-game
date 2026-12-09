import { describe, expect, it } from 'vitest';
import { seededRandom } from '@/test/seededRandom';
import { DECK, DECK_SIZE } from '../config';
import { EMAIL_POOL } from '../data/emails';
import { buildDeck, scatterEmails } from './deck';

describe('EMAIL_POOL', () => {
  it('has unique ids', () => {
    const ids = EMAIL_POOL.map((email) => email.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every phishing email at least one red flag and safe emails none', () => {
    for (const email of EMAIL_POOL) {
      expect(email.redFlags.length > 0).toBe(email.isPhishing);
    }
  });
});

describe('buildDeck', () => {
  it.each([1, 2, 3, 42, 99])('builds a valid deck (seed %i)', (seed) => {
    const deck = buildDeck(EMAIL_POOL, seededRandom(seed));
    const categories = deck.map((email) => email.category);

    expect(deck).toHaveLength(DECK_SIZE);
    expect(new Set(deck.map((email) => email.id)).size).toBe(DECK_SIZE);
    for (const required of DECK.requiredPhishing) {
      expect(categories).toContain(required);
    }
    expect(deck.filter((email) => !email.isPhishing)).toHaveLength(DECK.legitimate);
  });
});

describe('scatterEmails', () => {
  it('keeps the email order and gives each a position and velocity', () => {
    const deck = buildDeck(EMAIL_POOL, seededRandom(5));
    const floating = scatterEmails(deck, seededRandom(5));

    expect(floating.map((item) => item.email)).toEqual(deck);
    for (const item of floating) {
      expect(Number.isFinite(item.position.x)).toBe(true);
      expect(Math.abs(item.velocity.x)).toBeLessThanOrEqual(15);
    }
  });
});
