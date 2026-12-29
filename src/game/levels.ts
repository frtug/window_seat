import type { Level } from "./types";

/** Add a level by adding an entry here. */
export const LEVELS: [Level, ...Level[]] = [
  {
    id: 1,
    scene: "countryside",
    rideSeconds: 30,
    crossSeconds: 3.7,
    itemCount: 12,
    questionCount: 10,
    realAnswers: [4, 6],
    colorSwaps: 3,
    points: { right: 10, wrong: -5, perfect: 50 },
  },
];
