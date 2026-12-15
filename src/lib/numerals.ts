const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** Converts Western digits in any displayed text to Arabic-Indic numerals (٠١٢٣٤٥٦٧٨٩). Use for display only — never on values fed back into <input>, dates sent elsewhere, or anything parsed as a number later. */
export function arNum(value: number | string): string {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_DIGITS[Number(d)]);
}

/** Formats an ISO date ("2026-11-20") as "٢٠ نوفمبر ٢٠٢٦" with Arabic-Indic digits. */
export function arDate(isoDate: string): string {
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return arNum(isoDate);
  return arNum(d.toLocaleDateString("ar-SA-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric" }));
}
