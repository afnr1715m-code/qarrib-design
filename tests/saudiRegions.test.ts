import { test } from "node:test";
import assert from "node:assert/strict";
import { SAUDI_REGIONS, LEGACY_REGION_NAMED_CITIES } from "../src/data/saudiRegions.ts";

test("covers all 13 administrative regions", () => {
  assert.equal(SAUDI_REGIONS.length, 13);
});

test("city ids and names are unique", () => {
  const cities = SAUDI_REGIONS.flatMap((r) => r.cities);
  assert.equal(new Set(cities.map((c) => c.id)).size, cities.length);
  assert.equal(new Set(cities.map((c) => c.name)).size, cities.length);
});

test("every city already in the database keeps its exact id and name", () => {
  const existing: Record<string, string> = {
    riyadh: "الرياض", jeddah: "جدة", dammam: "الدمام", khobar: "الخبر", makkah: "مكة المكرمة",
    madinah: "المدينة المنورة", taif: "الطائف", abha: "أبها", ahsa: "الأحساء", tabuk: "تبوك",
    hail: "حائل", najran: "نجران", jazan: "جازان", yanbu: "ينبع", aljbyl: "الجبيل",
  };
  const byId = new Map(SAUDI_REGIONS.flatMap((r) => r.cities).map((c) => [c.id, c.name]));
  for (const [id, name] of Object.entries(existing)) assert.equal(byId.get(id), name, id);
});

test("region names are not listed as cities (except the legacy row kept as-is)", () => {
  const cityNames = new Set(SAUDI_REGIONS.flatMap((r) => r.cities.map((c) => c.name)));
  assert.equal(cityNames.has("القصيم"), false);
  assert.ok("القصيم" in LEGACY_REGION_NAMED_CITIES);
  assert.ok(cityNames.has("بريدة"));
});
