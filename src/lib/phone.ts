/** A Saudi mobile number, typed in local (05xxxxxxxx) or international
 * (+9665xxxxxxxx / 9665xxxxxxxx) format — anything else (wrong digit count,
 * a landline, a non-Saudi number) is rejected. */
export function isValidSaudiPhone(input: string): boolean {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("966")) return /^9665\d{8}$/.test(digits);
  if (digits.startsWith("0")) return /^05\d{8}$/.test(digits);
  return /^5\d{8}$/.test(digits);
}
