import type { Email } from '../types';
import { PHISHING_EMAILS } from './phishingEmails';
import { SAFE_EMAILS } from './safeEmails';

/** Every email the deck builder can draw from. Text may contain `{tokens}`; see `personalize.ts`. */
export const EMAIL_POOL: readonly Email[] = [...PHISHING_EMAILS, ...SAFE_EMAILS];
