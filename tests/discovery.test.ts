import test from "node:test";
import assert from "node:assert/strict";
import { benefits, getOfferStatus, type Benefit } from "../lib/benefits.ts";
import {
  createCollectionUrl, defaultFilters, filterBenefits, hasCompanion, parseDiscoveryUrl,
  writeDiscoveryUrl, type DiscoveryFilters,
} from "../lib/discovery.ts";

const now = "2026-12-03T14:00:00+09:00";
const ids = (items: readonly Benefit[]) => items.map(item => item.id);
function fixture(id: string, overrides: Partial<Benefit> = {}): Benefit {
  return {
    ...benefits[0], id, brand: id, category: "놀이공원", price: 20000,
    regions: ["경기"], location: "경기 과천", tags: ["방학"],
    companion: "동반 2명 동일 혜택", startDate: "2026-11-19", endDate: "2026-12-31",
    verification: "verified", featured: false, ...overrides,
  };
}

test("discovery counts distinguish usable, uncertain and expired offers", () => {
  assert.equal(filterBenefits(benefits, defaultFilters, now).length, 55);
  assert.equal(filterBenefits(benefits, { ...defaultFilters, status: "all" }, now).length, 83);
  assert.equal(filterBenefits(benefits, { ...defaultFilters, status: "uncertain" }, now).length, 5);
  assert.equal(filterBenefits(benefits, { ...defaultFilters, status: "expired" }, now).length, 23);
});

test("a shared collection displays the same IDs regardless of the recipient's bookmarks", () => {
  const chosen = ["everland", "seoulland"];
  const url = createCollectionUrl("https://afterbell.rhee.life/?view=saved&q=old&private=1#benefits", chosen, benefits);
  assert.deepEqual([...url.searchParams.keys()], ["list"]);
  assert.equal(url.hash, "");
  const parsed = parseDiscoveryUrl(url.searchParams, benefits);
  assert.equal(parsed.filters.quick, "all");
  assert.equal(parsed.filters.status, "all");
  const emptyRecipient = filterBenefits(benefits, parsed.filters, now, [], parsed.sharedIds);
  const otherRecipient = filterBenefits(benefits, parsed.filters, now, [benefits[0].id], parsed.sharedIds);
  assert.deepEqual(new Set(ids(emptyRecipient)), new Set(chosen));
  assert.deepEqual(ids(otherRecipient), ids(emptyRecipient));
  url.searchParams.set("view", "saved");
  assert.equal(parseDiscoveryUrl(url.searchParams, benefits).filters.quick, "all");
});

test("shared IDs are validated, deduplicated and bounded; an invalid collection remains empty", () => {
  const parsed = parseDiscoveryUrl(new URLSearchParams("list=everland,missing,everland,%20seoulland%20&offer=missing"), benefits);
  assert.deepEqual(parsed.sharedIds, ["everland", "seoulland"]);
  assert.equal(parsed.selectedId, null);
  const invalid = parseDiscoveryUrl(new URLSearchParams("list=missing&view=saved"), benefits);
  assert.deepEqual(invalid.sharedIds, []);
  assert.deepEqual(filterBenefits(benefits, invalid.filters, now, ["everland"], invalid.sharedIds), []);
  const many = Array.from({ length: 110 }, (_, index) => fixture(`offer-${index}`));
  const collection = createCollectionUrl("https://afterbell.rhee.life/", ["invalid", ...ids(many), ...ids(many)], many);
  assert.deepEqual(parseDiscoveryUrl(collection.searchParams, many).sharedIds, ids(many).slice(0, 100));
  assert.equal(createCollectionUrl("https://afterbell.rhee.life/", ["invalid"], benefits).search, "?list=");
});

