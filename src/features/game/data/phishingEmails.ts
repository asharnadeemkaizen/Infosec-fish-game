import type { Email } from '../types';

/**
 * Phishing emails. `{tokens}` (names, numbers, amounts, deadlines) are filled in randomly each
 * round by `personalizeEmail`, so the same scenario reads differently from game to game.
 * Several categories have more than one scenario, and some hide their best clue behind Inspect.
 *
 * Accuracy rules: every email here is unambiguously phishing, its red flags match what the
 * email actually shows, and explanations never claim a real brand's exact sending address.
 */
export const PHISHING_EMAILS: readonly Email[] = [
  // ── Credential harvesting ───────────────────────────────────────────────
  {
    id: 'paypal-limited',
    category: 'credential-harvest',
    isPhishing: true,
    from: 'service@paypal-resolution-center.com',
    subject: 'Action needed: confirm a recent payment',
    body: 'We couldn’t verify a payment of {amount} from your account. Log in within {hours} hours to confirm your details, or your account will be limited.',
    replyTo: 'noreply@paypal-resolution-center.com',
    linkTarget: 'paypal-resolution-center.com/signin',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation:
      '“paypal-resolution-center.com” is not PayPal’s domain, and the deadline is there to rush you. Open the app or type paypal.com yourself.',
  },
  {
    id: 'password-expiry',
    category: 'credential-harvest',
    isPhishing: true,
    from: 'no-reply@microsoft365-alerts.com',
    subject: 'Your password expires today',
    body: 'Your Microsoft 365 password expires in {hours} hours. To keep using your current password, confirm it on the page below.',
    replyTo: 'no-reply@microsoft365-alerts.com',
    linkTarget: 'microsoft365-alerts.com/keep-password',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation:
      '“Confirm your current password” is a trick to collect it, and microsoft365-alerts.com is not a Microsoft domain.',
  },
  {
    id: 'voicemail-signin',
    category: 'credential-harvest',
    isPhishing: true,
    from: 'voicemail@yourcompany-voice.com',
    subject: 'New voicemail from {name} (0:43)',
    body: 'You have a new voicemail. Sign in with your work account to listen to it before it is deleted.',
    replyTo: 'noreply@yourcompany-voice.com',
    linkTarget: 'yourcompany-voice.com/listen',
    redFlags: ['Fake domain', 'Credential link', 'Impersonation'],
    explanation:
      'It borrows your company’s name and a colleague’s, but the domain is yourcompany-voice.com, not yourcompany.com.',
  },
  {
    id: 'policy-acknowledge',
    category: 'credential-harvest',
    isPhishing: true,
    from: 'hr@yourcompany.com.policy-portal.net',
    subject: 'Updated leave policy: acknowledge by {day}',
    body: 'Please read and acknowledge the updated leave policy by {day}. Sign in with your work email and password to continue.',
    replyTo: 'hr@yourcompany.com.policy-portal.net',
    linkTarget: 'yourcompany.com.policy-portal.net/login',
    redFlags: ['Fake domain', 'Credential link', 'Impersonation'],
    explanation:
      'Read a domain from the right: the real one here is policy-portal.net. “yourcompany.com” at the start is only a decoy.',
  },

  // ── CEO / executive fraud ───────────────────────────────────────────────
  {
    id: 'ceo-gift-cards',
    category: 'ceo-fraud',
    isPhishing: true,
    from: '{bossHandle}.office@gmail.com',
    subject: 'Quick favour',
    body: 'Are you at your desk? I’m in a board meeting and need 5 gift cards of PKR 10,000 for a client today. Keep this between us for now. {bossFirst}',
    replyTo: '{bossHandle}.office@gmail.com',
    linkTarget: 'No link',
    redFlags: ['Impersonation', 'Money request', 'Urgency'],
    explanation:
      'A senior name on a free Gmail account, secrecy and gift cards. Confirm with {bossFirst} on a number you already know.',
  },
  {
    id: 'ceo-wire',
    category: 'ceo-fraud',
    isPhishing: true,
    from: '{bossHandle}@yourcompany.co',
    subject: 'Confidential: payment needed today',
    body: 'We are closing a confidential deal today. Transfer {amount} to the account our lawyer will send you, and don’t discuss it with anyone yet.',
    replyTo: '{bossHandle}@yourcompany-legal.com',
    linkTarget: 'No link',
    redFlags: ['Fake domain', 'Impersonation', 'Money request', 'Urgency'],
    explanation:
      'yourcompany.co instead of .com, replies going to another domain, secrecy and an urgent transfer: textbook CEO fraud.',
  },
  {
    id: 'payroll-diversion',
    category: 'ceo-fraud',
    isPhishing: true,
    from: '{handle}@yourcompany-mail.com',
    subject: 'Change of salary account',
    body: 'Hi, I’ve switched banks. Please update my salary account to the details below before this month’s payroll runs. Thanks, {first}',
    replyTo: '{handle}@yourcompany-mail.com',
    linkTarget: 'No link',
    redFlags: ['Fake domain', 'Impersonation', 'Money request'],
    explanation:
      'Payroll diversion: a colleague’s name on a look-alike domain. Confirm bank changes with {first} in person or through HR.',
  },
  {
    id: 'ceo-whatsapp',
    category: 'ceo-fraud',
    isPhishing: true,
    from: '{bossHandle}.ceo@outlook.com',
    subject: 'Are you available?',
    body: 'I need you to handle something urgent and discreet. Send me your WhatsApp number, I’m travelling and can’t take calls. {bossFirst}',
    replyTo: '{bossHandle}.ceo@outlook.com',
    linkTarget: 'No link',
    redFlags: ['Impersonation', 'Urgency'],
    explanation:
      'An executive’s name on a personal Outlook account, moving you to WhatsApp, off company channels. It is the opening move of gift-card and transfer scams.',
  },

  // ── Invoice / supplier fraud ────────────────────────────────────────────
  {
    id: 'supplier-bank-change',
    category: 'invoice-fraud',
    isPhishing: true,
    from: 'accounts@{supplierDomain}',
    subject: 'New bank details for invoice #{invoice}',
    body: 'Our bank details have changed. Please pay invoice #{invoice} ({amount}) and all future invoices to the account in the attached letter.',
    replyTo: 'accounts@{supplierSlug}-payments.com',
    linkTarget: 'Attachment: bank_letter.html',
    redFlags: ['Fake domain', 'Impersonation', 'Money request', 'Suspicious attachment'],
    explanation:
      'The From looks right, but Inspect shows replies going to a different domain, and an .html “letter” isn’t a normal document. Confirm bank changes by phone on a number you already have.',
  },
  {
    id: 'invoice-final-notice',
    category: 'invoice-fraud',
    isPhishing: true,
    from: 'billing@{supplierSlug}-invoices.com',
    subject: 'FINAL NOTICE: invoice #{invoice} overdue',
    body: 'Invoice #{invoice} for {amount} is 30 days overdue. Pay today through our portal to avoid legal action and late fees.',
    replyTo: 'billing@{supplierSlug}-invoices.com',
    linkTarget: '{supplierSlug}-invoices.com/pay',
    redFlags: ['Fake domain', 'Urgency', 'Money request'],
    explanation:
      '{supplier} emails from {supplierDomain}. A different “-invoices.com” domain plus legal threats is a payment scam.',
  },
  {
    id: 'duplicate-refund',
    category: 'invoice-fraud',
    isPhishing: true,
    from: 'refunds@{supplierSlug}.com-refund.info',
    subject: 'Duplicate payment on invoice #{invoice}',
    body: 'You paid invoice #{invoice} twice. To receive your {amount} refund, sign in with your company banking login.',
    replyTo: 'refunds@{supplierSlug}.com-refund.info',
    linkTarget: '{supplierSlug}.com-refund.info/claim',
    redFlags: ['Fake domain', 'Credential link', 'Too good to be true'],
    explanation:
      'The real domain is com-refund.info. No supplier needs your bank login to send you money.',
  },
  {
    id: 'unknown-vendor-invoice',
    category: 'invoice-fraud',
    isPhishing: true,
    from: 'finance@quickserve-solutions.biz',
    subject: 'Invoice #{invoice} for consulting services',
    body: 'As agreed with {first}, please find our invoice for {amount}. Payment is due within {hours} hours to keep our team on the project.',
    replyTo: 'finance@quickserve-solutions.biz',
    linkTarget: 'No link',
    redFlags: ['Impersonation', 'Money request', 'Urgency'],
    explanation:
      'An invoice from a vendor you’ve never used that name-drops a colleague and demands fast payment. Check with {first} and procurement first.',
  },

  // ── Malicious attachments ───────────────────────────────────────────────
  {
    id: 'macro-invoice',
    category: 'malicious-attachment',
    isPhishing: true,
    from: 'accounts@acme-invoices.co',
    subject: 'Overdue invoice_{invoice}.xlsm',
    body: 'Please find the overdue invoice attached. Enable macros to view the document and settle today to avoid penalties.',
    replyTo: 'accounts@acme-invoices.co',
    linkTarget: 'Attachment: invoice_{invoice}.xlsm',
    redFlags: ['Suspicious attachment', 'Urgency'],
    explanation:
      'An unexpected file that asks you to enable macros (.xlsm) is a classic malware and ransomware route.',
  },
  {
    id: 'scanner-double-extension',
    category: 'malicious-attachment',
    isPhishing: true,
    from: 'scanner@yourcompany-devices.com',
    subject: 'Scanned document from MFP-3F',
    body: 'A document was scanned and sent to you. Open the attachment to view it.',
    replyTo: 'scanner@yourcompany-devices.com',
    linkTarget: 'Attachment: Scan_{order}.pdf.exe',
    redFlags: ['Suspicious attachment', 'Fake domain'],
    explanation:
      'A double extension (.pdf.exe) hides a program, and the sender is yourcompany-devices.com, not your own domain.',
  },
  {
    id: 'cv-locked-zip',
    category: 'malicious-attachment',
    isPhishing: true,
    from: 'hamza.cv.2026@gmail.com',
    subject: 'Application for the open position',
    body: 'Dear hiring team, my CV and portfolio are attached. The archive is password protected, use 2026 to open it.',
    replyTo: 'hamza.cv.2026@gmail.com',
    linkTarget: 'Attachment: CV_Portfolio.zip (password: 2026)',
    redFlags: ['Suspicious attachment'],
    explanation:
      'Password-protected archives stop email scanners checking what’s inside. Ask for a plain PDF or use the hiring portal.',
  },
  {
    id: 'shipping-iso',
    category: 'malicious-attachment',
    isPhishing: true,
    from: 'docs@global-freight-notice.com',
    subject: 'Shipping documents for order #{order}',
    body: 'Your shipment is ready. The customs documents are attached as a disk image. Open it to confirm the delivery address.',
    replyTo: 'docs@global-freight-notice.com',
    linkTarget: 'Attachment: Shipping_Docs.iso',
    redFlags: ['Suspicious attachment', 'Fake domain'],
    explanation:
      'Disk images (.iso) are used to slip malware past filters. Shipping paperwork comes as a PDF from a carrier you actually use.',
  },

  // ── IT helpdesk ─────────────────────────────────────────────────────────
  {
    id: 'mailbox-full',
    category: 'it-helpdesk',
    isPhishing: true,
    from: 'it-helpdesk@company-support.xyz',
    subject: 'Mailbox at 99%: re-validate to keep receiving mail',
    body: 'Your mailbox is almost full and new mail will bounce in {hours} hours. Re-validate your account to get more space.',
    replyTo: 'helpdesk@company-support.xyz',
    linkTarget: 'company-support.xyz/validate',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation: 'A generic IT alert from an outside domain that leads to a login page.',
  },
  {
    id: 'remote-support-tool',
    category: 'it-helpdesk',
    isPhishing: true,
    from: 'servicedesk@yourcompany-it.support',
    subject: 'Ticket #{ticket}: critical update required',
    body: 'Your laptop missed a critical security update. Install our remote support tool from the link so a technician can fix it today.',
    replyTo: 'servicedesk@yourcompany-it.support',
    linkTarget: 'yourcompany-it.support/RemoteHelp.exe',
    redFlags: ['Fake domain', 'Suspicious attachment', 'Impersonation'],
    explanation:
      'Attackers pose as IT to get remote-access tools installed. Your real IT team uses your own domain and ticket system.',
  },

  // ── Prizes ──────────────────────────────────────────────────────────────
  {
    id: 'survey-prize',
    category: 'prize',
    isPhishing: true,
    from: 'rewards@customer-survey-draw.net',
    subject: 'You were selected in our customer draw',
    body: 'Thanks for your feedback! You’ve been chosen to receive a new phone. Pay the PKR 499 delivery fee by card within {hours} hours to claim it.',
    replyTo: 'claims@customer-survey-draw.net',
    linkTarget: 'customer-survey-draw.net/claim',
    redFlags: ['Too good to be true', 'Money request', 'Urgency'],
    explanation:
      'A prize you never entered for, a small fee and a deadline. The fee is how they get your card details.',
  },
  {
    id: 'points-expiring',
    category: 'prize',
    isPhishing: true,
    from: 'rewards@shopmart-points.club',
    subject: 'Your 12,450 points expire tonight',
    body: 'Don’t lose your rewards! Redeem your ShopMart points for vouchers before midnight by signing in below.',
    replyTo: 'rewards@shopmart-points.club',
    linkTarget: 'shopmart-points.club/redeem',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation:
      'ShopMart’s site is shopmart.pk. Expiring rewards on a look-alike domain are bait to steal shopping logins.',
  },

  // ── Delivery ────────────────────────────────────────────────────────────
  {
    id: 'parcel-fee',
    category: 'delivery',
    isPhishing: true,
    from: 'delivery@dhl-parcel-track.info',
    subject: 'Delivery attempt failed',
    body: 'We tried to deliver your parcel today. Pay a PKR 150 redelivery fee within {hours} hours or it will be returned to the sender.',
    replyTo: 'track@dhl-parcel-track.info',
    linkTarget: 'dhl-parcel-track.info/pay',
    redFlags: ['Fake domain', 'Money request', 'Urgency'],
    explanation: 'A tiny fee on a domain that isn’t DHL’s. The real goal is your card details.',
  },
  {
    id: 'customs-duty',
    category: 'delivery',
    isPhishing: true,
    from: 'customs@tcs-clearance.info',
    subject: 'Customs duty pending on parcel #{order}',
    body: 'Your international parcel is held at customs. Pay the PKR 1,850 duty online to release it.',
    replyTo: 'customs@tcs-clearance.info',
    linkTarget: 'tcs-clearance.info/pay-duty',
    redFlags: ['Fake domain', 'Money request'],
    explanation:
      'TCS’s website is tcs.com.pk. Surprise customs fees on look-alike domains are a common scam.',
  },

  // ── Banking ─────────────────────────────────────────────────────────────
  {
    id: 'card-blocked',
    category: 'bank',
    isPhishing: true,
    from: 'alerts@bank-secure-update.com',
    subject: 'Card blocked: verify now',
    body: 'Your debit card has been blocked. Reply with the OTP we just sent you, or confirm your CNIC and PIN at the link, to unblock it today.',
    replyTo: 'verify@bank-secure-update.com',
    linkTarget: 'bank-secure-update.com/unblock',
    redFlags: ['Fake domain', 'Urgency', 'Asks for OTP or PIN'],
    explanation: 'Banks never ask for your OTP or PIN, and the domain isn’t your bank’s.',
  },
  {
    id: 'bank-new-device',
    category: 'bank',
    isPhishing: true,
    from: 'alerts@sunrisebank.pk.secure-login.co',
    subject: 'New device added to your account',
    body: 'A new device was added to your mobile banking. If this wasn’t you, cancel it by signing in and entering the OTP we send.',
    replyTo: 'alerts@sunrisebank.pk.secure-login.co',
    linkTarget: 'sunrisebank.pk.secure-login.co/cancel',
    redFlags: ['Fake domain', 'Credential link', 'Asks for OTP or PIN'],
    explanation:
      'The real domain is secure-login.co, not sunrisebank.pk. Fake “was this you?” alerts scare you into handing over your login and OTP.',
  },

  // ── File sharing ────────────────────────────────────────────────────────
  {
    id: 'salary-file-share',
    category: 'file-share',
    isPhishing: true,
    from: 'no-reply@sharepoint-docs-view.com',
    subject: '{first} shared “Salary Revision 2026.xlsx”',
    body: '{name} shared a file with you. Sign in with your work account to open it.',
    replyTo: 'no-reply@sharepoint-docs-view.com',
    linkTarget: 'sharepoint-docs-view.com/login',
    redFlags: ['Fake domain', 'Credential link', 'Impersonation'],
    explanation:
      'A fake file-share page on a non-Microsoft domain, built to steal your work login and baited with a tempting file name.',
  },
  {
    id: 'esign-contract',
    category: 'file-share',
    isPhishing: true,
    from: 'dse@docusign-envelopes.net',
    subject: '{name} sent you a document to sign',
    body: 'Please review and sign “Employment contract amendment”. Sign in with your email account and password to view the document.',
    replyTo: 'dse@docusign-envelopes.net',
    linkTarget: 'docusign-envelopes.net/view',
    redFlags: ['Fake domain', 'Credential link', 'Impersonation'],
    explanation:
      'docusign-envelopes.net isn’t DocuSign’s domain, and signing a document never needs your email password.',
  },

  // ── Extortion ───────────────────────────────────────────────────────────
  {
    id: 'webcam-extortion',
    category: 'extortion',
    isPhishing: true,
    from: 'unknown@mail-sender.ru',
    subject: 'I know your password',
    body: 'I recorded you through your webcam. Send 500 USD in Bitcoin within {hours} hours or the video goes to all your contacts. Your password is Summer2019.',
    replyTo: 'unknown@mail-sender.ru',
    linkTarget: 'Bitcoin wallet address',
    redFlags: ['Money request', 'Urgency'],
    explanation:
      'A mass extortion scam. The old password comes from a past data breach and there is no video. Don’t pay; change that password if you still use it.',
  },

  // ── Government ──────────────────────────────────────────────────────────
  {
    id: 'tax-refund',
    category: 'government',
    isPhishing: true,
    from: 'refund@fbr-gov-pk.com',
    subject: 'Tax refund approved: claim now',
    body: 'You are eligible for a {amount} refund. Submit your CNIC and bank details at the link within {hours} hours.',
    replyTo: 'refund@fbr-gov-pk.com',
    linkTarget: 'fbr-gov-pk.com/claim',
    redFlags: ['Fake domain', 'Too good to be true', 'Urgency'],
    explanation:
      'FBR’s real site is fbr.gov.pk. “fbr-gov-pk.com” is a look-alike, and refunds are never claimed through an emailed link.',
  },
  {
    id: 'traffic-fine',
    category: 'government',
    isPhishing: true,
    from: 'echallan@traffic-fine-gov.com',
    subject: 'Unpaid e-challan: PKR 2,000',
    body: 'An unpaid traffic fine is linked to your CNIC. Pay within {hours} hours to avoid suspension of your licence.',
    replyTo: 'echallan@traffic-fine-gov.com',
    linkTarget: 'traffic-fine-gov.com/pay',
    redFlags: ['Fake domain', 'Urgency', 'Money request'],
    explanation:
      'Pakistani government sites end in .gov.pk (Punjab’s in .gop.pk), never “-gov.com”. Check fines on the official site yourself.',
  },

  // ── MFA abuse ───────────────────────────────────────────────────────────
  {
    id: 'mfa-code',
    category: 'mfa-code',
    isPhishing: true,
    from: 'security@your-company-login.net',
    subject: 'Unusual sign-in: confirm it was you',
    body: 'We blocked a sign-in from another country. Reply with the 6-digit code we sent to your phone to cancel it.',
    replyTo: 'security@your-company-login.net',
    linkTarget: 'No link, asks for a code',
    redFlags: ['Asks for OTP or PIN', 'Urgency', 'Fake domain'],
    explanation:
      'The attacker is logging in right now and needs your one-time code. Never share it with anyone.',
  },
  {
    id: 'mfa-fatigue',
    category: 'mfa-code',
    isPhishing: true,
    from: 'it-security@yourcompany.com.mfa-check.net',
    subject: 'MFA test: approve the pending prompts',
    body: 'We are testing MFA today. You’ll get several sign-in prompts in the next few minutes. Please approve all of them.',
    replyTo: 'it-security@yourcompany.com.mfa-check.net',
    linkTarget: 'No link',
    redFlags: ['Fake domain', 'Impersonation'],
    explanation:
      'MFA fatigue: attackers spam prompts until someone taps Approve. Never approve a sign-in you didn’t start, and note the real domain is mfa-check.net.',
  },

  // ── Job offers ──────────────────────────────────────────────────────────
  {
    id: 'remote-job',
    category: 'job-offer',
    isPhishing: true,
    from: 'recruiter@global-careers-hire.com',
    subject: 'Remote job: 4,000 USD per week',
    body: 'Your profile was selected. No interview needed. Pay a refundable 150 USD onboarding fee to start today.',
    replyTo: 'hr@global-careers-hire.com',
    linkTarget: 'global-careers-hire.com/onboard',
    redFlags: ['Too good to be true', 'Money request'],
    explanation:
      'Huge pay, no interview and an upfront fee: real employers don’t charge you to start.',
  },
  {
    id: 'recruiter-documents',
    category: 'job-offer',
    isPhishing: true,
    from: 'talent@linkedin-careers-hr.com',
    subject: 'Interview invitation: Senior Analyst',
    body: 'Your profile was shortlisted. Before the interview, upload a copy of your CNIC and your bank details for salary setup.',
    replyTo: 'talent@linkedin-careers-hr.com',
    linkTarget: 'linkedin-careers-hr.com/form',
    redFlags: ['Fake domain', 'Impersonation'],
    explanation:
      'linkedin-careers-hr.com isn’t LinkedIn, and no real employer needs your ID and bank details before an interview.',
  },

  // ── Social media ────────────────────────────────────────────────────────
  {
    id: 'page-deletion',
    category: 'social-media',
    isPhishing: true,
    from: 'support@meta-copyright-appeal.com',
    subject: 'Your page will be deleted in {hours} hours',
    body: 'A copyright violation was reported on your page. Appeal now at the link or lose your page permanently.',
    replyTo: 'appeals@meta-copyright-appeal.com',
    linkTarget: 'meta-copyright-appeal.com/appeal',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation:
      'A fake Meta notice on a look-alike domain that uses a threat and a deadline to harvest your login. Check alerts inside the app.',
  },
  {
    id: 'blue-badge',
    category: 'social-media',
    isPhishing: true,
    from: 'badge@instagram-verify-help.com',
    subject: 'Your account is eligible for a blue badge',
    body: 'Congratulations! Your account qualifies for free verification. Confirm your login within {hours} hours to receive the badge.',
    replyTo: 'badge@instagram-verify-help.com',
    linkTarget: 'instagram-verify-help.com/confirm',
    redFlags: ['Fake domain', 'Too good to be true', 'Credential link'],
    explanation:
      'A free badge is the bait. Verification is requested inside the app, never by logging in through an emailed link.',
  },

  // ── Crypto ──────────────────────────────────────────────────────────────
  {
    id: 'crypto-doubler',
    category: 'crypto',
    isPhishing: true,
    from: 'advisor@crypto-profit-club.io',
    subject: 'Double your Bitcoin in 7 days',
    body: 'Our members earn 100 percent returns every week. Send your crypto to the wallet below to join the next round.',
    replyTo: 'advisor@crypto-profit-club.io',
    linkTarget: 'Wallet address',
    redFlags: ['Too good to be true', 'Money request'],
    explanation: 'Guaranteed huge returns are the hallmark of investment scams.',
  },
  {
    id: 'exchange-withdrawal',
    category: 'crypto',
    isPhishing: true,
    from: 'no-reply@binance-security.co',
    subject: 'Withdrawal request: 0.42 BTC',
    body: 'A withdrawal to a new wallet was requested. If this wasn’t you, sign in now to cancel it before it completes.',
    replyTo: 'no-reply@binance-security.co',
    linkTarget: 'binance-security.co/cancel',
    redFlags: ['Fake domain', 'Urgency', 'Credential link'],
    explanation:
      'binance-security.co isn’t Binance. Panic about money leaving your account rushes you to a fake login; open the app yourself.',
  },

  // ── QR codes ────────────────────────────────────────────────────────────
  {
    id: 'mfa-qr-poster',
    category: 'qr-code',
    isPhishing: true,
    from: 'it-support@yourcompany-secure.com',
    subject: 'Re-enable MFA: scan the QR code',
    body: 'Our MFA is being upgraded. Scan the QR code in the attached poster by {day} to keep your access.',
    replyTo: 'it-support@yourcompany-secure.com',
    linkTarget: 'QR leads to: yourcompany-mfa-reset.com',
    redFlags: ['Fake domain', 'Urgency', 'Credential link', 'Impersonation'],
    explanation:
      'QR phishing (quishing) hides the real link from you and from email filters. The sender isn’t your company’s domain either.',
  },
  {
    id: 'parking-qr',
    category: 'qr-code',
    isPhishing: true,
    from: 'facilities@yourcompany-parking.com',
    subject: 'Parking permits are now digital',
    body: 'Scan the QR code in the attachment and pay the PKR 500 annual fee by {day} to keep your parking spot.',
    replyTo: 'facilities@yourcompany-parking.com',
    linkTarget: 'QR leads to: park-permit-pay.com',
    redFlags: ['Fake domain', 'Money request', 'Impersonation'],
    explanation:
      'An outside domain posing as Facilities, with a QR code that hides a payment page.',
  },
];
