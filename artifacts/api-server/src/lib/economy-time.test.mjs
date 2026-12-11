import test from "node:test";
import assert from "node:assert/strict";
import { kyivDateKey, nextKyivResetAt, previousDateKey, refundableDailyCredits } from "./economy-time.mjs";

test("daily allowance date follows the Europe/Kyiv calendar, not a rolling 24-hour timer", () => {
  assert.equal(kyivDateKey(new Date("2026-12-11T21:30:00.000Z")), "2026-12-11");
  assert.equal(kyivDateKey(new Date("2026-12-11T22:30:00.000Z")), "2026-12-12");
});

test("next refresh is midnight Kyiv time during winter", () => {
  const reset = nextKyivResetAt(new Date("2026-12-11T12:00:00.000Z"));
  assert.equal(reset.toISOString(), "2026-12-11T22:00:00.000Z");
});

test("next refresh follows Kyiv daylight-saving offset in summer", () => {
  const reset = nextKyivResetAt(new Date("2026-07-11T12:00:00.000Z"));
  assert.equal(reset.toISOString(), "2026-07-11T21:00:00.000Z");
});


test("previous calendar date handles month and year boundaries", () => {
  assert.equal(previousDateKey("2026-01-01"), "2025-12-31");
  assert.equal(previousDateKey("2026-03-01"), "2026-02-28");
  assert.equal(previousDateKey("2024-03-01"), "2024-02-29");
});


test("failed generations restore daily credits only within the original Kyiv day", () => {
  assert.equal(refundableDailyCredits("2026-12-11", "2026-12-11", 3, 2), 3);
  assert.equal(refundableDailyCredits("2026-12-11", "2026-12-11", 3, 9), 1);
  assert.equal(refundableDailyCredits("2026-12-11", "2026-12-11", 3, 10), 0);
  assert.equal(refundableDailyCredits("2026-12-12", "2026-12-11", 3, 2), 0);
  assert.equal(refundableDailyCredits("2026-12-11", null, 3, 2), 0);
  assert.equal(refundableDailyCredits("2026-12-11", "2026-12-11", -2, 2), 0);
});