test("filter URLs round-trip and remove obsolete state while preserving unrelated context", () => {
  const filters: DiscoveryFilters = {
    query: "에버랜드 친구", category: "놀이공원", region: "경기",
    quick: "friends", sort: "price", status: "available",
  };
  const url = writeDiscoveryUrl("https://afterbell.rhee.life/?utm_source=class&expired=1&list=old#benefits", filters, null, "everland");
  assert.equal(url.searchParams.get("utm_source"), "class");
  assert.equal(url.hash, "#benefits");
  assert.equal(url.searchParams.has("expired"), false);
  assert.equal(url.searchParams.has("list"), false);
  assert.deepEqual(parseDiscoveryUrl(url.searchParams, benefits), { filters, sharedIds: null, selectedId: "everland" });
  for (const sharedIds of [null, ["everland"]]) {
    const saved = { ...defaultFilters, quick: "saved" as const };
    const next = writeDiscoveryUrl(url, saved, sharedIds, null);
    assert.equal(next.searchParams.get("status"), "available");
    const restored = parseDiscoveryUrl(next.searchParams, benefits);
    assert.equal(restored.filters.status, "available");
    assert.equal(restored.filters.quick, sharedIds === null ? "saved" : "all");
  }
});

test("older shared links stay readable and invalid filters cannot create hidden state", () => {
  assert.equal(parseDiscoveryUrl(new URLSearchParams("expired=1"), benefits).filters.status, "all");
  assert.equal(parseDiscoveryUrl(new URLSearchParams("view=saved"), benefits).filters.status, "all");
  assert.equal(parseDiscoveryUrl(new URLSearchParams("view=saved&status=available"), benefits).filters.status, "available");
  const invalid = parseDiscoveryUrl(new URLSearchParams({ q: "가".repeat(250), category: "없는 분야", region: "없는 지역", view: "other", sort: "other", status: "other" }), benefits);
  assert.deepEqual(invalid.filters, { ...defaultFilters, query: "가".repeat(200) });
});

test("search, category, region, companions and availability compose without dropping national offers", () => {
  const items = [
    fixture("local"),
    fixture("national", { regions: ["전국"], location: "전국 매장" }),
    fixture("solo", { companion: "본인만 가능" }),
    fixture("other-category", { category: "영화" }),
    fixture("expired", { endDate: "2026-11-30" }),
    fixture("uncertain", { verification: "needs-check" }),
    fixture("other-query", { tags: ["여름"] }),
    fixture("upcoming", { startDate: "2026-12-20" }),
    fixture("other-region", { regions: ["부산"], location: "부산 해운대" }),
  ];
  const filters: DiscoveryFilters = { ...defaultFilters, query: "방학", category: "놀이공원", region: "경기", quick: "friends" };
  assert.deepEqual(ids(filterBenefits(items, filters, now)), ["local", "national"]);
  assert.deepEqual(ids(filterBenefits(items, { ...filters, quick: "saved" }, now, ["local", "other-region"])), ["local"]);
  assert.equal(hasCompanion(fixture("unknown", { companion: "동반인 할인 범위 매장 확인" })), false);
});

test("confirmed entry prices sort before unknown discount values without mutating source arrays", () => {
  const items = [
    fixture("coupon", { price: null, priceLabel: "5,000원 할인" }),
    fixture("paid", { price: 20000 }),
    fixture("free", { price: 0 }),
    fixture("percent", { price: null, priceLabel: "30% 할인" }),
  ];
  const original = ids(items);
  const sorted = filterBenefits(items, { ...defaultFilters, sort: "price" }, now);
  assert.deepEqual(ids(sorted).slice(0, 2), ["free", "paid"]);
  assert.ok(sorted.slice(2).every(item => item.price === null));
  assert.deepEqual(ids(items), original);
});

test("shared collections retain expired and uncertain evidence rather than presenting it as available", () => {
  const chosen = [benefits.find(offer => getOfferStatus(offer, now) === "expired")!, benefits.find(offer => getOfferStatus(offer, now) === "uncertain")!];
  const url = createCollectionUrl("https://afterbell.rhee.life/", ids(chosen), benefits);
  const parsed = parseDiscoveryUrl(url.searchParams, benefits);
  const received = filterBenefits(benefits, parsed.filters, now, [], parsed.sharedIds);
  assert.equal(received.length, 2);
  assert.deepEqual(new Set(received.map(offer => getOfferStatus(offer, now))), new Set(["expired", "uncertain"]));
});
