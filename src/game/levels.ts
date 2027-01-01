import type { Level } from "./types";

const points = { right: 10, wrong: -5, perfect: 50 };

/** Slowest seat first. Add a level by adding an entry here and a scene with the same name in art/. */
export const LEVELS: [Level, ...Level[]] = [
  {
    id: 1, vehicle: "bicycle", name: "Bicycle", place: "Kerala backwaters", kmh: 18, scene: "backwaters",
    rideSeconds: 30, crossSeconds: 5, itemCount: 8, questionCount: 8, realAnswers: [3, 5], colorSwaps: 2, points,
  },
  {
    id: 2, vehicle: "scooter", name: "Scooter", place: "Jaipur, the pink city", kmh: 45, scene: "pink-city",
    rideSeconds: 30, crossSeconds: 4.3, itemCount: 10, questionCount: 9, realAnswers: [3, 5], colorSwaps: 3, points,
  },
  {
    id: 3, vehicle: "ship", name: "Ship", place: "Fjords of Norway", kmh: 50, scene: "fjord",
    rideSeconds: 30, crossSeconds: 4, itemCount: 10, questionCount: 9, realAnswers: [3, 5], colorSwaps: 3, points,
  },
  {
    id: 4, vehicle: "bus", name: "Bus", place: "Mumbai seafront", kmh: 60, scene: "seafront",
    rideSeconds: 30, crossSeconds: 3.8, itemCount: 11, questionCount: 10, realAnswers: [4, 6], colorSwaps: 3, points,
  },
  {
    id: 5, vehicle: "train", name: "Train", place: "Farm country", kmh: 110, scene: "countryside",
    rideSeconds: 30, crossSeconds: 3.3, itemCount: 12, questionCount: 10, realAnswers: [4, 6], colorSwaps: 3, points,
  },
  {
    id: 6, vehicle: "bullet-train", name: "Bullet train", place: "Mount Fuji, Japan", kmh: 320, scene: "fuji",
    rideSeconds: 30, crossSeconds: 2.5, itemCount: 14, questionCount: 12, realAnswers: [4, 6], colorSwaps: 4, points,
  },
  {
    id: 7, vehicle: "airplane", name: "Airplane", place: "Low over the islands", kmh: 850, scene: "islands",
    rideSeconds: 30, crossSeconds: 2, itemCount: 16, questionCount: 12, realAnswers: [4, 6], colorSwaps: 5, points,
  },
];
