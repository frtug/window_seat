import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { badgeLine, badgesFor, readBadge } from "./badge.ts";
import { BINGOS, bingoFor } from "./bingo.ts";
import { createRound, passMark, placeFor, scoreRound, starsFor } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import type { Catalog } from "./types.ts";
import { makeWin, readWin } from "./win.ts";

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

test("a badge needs every stage cleared, and badges from before the ship still work", () => {
  assert.equal(readBadge("3333333")?.title, "Perfect memory");
  assert.equal(readBadge("1111111")?.total, 7);
  const old = readBadge("333232")!;
  assert.equal(badgeLine(old), "All six stages cleared, 16 of 18 stars");
  assert.deepEqual(old.levels.map((l) => l.vehicle), ["bicycle", "scooter", "bus", "train", "bullet-train", "airplane"]);
  for (const code of ["", "33333", "33333333", "0333333", "3333334", "abcdefg", "333333\n"]) assert.equal(readBadge(code), undefined);
  assert.deepEqual(badgesFor(() => 2).map((b) => b.code), ["2222222", "222222"]);
  assert.deepEqual(badgesFor((l) => (l.vehicle === "ship" ? 0 : 3)).map((b) => b.code), ["333333"]);
  assert.deepEqual(badgesFor((l) => (l.vehicle === "bus" ? 0 : 3)), []);
});

test("every ride has its own bingo calls, and the next win gets another one", () => {
  for (const { vehicle } of LEVELS) {
    assert.ok(new Set(BINGOS[vehicle]).size === BINGOS[vehicle].length && BINGOS[vehicle].length >= 4);
    for (let turn = 0; turn < 9; turn++) assert.notEqual(bingoFor(vehicle, turn), bingoFor(vehicle, turn + 1));
  }
});

test("a shared win shows the real score, and made-up ones are refused", () => {
  for (const level of LEVELS) {
    const { questions } = createRound(catalog, level, 3);
    for (let correct = passMark(level); correct <= level.questionCount; correct++) {
      const win = makeWin(level, correct, 6);
      const score = scoreRound(questions, questions.map((q, n) => (n < correct ? q.passed : !q.passed)), level);
      assert.equal(win.points, score.points);
      assert.deepEqual(readWin(level.vehicle, win.path.split("/").at(-1)!), win);
    }
    for (const code of [`${passMark(level) - 1}-0`, `${level.questionCount + 1}-0`, "08-1", "8-9", "8", "8-1\n", ""]) assert.equal(readWin(level.vehicle, code), undefined);
  }
  assert.equal(readWin("rocket", "8-1"), undefined);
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
