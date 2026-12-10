import test from "node:test";
import assert from "node:assert/strict";
import { TAROT_CARDS, TAROT_TOPICS, drawCards } from "./cards.ts";

test("Tidewake contains all 22 unique Major Arcana in order", () => {
  assert.equal(TAROT_CARDS.length, 22);
  assert.deepEqual(TAROT_CARDS.map((card) => card.number), Array.from({ length: 22 }, (_, index) => index));
  assert.equal(new Set(TAROT_CARDS.map((card) => card.slug)).size, 22);
  assert.equal(new Set(TAROT_CARDS.map((card) => card.name)).size, 22);
});

test("The Kraken is Major Arcana XV with upright, reversed and reflection copy", () => {
  const kraken = TAROT_CARDS.find((card) => card.slug === "kraken");
  assert.ok(kraken);
  assert.equal(kraken.number, 15);
  assert.equal(kraken.name, "The Kraken");
  assert.ok(kraken.meaningUpright.length > 40);
  assert.ok(kraken.meaningReversed.length > 40);
  assert.ok(kraken.romanticFlavor.length > 40);
  assert.ok(kraken.symbolism.length > 40);
  assert.ok(kraken.reflection.length > 10);
});

test("three- and five-card spreads have unique cards and correct positions", () => {
  const three = drawCards(3);
  const five = drawCards(5);
  assert.equal(three.length, 3);
  assert.equal(five.length, 5);
  assert.equal(new Set(three.map((card) => card.slug)).size, 3);
  assert.equal(new Set(five.map((card) => card.slug)).size, 5);
  assert.deepEqual(three.map((card) => card.position), ["Past", "Present", "Next"]);
  assert.deepEqual(five.map((card) => card.position), ["Foundation", "Challenge", "Hidden influence", "Advice", "Outcome"]);
  for (const card of [...three, ...five]) assert.equal(typeof card.reversed, "boolean");
});

test("all reading topics have unique IDs", () => {
  assert.equal(TAROT_TOPICS.length, 10);
  assert.equal(new Set(TAROT_TOPICS.map((topic) => topic.id)).size, 10);
});
