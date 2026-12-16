import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExploreParams, buildExploreParams, DEFAULT_EXPLORE_STATE } from "../src/lib/exploreParams.ts";

test("round-trips every filter through the URL", () => {
  const state = {
    mode: "projects" as const,
    query: "اطار",
    category: "food-drinks",
    city: "ينبع",
    delivery: "pickup" as const,
    priceMin: 50,
    priceMax: 300,
    sort: "most-visited" as const,
  };
  const url = buildExploreParams(state);
  assert.deepEqual(parseExploreParams(new URLSearchParams(url.toString())), state);
});

test("defaults are left out of the URL", () => {
  assert.equal(buildExploreParams(DEFAULT_EXPLORE_STATE).toString(), "");
});

test("invalid values fall back to defaults", () => {
  const s = parseExploreParams(new URLSearchParams("mode=x&sort=y&delivery=z&min=-5&max=abc"));
  assert.equal(s.mode, "products");
  assert.equal(s.sort, "newest");
  assert.equal(s.delivery, "all");
  assert.equal(s.priceMin, null);
  assert.equal(s.priceMax, null);
});

test("a reversed price range is swapped", () => {
  const s = parseExploreParams(new URLSearchParams("min=300&max=50"));
  assert.equal(s.priceMin, 50);
  assert.equal(s.priceMax, 300);
});

test("Arabic-Indic digits in prices are accepted", () => {
  assert.equal(parseExploreParams(new URLSearchParams("min=٥٠")).priceMin, 50);
});

test("unknown category or city is ignored once the lists are known", () => {
  const params = new URLSearchParams("category=nope&city=Atlantis");
  const s = parseExploreParams(params, (id) => id === "food-drinks", (c) => c === "جدة");
  assert.equal(s.category, "all");
  assert.equal(s.city, "all");
  // ...but kept while the lists are still loading, so a shared link isn't lost.
  const loading = parseExploreParams(params);
  assert.equal(loading.category, "nope");
});

test("home-page search link (query + city) is understood", () => {
  const s = parseExploreParams(new URLSearchParams("query=قهوة&city=الرياض"));
  assert.equal(s.query, "قهوة");
  assert.equal(s.city, "الرياض");
});
