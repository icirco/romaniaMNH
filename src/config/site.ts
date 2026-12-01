export const SITE_URL = 'https://romaniamnh.com';
export const EMAIL = 'info@romaniamnh.com';
export const DEFAULT_SUBJECT = 'Romania MNH enquiry';

/**
 * Cookie-free analytics. Leave both empty to ship no script.
 * GoatCounter: set goatcounterCode to the site code (e.g. "romaniamnh").
 * Cloudflare Web Analytics: set cloudflareToken to the beacon token.
 */
export const ANALYTICS = {
  goatcounterCode: '',
  cloudflareToken: '',
};

/** Build a mailto: URL with a prefilled subject (and optional body). */
export function mailto(subject: string = DEFAULT_SUBJECT, body?: string): string {
  const params = [`subject=${encodeURIComponent(subject)}`];
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  return `mailto:${EMAIL}?${params.join('&')}`;
}

/** Build date shown in the footer as "Last updated". */
export const LAST_UPDATED = new Date().toLocaleDateString('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
