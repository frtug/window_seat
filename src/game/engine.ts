// The rules of the game. No React, no browser: this can also run on a server,
// so an online race can give both players the same seed and check their answers.
import type { Catalog, Level, Question, Round, Score, Sighting } from "./types";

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

export function createRound(catalog: Catalog, level: Level, seed: number): Round {
  const random = seededRandom(seed);
  const [min, max] = level.realAnswers;
  const realCount = min + Math.floor(random() * (max - min + 1));
  const neverCount = level.questionCount - realCount - level.colorSwaps;

  const items = shuffle(catalog.items, random);
  const passing = items.slice(0, level.itemCount);
  const neverPassed = items.slice(level.itemCount, level.itemCount + neverCount);

  const gap = (level.rideSeconds - level.crossSeconds - 0.6) / Math.max(1, level.itemCount - 1);
  const sightings: Sighting[] = passing.map((item, n) => ({
    item,
    variant: pick(item.variants, random),
    startsAt: 0.3 + n * gap,
    offset: random(),
  }));

  const pool = shuffle(sightings, random);
  const swapped = pool.filter((s) => s.item.variants.length > 1).slice(0, level.colorSwaps);
  const real = pool.filter((s) => !swapped.includes(s)).slice(0, realCount);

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
      `Level ${level.id} needs more pictures: the catalog has ${catalog.items.length} items. ` +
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
