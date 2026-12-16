import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeArabic, textMatches } from "../src/lib/arabic.ts";

const pairs: [string, string][] = [
  ["إطار", "اطار"],
  ["إطارات", "اطارات"],
  ["أحذية", "احذية"],
  ["إكسسوارات", "اكسسوارات"],
  ["قَهْوَة", "قهوة"],
  ["آيس كريم", "ايس كريم"],
  ["ٱلعود", "العود"],
  ["مـــعـــمـــول", "معمول"],
  ["حلويات منزلية", "حلويات منزليه"],
  ["مستشفى", "مستشفي"],
];

for (const [a, b] of pairs) {
  test(`"${a}" and "${b}" normalize to the same text`, () => {
    assert.equal(normalizeArabic(a), normalizeArabic(b));
  });
}

test("extra and mixed whitespace is collapsed and trimmed", () => {
  assert.equal(normalizeArabic("  اطار \t  كلاسيك  "), "اطار كلاسيك");
});

test("the real product matches every spelling of its keyword", () => {
  for (const q of ["إطار", "اطار", "أطار", "إطَار", "  اطار  ", "اطا", "كلاسيك إطار"]) {
    assert.ok(textMatches(q, "اطار كلاسيك", "اطار سيارة كلاسيك"), q);
  }
});

test("unrelated words do not match", () => {
  assert.equal(textMatches("قهوة", "اطار كلاسيك"), false);
});

test("empty query matches everything", () => {
  assert.ok(textMatches("   ", "أي نص"));
});

test("original text is not altered by matching", () => {
  const original = "إطار كلاسيك";
  textMatches("اطار", original);
  assert.equal(original, "إطار كلاسيك");
});
