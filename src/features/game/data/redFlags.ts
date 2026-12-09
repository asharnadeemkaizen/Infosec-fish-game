/** Every clue a player can tag on a phishing email, in display order. */
export const RED_FLAGS = [
  'Fake domain',
  'Urgency',
  'Credential link',
  'Money request',
  'Impersonation',
  'Too good to be true',
  'Suspicious attachment',
  'Asks for OTP or PIN',
] as const;

export type RedFlag = (typeof RED_FLAGS)[number];

/** Advice shown on the results screen for each red flag the player missed. */
export const RED_FLAG_TIPS: Readonly<Record<RedFlag, string>> = {
  'Fake domain': "Check the sender's domain letter by letter",
  Urgency: 'Be wary of pressure and deadlines',
  'Credential link': 'Never enter a password through an emailed link',
  'Money request': 'Verify payment or gift-card requests by phone',
  Impersonation: 'Confirm boss or supplier requests on a known channel',
  'Too good to be true': 'Unexpected prizes and rewards are bait',
  'Suspicious attachment': 'Never enable macros or open unexpected attachments',
  'Asks for OTP or PIN': 'No bank or IT team will ever ask for your OTP or PIN',
};
