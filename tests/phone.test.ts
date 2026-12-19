import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSaudiPhone, isValidSaudiPhone, toWhatsAppDigits, toWesternDigits } from "../src/lib/phone.ts";

const valid = [
  "0500000000",
  "٠٥٠٠٠٠٠٠٠٠",
  "۰۵۰۰۰۰۰۰۰۰",
  "+966500000000",
  "966500000000",
  "00966500000000",
  "500000000",
  "050 000 0000",
  "050-000-0000",
  "+966 50 000 0000",
  "+966 0500000000",
  "٠٥٠-٠٠٠-٠٠٠٠",
  "(050) 000 0000",
];
for (const input of valid) {
  test(`accepts ${input}`, () => {
    assert.equal(normalizeSaudiPhone(input), "0500000000");
  });
}

const invalid = ["", "05", "050000000", "05000000000", "0400000000", "0112345678", "+971500000000", "abc", "96650000000"];
for (const input of invalid) {
  test(`rejects "${input}"`, () => {
    assert.equal(isValidSaudiPhone(input), false);
  });
}

test("existing stored number stays in the same format", () => {
  assert.equal(normalizeSaudiPhone("0573033032"), "0573033032");
});

test("WhatsApp link digits never double the country code", () => {
  assert.equal(toWhatsAppDigits("0573033032"), "966573033032");
  assert.equal(toWhatsAppDigits("+966573033032"), "966573033032");
  assert.equal(toWhatsAppDigits("966 0573033032"), "966573033032");
  assert.equal(toWhatsAppDigits("٠٥٧٣٠٣٣٠٣٢"), "966573033032");
});

test("converts Arabic-Indic and Persian digits", () => {
  assert.equal(toWesternDigits("٠١٢٣٤٥٦٧٨٩"), "0123456789");
  assert.equal(toWesternDigits("۰۱۲۳۴۵۶۷۸۹"), "0123456789");
});

import { toPriceInput } from "../src/lib/phone.ts";
test("price inputs accept Arabic digits and decimal mark", () => {
  assert.equal(toPriceInput("١٥"), "15");
  assert.equal(toPriceInput("۲۰۰"), "200");
  assert.equal(toPriceInput("١٥٫٥"), "15.5");
  assert.equal(toPriceInput("15.5.5"), "15.55");
  assert.equal(toPriceInput("85 ر.س"), "85.");
  assert.equal(toPriceInput("abc"), "");
});
