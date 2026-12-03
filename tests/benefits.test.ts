import test from "node:test";
import assert from "node:assert/strict";
import { benefits, categories, getOfferStatus, daysBetween, todayKST, type Benefit } from "../lib/benefits.ts";
const fixture = { startDate: "2026-11-19", endDate: "2026-12-06", verification: "verified" } as Benefit;
test("KST midnight controls the deadline, inclusive through the final day", () => {
 assert.equal(todayKST("2026-12-06T15:00:00Z"), "2026-12-07");
 assert.equal(getOfferStatus(fixture,"2026-12-06T14:59:59Z"), "ending");
 assert.equal(getOfferStatus(fixture,"2026-12-06T15:00:00Z"), "expired");
 assert.equal(getOfferStatus(fixture,"2026-12-02T00:00:00Z"), "active");
});
test("future and unverified offers cannot appear as active", () => {
 assert.equal(getOfferStatus(fixture,"2026-11-17T00:00:00Z"), "upcoming");
 assert.equal(getOfferStatus({...fixture, verification:"needs-check"},"2026-12-03T00:00:00Z"), "uncertain");
 assert.equal(getOfferStatus({...fixture, endDate:null},"2026-12-03T00:00:00Z"), "uncertain");
});
test("graduation D-day uses Korea calendar days", () => {
 assert.equal(daysBetween("2026-12-03","2027-01-08"),36);
 assert.equal(daysBetween("2027-01-08","2027-01-08"),0);
});
test("every published offer has evidence and coherent dates", () => {
 assert.ok(benefits.length >= 30,"Publish the researched dataset before release");
 assert.equal(new Set(benefits.map(b=>b.id)).size,benefits.length,"IDs must be unique");
 for (const b of benefits) {
  assert.ok(b.brand && b.title && b.summary && b.eligibility && b.howTo, b.id);
  assert.ok(categories.includes(b.category), b.id + " category");
  assert.match(b.sourceUrl,/^https?:\/\//,b.id + " source");
  assert.ok(["official","news","reference"].includes(b.sourceType),b.id);
  assert.ok(b.regions.length > 0,b.id);
  for(const date of [b.startDate,b.endDate,b.verifiedAt,b.bookingUntil,b.travelUntil].filter(Boolean)) {
   assert.match(date!,/^\d{4}-\d{2}-\d{2}$/,b.id);
   assert.ok(Number.isFinite(Date.parse(date!)),b.id);
  }
  if(b.startDate && b.endDate) assert.ok(b.startDate<=b.endDate,b.id + " date order");
  if(b.price !== null) assert.ok(b.price>=0 && Number.isFinite(b.price),b.id);
  if(b.verification === "verified") assert.ok(b.endDate,b.id + " verified deadline");
 }
});
