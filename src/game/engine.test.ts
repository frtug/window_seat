import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBadge } from "./badge.ts";
import { createRound, passMark, placeFor, scoreRound, starsFor } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import type { Catalog } from "./types.ts";

const catalog: Catalog = JSON.parse(readFileSync("public/assets/catalog.json", "utf8"));

for (const level of LEVELS) {
  test(`level ${level.id}: only shows things that belong in ${level.scene}`, () => {
    const { scene, items } = placeFor(catalog, level);
    assert.equal(items.length, scene.items?.length, "an item in the scene is missing from the catalog");
  });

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

test("every level is faster than the one before", () => {
  LEVELS.slice(1).forEach((level, n) => {
    const before = LEVELS[n]!;
    assert.ok(level.kmh > before.kmh && level.crossSeconds < before.crossSeconds);
    assert.ok(level.itemCount >= before.itemCount);
  });
});

test("stars", () => {
  for (const level of LEVELS) {
    assert.equal(starsFor(level, level.questionCount), 3);
    assert.equal(starsFor(level, level.questionCount - 1), 2);
    assert.equal(starsFor(level, passMark(level)), 1);
    assert.equal(starsFor(level, passMark(level) - 1), 0);
  }
});

test("a badge needs every stage cleared", () => {
  assert.equal(readBadge("333333")?.title, "Perfect memory");
  assert.equal(readBadge("111111")?.total, 6);
  for (const code of ["", "33333", "3333333", "033333", "333334", "abcdef", "33333\n"]) assert.equal(readBadge(code), undefined);
});

test("the same seed gives the same ride", () => {
  assert.deepEqual(createRound(catalog, LEVELS[0], 42), createRound(catalog, LEVELS[0], 42));
});

test("scoring", () => {
  const train = LEVELS.find((l) => l.vehicle === "train")!;
  const { questions } = createRound(catalog, train, 7);
  const right = questions.map((q) => q.passed);
  assert.deepEqual(scoreRound(questions, right, train), { correct: 10, perfect: true, points: 150 });
  assert.equal(scoreRound(questions, [!right[0], ...right.slice(1)], train).points, 85);
  assert.equal(scoreRound(questions, [], train).points, -50);
  assert.equal(passMark(train), 7);
});

test("a catalog that is too small gives a clear error", () => {
  assert.throws(
    () => createRound({ ...catalog, items: catalog.items.slice(0, 5) }, LEVELS[0], 1),
    /needs more pictures/,
  );
});
