import { describe, expect, it } from 'vitest';
import { seededRandom } from '@/test/seededRandom';
import { DECK, DECK_SIZE } from '../config';
import { EMAIL_POOL } from '../data/emails';
import { RED_FLAGS } from '../data/redFlags';
import { buildDeck, scatterEmails } from './deck';
import { rollDetails, tokensIn } from './personalize';

const TEXT_FIELDS = ['from', 'subject', 'body', 'replyTo', 'linkTarget', 'explanation'] as const;
const domainOf = (address: string) => address.split('@')[1] ?? '';

describe('EMAIL_POOL', () => {
  it('has unique ids', () => {
    const ids = EMAIL_POOL.map((email) => email.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every phishing email known red flags and safe emails none', () => {
    for (const email of EMAIL_POOL) {
      expect(email.redFlags.length > 0, email.id).toBe(email.isPhishing);
      expect(new Set(email.redFlags).size, email.id).toBe(email.redFlags.length);
      for (const flag of email.redFlags) expect(RED_FLAGS, email.id).toContain(flag);
    }
  });

  it('only uses tokens the personalizer knows', () => {
    const known = Object.keys(rollDetails(seededRandom(1)));
    for (const email of EMAIL_POOL) {
      for (const field of TEXT_FIELDS) {
        for (const token of tokensIn(email[field]))
          expect(known, `${email.id}.${field}`).toContain(token);
      }
    }
  });

  it('keeps safe emails consistent: replies stay on a trusted domain', () => {
    for (const email of EMAIL_POOL.filter((candidate) => !candidate.isPhishing)) {
      const from = domainOf(email.from);
      const reply = domainOf(email.replyTo);
      // Same domain, or a Google calendar/share notice whose replies go to the colleague.
      const ok = from === reply || (from === 'google.com' && reply === 'yourcompany.com');
      expect(ok, email.id).toBe(true);
    }
  });

  it('has several scenarios for each required phishing type', () => {
    for (const category of DECK.requiredPhishing) {
      const count = EMAIL_POOL.filter((email) => email.category === category).length;
      expect(count, category).toBeGreaterThanOrEqual(3);
    }
  });

  it('has enough safe emails for the largest round', () => {
    expect(EMAIL_POOL.filter((email) => !email.isPhishing).length).toBeGreaterThanOrEqual(
      DECK.legitimate.max * 2,
    );
  });
});

describe('buildDeck', () => {
  it.each([1, 2, 3, 42, 99])('builds a valid, fully personalized deck (seed %i)', (seed) => {
    const deck = buildDeck(EMAIL_POOL, seededRandom(seed));
    const categories = deck.map((email) => email.category);
    const safe = deck.filter((email) => !email.isPhishing).length;

    expect(deck).toHaveLength(DECK_SIZE);
    expect(new Set(deck.map((email) => email.id)).size).toBe(DECK_SIZE);
    for (const required of DECK.requiredPhishing) expect(categories).toContain(required);
    expect(safe).toBeGreaterThanOrEqual(DECK.legitimate.min);
    expect(safe).toBeLessThanOrEqual(DECK.legitimate.max);
    for (const email of deck) {
      for (const field of TEXT_FIELDS) expect(email[field], email.id).not.toMatch(/\{\w+\}/);
      expect(email.body.length, email.id).toBeLessThanOrEqual(190);
    }
  });

  it('varies the safe-email count between rounds', () => {
    const counts = new Set(
      Array.from(
        { length: 30 },
        (_, seed) =>
          buildDeck(EMAIL_POOL, seededRandom(seed)).filter((email) => !email.isPhishing).length,
      ),
    );
    expect(counts.size).toBeGreaterThan(1);
  });

  it('avoids emails from recent rounds while fresh ones remain', () => {
    const first = buildDeck(EMAIL_POOL, seededRandom(7));
    const second = buildDeck(EMAIL_POOL, seededRandom(8), new Set(first.map((email) => email.id)));
    const repeated = second.filter((email) => first.some((seen) => seen.id === email.id));
    expect(repeated).toEqual([]);
  });

  it('uses the same executive throughout one round', () => {
    const deck = buildDeck(EMAIL_POOL, seededRandom(3));
    const execMentions = new Set(
      deck
        .flatMap((email) => [email.from, email.replyTo])
        .filter((address) => /^(imran|nadia|kamran|sana)\./.test(address))
        .map((address) => address.split(/[.@]/).slice(0, 2).join('.')),
    );
    expect(execMentions.size).toBeLessThanOrEqual(1);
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
