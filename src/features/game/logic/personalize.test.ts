import { describe, expect, it } from 'vitest';
import { seededRandom } from '@/test/seededRandom';
import type { Email } from '../types';
import { fillTokens, personalizeEmail, rollDetails } from './personalize';

const template: Email = {
  id: 'test',
  category: 'ceo-fraud',
  isPhishing: true,
  from: '{bossHandle}.office@gmail.com',
  subject: 'Invoice #{invoice}',
  body: 'Hi {first}, pay {amount} within {hours} hours. {bossFirst}',
  replyTo: '{bossHandle}.office@gmail.com',
  linkTarget: 'No link',
  redFlags: ['Impersonation'],
  explanation: 'Call {bossFirst}.',
};

describe('personalize', () => {
  it('fills every token consistently across fields', () => {
    const details = rollDetails(seededRandom(4));
    const email = personalizeEmail(template, details);

    expect(email.from).toBe(`${details.bossHandle}.office@gmail.com`);
    expect(email.replyTo).toBe(email.from);
    expect(email.body).toContain(details.amount);
    expect(email.explanation).toBe(`Call ${details.bossFirst}.`);
    expect(JSON.stringify(email)).not.toMatch(/\{\w+\}/);
  });

  it('builds handles from names and fixed-length numbers', () => {
    const details = rollDetails(seededRandom(9));
    expect(details.handle).toBe(details.name.toLowerCase().replace(' ', '.'));
    expect(details.invoice).toMatch(/^\d{4}$/);
    expect(details.otp).toMatch(/^\d{6}$/);
  });

  it('leaves unknown tokens untouched', () => {
    expect(fillTokens('Hello {nobody}', rollDetails(seededRandom(1)))).toBe('Hello {nobody}');
  });
});
