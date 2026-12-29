import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createRound, scoreRound } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import type { Catalog } from "./types.ts";

const catalog: Catalog = JSON.parse(readFileSync("public/assets/catalog.json", "utf8"));

for (const level of LEVELS) {
  test(`level ${level.id}: 2000 rides are all fair`, () => {
    for (let seed = 0; seed < 2000; seed++) {
      const { sightings, questions } = createRound(catalog, level, seed);
      const seen = new Map(sightings.map((s) => [s.item.id, s.variant.id]));
      assert.equal(seen.size, level.itemCount);
      assert.equal(new Set(questions.map((q) => q.item.id)).size, level.questionCount);
      assert.ok(sightings.every((s) => s.startsAt + level.crossSeconds <= level.rideSeconds));
      for (const q of questions) {
        assert.equal(q.passed, seen.get(q.item.id) === q.variant.id);
        if (!q.passed) assert.equal(q.seenAs, seen.get(q.item.id));
      }
    }
  });
}

test("the same seed gives the same ride", () => {
  assert.deepEqual(createRound(catalog, LEVELS[0], 42), createRound(catalog, LEVELS[0], 42));
});

test("scoring", () => {
  const { questions } = createRound(catalog, LEVELS[0], 7);
  const right = questions.map((q) => q.passed);
  assert.deepEqual(scoreRound(questions, right, LEVELS[0]), { correct: 10, perfect: true, points: 150 });
  assert.equal(scoreRound(questions, [!right[0], ...right.slice(1)], LEVELS[0]).points, 85);
  assert.equal(scoreRound(questions, [], LEVELS[0]).points, -50);
});

test("a catalog that is too small gives a clear error", () => {
  assert.throws(
    () => createRound({ ...catalog, items: catalog.items.slice(0, 5) }, LEVELS[0], 1),
    /needs more pictures/,
  );
});
