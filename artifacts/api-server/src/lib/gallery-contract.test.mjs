import test from "node:test";
import assert from "node:assert/strict";
import {
  GALLERY_COMPANION_ID,
  GALLERY_IMAGE_IDS,
  GALLERY_PRICE_STARS,
  isGalleryImageId,
  isValidGalleryInvoice,
  canDeliverGalleryOriginal,
  isMonthlyVipActive,
  galleryPaymentDecision,
} from "./gallery-contract.mjs";

const now = new Date("2026-12-09T12:00:00.000Z");

test("Vivienne has exactly four stable gallery image IDs", () => {
  assert.equal(GALLERY_COMPANION_ID, "vivienne-sterling");
  assert.deepEqual([...GALLERY_IMAGE_IDS], ["portrait-01", "portrait-02", "portrait-03", "portrait-04"]);
  assert.equal(GALLERY_PRICE_STARS, 49);
});

test("only a valid 49-XTR Vivienne gallery invoice passes validation", () => {
  assert.equal(isValidGalleryInvoice("gallery:v1:vivienne-sterling:portrait-01", 49, "XTR"), true);
  assert.equal(isValidGalleryInvoice("gallery:v1:other:portrait-01", 49, "XTR"), false);
  assert.equal(isValidGalleryInvoice("gallery:v1:vivienne-sterling:portrait-99", 49, "XTR"), false);
  assert.equal(isValidGalleryInvoice("gallery:v2:vivienne-sterling:portrait-01", 49, "XTR"), false);
  assert.equal(isValidGalleryInvoice("gallery:v1:vivienne-sterling:portrait-01", 48, "XTR"), false);
  assert.equal(isValidGalleryInvoice("gallery:v1:vivienne-sterling:portrait-01", 49, "USD"), false);
  assert.equal(isGalleryImageId("portrait-04"), true);
  assert.equal(isGalleryImageId("portrait-05"), false);
});

test("anonymous and unpaid users cannot retrieve originals", () => {
  assert.equal(canDeliverGalleryOriginal({ authenticated: false, hasVip: true, hasImageEntitlement: true }), false);
  assert.equal(canDeliverGalleryOriginal({ authenticated: true, hasVip: false, hasImageEntitlement: false }), false);
  assert.equal(canDeliverGalleryOriginal({ authenticated: true, hasVip: false, hasImageEntitlement: true }), true);
  assert.equal(canDeliverGalleryOriginal({ authenticated: true, hasVip: true, hasImageEntitlement: false }), true);
});

test("Monthly VIP respects start time, expiry, and active status", () => {
  assert.equal(isMonthlyVipActive({ status: "active", startsAt: "2026-12-09T12:00:00.000Z", expiresAt: "2027-01-08T12:00:00.000Z" }, now), true);
  assert.equal(isMonthlyVipActive({ status: "active", startsAt: "2026-12-10T12:00:00.000Z", expiresAt: "2027-01-09T12:00:00.000Z" }, now), false);
  assert.equal(isMonthlyVipActive({ status: "active", startsAt: "2026-11-09T12:00:00.000Z", expiresAt: "2026-12-08T12:00:00.000Z" }, now), false);
  assert.equal(isMonthlyVipActive({ status: "refunded", startsAt: "2026-12-01T12:00:00.000Z", expiresAt: "2027-01-01T12:00:00.000Z" }, now), false);
});

test("successful payment retries are idempotent and duplicate charges are refundable", () => {
  assert.equal(galleryPaymentDecision(null, "charge-1"), "grant");
  assert.equal(galleryPaymentDecision("charge-1", "charge-1"), "already-processed");
  assert.equal(galleryPaymentDecision("charge-1", "charge-2"), "refund-duplicate");
});
