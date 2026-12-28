import test from "node:test";
import assert from "node:assert/strict";
import { durationRows, initialMonthsFrom, lowestMonthlyCents } from "../src/lib/duration-offers";
import type { ProductOffer } from "../src/lib/pricing";

const now = new Date("2026-12-28T12:00:00Z");
const product: ProductOffer = {
  code: "legal_unit", vatBps: 2200, additionalDiscountBps: 1000, additionalDiscountEnabled: true, newActivationDiscountBps: 1000, newActivationDiscountEnabled: true,
  offerValidUntil: "2026-12-31T21:59:59.000Z", termsRevision: "t", version: "v", smart3x24Active: false, smart6x24Active: false,
  onlineDiscountEnabled: true, onlineDiscountBps: 500, includedOpenings: 0,
  paymentSettings: { cardProcessor: "stripe", cardProcessorTestMode: false, paypalEnabled: false, paypalTestMode: false, bankTransferEnabled: true },
  addons: [],
  tiers: [
    { months: 3, listCents: 21000, offerCents: null, newActivation: false, additionalDomiciliation: true },
    { months: 12, listCents: 66000, offerCents: 55000, newActivation: true, additionalDomiciliation: true },
    { months: 48, listCents: 168000, offerCents: 130000, newActivation: false, additionalDomiciliation: true },
  ],
};

test("durationRows: first period for a new customer activating online, renewal at the full offer", () => {
  const row = durationRows(product, now).find(r => r.months === 12)!;
  assert.equal(row.firstCents, 47025);
  assert.equal(row.renewalCents, 55000);
  assert.equal(row.renewalMonthlyCents, 4583);
  assert.equal(row.struckCents, 66000);
  assert.equal(row.recommended, true);
});

test("durationRows: a tier without an offer has nothing struck through and keeps only the online discount", () => {
  const row = durationRows(product, now).find(r => r.months === 3)!;
  assert.equal(row.struckCents, null);
  assert.equal(row.firstCents, 19950);
  assert.equal(row.recommended, false);
});

test("durationRows: once the offer has expired the standard rate applies", () => {
  const row = durationRows(product, new Date("2027-01-02T12:00:00Z")).find(r => r.months === 12)!;
  assert.equal(row.renewalCents, 66000);
  assert.equal(row.struckCents, null);
  assert.equal(row.firstCents, 62700);
});

test("lowestMonthlyCents: recurring price of the cheapest duration, one-off discounts left out", () => {
  assert.deepEqual(lowestMonthlyCents(product, now), { cents: 2708, months: 48 });
});

test("initialMonthsFrom: only a duration on sale is accepted from the address bar", () => {
  assert.equal(initialMonthsFrom("48", product), 48);
  for (const bad of ["7", "", undefined, "12abc", ["12", "48"]]) assert.equal(initialMonthsFrom(bad, product), undefined);
});
