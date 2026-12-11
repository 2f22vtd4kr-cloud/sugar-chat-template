import test from "node:test";
import assert from "node:assert/strict";
import { kyivDateKey, nextKyivResetAt } from "./economy-time.mjs";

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
