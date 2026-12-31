// The rules of the game. No React, no browser: this can also run on a server,
// so an online race can give both players the same seed and check their answers.
import type { Catalog, Item, Level, Question, Round, Scene, Score, Sighting } from "./types";

type Random = () => number;

/** Same seed, same numbers (mulberry32). */
export function seededRandom(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const newSeed = () => Math.floor(Math.random() * 2 ** 32);

function pick<T>(list: readonly T[], random: Random): T {
  const value = list[Math.floor(random() * list.length)];
  if (value === undefined) throw new Error("Cannot pick from an empty list");
  return value;
}

function shuffle<T>(list: readonly T[], random: Random): T[] {
  const keyed = list.map((value) => ({ value, key: random() }));
  return keyed.sort((a, b) => a.key - b.key).map(({ value }) => value);
}

/** The scenery of a level, and only the items that belong in that place. */
export function placeFor(catalog: Catalog, level: Level): { scene: Scene; items: Item[] } {
  const scene = catalog.scenes.find((s) => s.id === level.scene);
  if (!scene) throw new Error(`The catalog has no scene called "${level.scene}"`);
  const { items } = scene;
  return { scene, items: items ? catalog.items.filter((item) => items.includes(item.id)) : catalog.items };
}

/** Right answers needed to open the next level: 70%. */
export const passMark = (level: Level) => Math.ceil(level.questionCount * 0.7);

/** 1 star clears the stage, 2 stars need 85%, 3 stars need every answer right. */
export function starsFor(level: Level, correct: number): 0 | 1 | 2 | 3 {
  if (correct >= level.questionCount) return 3;
  if (correct >= Math.ceil(level.questionCount * 0.85)) return 2;
  return correct >= passMark(level) ? 1 : 0;
}

export function createRound(catalog: Catalog, level: Level, seed: number): Round {
  const random = seededRandom(seed);
  const [min, max] = level.realAnswers;
  const realCount = min + Math.floor(random() * (max - min + 1));
  const neverCount = level.questionCount - realCount - level.colorSwaps;

  const pool = placeFor(catalog, level).items;
  const items = shuffle(pool, random);
  const passing = items.slice(0, level.itemCount);
  const neverPassed = items.slice(level.itemCount, level.itemCount + neverCount);

  const gap = (level.rideSeconds - level.crossSeconds - 0.6) / Math.max(1, level.itemCount - 1);
  const sightings: Sighting[] = passing.map((item, n) => ({
    item,
    variant: pick(item.variants, random),
    startsAt: 0.3 + n * gap,
    offset: random(),
  }));

  const seen = shuffle(sightings, random);
  const swapped = seen.filter((s) => s.item.variants.length > 1).slice(0, level.colorSwaps);
  const real = seen.filter((s) => !swapped.includes(s)).slice(0, realCount);

  const questions: Question[] = [
    ...real.map(({ item, variant, startsAt }) => ({
      item,
      variant,
      passed: true,
      passedAt: startsAt + level.crossSeconds / 2,
    })),
    ...swapped.map(({ item, variant }) => ({
      item,
      variant: pick(item.variants.filter((v) => v.id !== variant.id), random),
      passed: false,
      seenAs: variant.id,
    })),
    ...neverPassed.map((item) => ({ item, variant: pick(item.variants, random), passed: false })),
  ];

  if (passing.length < level.itemCount || questions.length < level.questionCount) {
    throw new Error(
      `Level ${level.id} needs more pictures: "${level.scene}" has ${pool.length} items. ` +
        `Add items, or give more of them a second color.`,
    );
  }
  return { seed, sightings, questions: shuffle(questions, random) };
}

export function scoreRound(questions: Question[], answers: (boolean | undefined)[], level: Level): Score {
  const correct = questions.filter((q, n) => answers[n] === q.passed).length;
  const perfect = correct === questions.length;
  const { right, wrong, perfect: bonus } = level.points;
  return {
    correct,
    perfect,
    points: correct * right + (questions.length - correct) * wrong + (perfect ? bonus : 0),
  };
}
