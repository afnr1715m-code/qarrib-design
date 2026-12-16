/** Arabic text normalization for search only, never for display or
 * storage: the original text stays exactly as typed. Both sides of a
 * comparison (the query and the searched text) go through the same function,
 * so "إطار" and "اطار" and "قَهْوَة" and "قهوة" all match each other.
 *
 * This module has no imports so it can be unit-tested directly with Node. */

// Tashkeel (harakat, tanween, shadda, sukun, dagger alef, Quranic marks) and tatweel.
const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;
const ALEF_VARIANTS = /[آأإٱٲٳ]/g; // آ أ إ ٱ ...
const WHITESPACE = /\s+/g;

export function normalizeArabic(input: string): string {
  return input
    .normalize("NFKC")
    .replace(DIACRITICS, "")
    .replace(ALEF_VARIANTS, "ا") // → ا
    .replace(/ى/g, "ي") // ى → ي
    .replace(/ة/g, "ه") // ة → ه
    .replace(/ؤ/g, "و") // ؤ → و
    .replace(/ئ/g, "ي") // ئ → ي
    .replace(/[ی]/g, "ي") // Persian ی → ي
    .replace(/[ک]/g, "ك") // Persian ک → ك
    .toLowerCase()
    .replace(WHITESPACE, " ")
    .trim();
}

/** True when every word of the query appears (as a substring) somewhere in
 * the haystack, so "اطار كلاسيك" and "كلاسيك اطار" both match, and so does a
 * partial word like "اطا". Both arguments must already be normalized. */
export function matchesNormalized(haystack: string, normalizedQuery: string): boolean {
  if (!normalizedQuery) return true;
  for (const word of normalizedQuery.split(" ")) {
    if (word && !haystack.includes(word)) return false;
  }
  return true;
}

/** Convenience: normalize the query and test it against raw texts. */
export function textMatches(query: string, ...texts: (string | undefined | null)[]): boolean {
  const q = normalizeArabic(query);
  if (!q) return true;
  return matchesNormalized(normalizeArabic(texts.filter(Boolean).join(" ")), q);
}
