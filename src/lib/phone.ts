/** Saudi mobile number helpers. This module has no imports so it can be
 * unit-tested directly with Node.
 *
 * Accepted input, in any mix of Western (0-9), Arabic-Indic (٠-٩) or
 * Persian (۰-۹) digits, with spaces, dashes, dots or brackets:
 *   0500000000 · 500000000 · +966500000000 · 966500000000 · 00966500000000
 *   also a doubled country code typed by mistake ("+966 0500000000").
 *
 * Stored format (matches every number already in the database): 05XXXXXXXX. */

const ARABIC_INDIC_ZERO = 0x0660;
const PERSIAN_ZERO = 0x06f0;

export function toWesternDigits(input: string): string {
  return input.replace(/[٠-٩۰-۹]/g, (ch) => {
    const code = ch.charCodeAt(0);
    const base = code >= PERSIAN_ZERO ? PERSIAN_ZERO : ARABIC_INDIC_ZERO;
    return String(code - base);
  });
}

/** For price-like inputs: Arabic-Indic/Persian digits become Western, the
 * Arabic decimal mark (٫) becomes ".", anything else is dropped, and only the
 * first decimal point is kept. "١٥٫٥ ر.س" → "15.5". */
export function toPriceInput(input: string): string {
  const cleaned = toWesternDigits(input).replace(/[\u066B,]/g, ".").replace(/[^0-9.]/g, "");
  const dot = cleaned.indexOf(".");
  return dot === -1 ? cleaned : cleaned.slice(0, dot + 1) + cleaned.slice(dot + 1).replace(/\./g, "");
}

/** Returns the number as 05XXXXXXXX, or null when it isn't a valid Saudi mobile. */
export function normalizeSaudiPhone(input: string): string | null {
  let digits = toWesternDigits(input).replace(/\D/g, "");
  if (digits.startsWith("00966")) digits = digits.slice(5);
  else if (digits.startsWith("966")) digits = digits.slice(3);
  // "+966 05xxxxxxxx": the leading 0 after the country code is a common slip.
  if (digits.startsWith("0")) digits = digits.slice(1);
  if (!/^5\d{8}$/.test(digits)) return null;
  return `0${digits}`;
}

export function isValidSaudiPhone(input: string): boolean {
  return normalizeSaudiPhone(input) !== null;
}

/** International digits-only form (9665XXXXXXXX) for wa.me links. Falls back
 * to the raw digits when the stored value isn't a recognizable Saudi mobile,
 * so an older non-standard number still produces a link instead of nothing. */
export function toWhatsAppDigits(input: string): string {
  const local = normalizeSaudiPhone(input);
  if (local) return `966${local.slice(1)}`;
  return toWesternDigits(input).replace(/\D/g, "");
}

/** One shared Arabic error message for every phone field. */
export const PHONE_ERROR_MESSAGE = "رقم الجوال غير صحيح. اكتب رقمًا سعوديًا يبدأ بـ 05 ومكوّنًا من 10 أرقام، مثل 0500000000.";
