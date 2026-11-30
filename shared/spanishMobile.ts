/**
 * Spanish mobile numbers: 9 digits starting with 6 or 7. Accepts spaces, dots, dashes and the
 * +34 / 0034 / 34 prefix; returns the canonical "+34XXXXXXXXX" or null when it is not one.
 */
export function normalizeSpanishMobile(input: string): string | null {
  let digits = input.replace(/[\s.\-()]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("34")) digits = digits.slice(2);
  return /^[67]\d{8}$/.test(digits) ? `+34${digits}` : null;
}

/** "ADIOSPEDRO-611500372": prefix + the 9-digit national number (the key the phone-bound discount check compares). */
export function personalCampaignCode(prefix: string, phone: string): string {
  return `${prefix}-${phone.replace(/\D/g, "").slice(-9)}`;
}
