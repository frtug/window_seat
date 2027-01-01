export type Lane = "sky" | "mid" | "near";

export interface Variant {
  id: string; // the color, e.g. "red"
  label: string; // e.g. "Red bicycle"
  src: string;
}

/** Sizes are in stage units: the window is always 500 units tall. */
export interface Item {
  id: string;
  lane: Lane;
  width: number;
  height: number;
  baseline: number; // how far the picture reaches below the ground line
  variants: Variant[];
}

export interface SceneLayer {
  src: string;
  width: number; // width of one repeating tile
  speed: number; // 0 = still, 1 = as fast as the items
  front: boolean; // drawn in front of the items
}

export interface Scene {
  id: string;
  items?: string[]; // ids of the items that belong here; left out = every item
  layers: SceneLayer[];
}

export interface Catalog {
  version: 1;
  items: Item[];
  scenes: Scene[];
}

export type Vehicle = "bicycle" | "scooter" | "ship" | "bus" | "train" | "bullet-train" | "airplane";

export interface Level {
  id: number;
  vehicle: Vehicle; // also the address: /ride/bicycle
  name: string;
  place: string;
  kmh: number;
  scene: string;
  rideSeconds: number;
  crossSeconds: number; // how long one item stays in view
  itemCount: number;
  questionCount: number;
  realAnswers: [min: number, max: number]; // questions where the answer is Yes
  colorSwaps: number; // fakes that did pass, in another color
  points: { right: number; wrong: number; perfect: number };
}

export interface Sighting {
  item: Item;
  variant: Variant;
  startsAt: number; // seconds into the ride
  offset: number; // 0..1, nudges the item up or down in its lane
}

export interface Question {
  item: Item;
  variant: Variant;
  passed: boolean;
  passedAt?: number;
  seenAs?: string; // the real color, for color swaps
}

export interface Round {
  seed: number;
  sightings: Sighting[];
  questions: Question[];
}

export interface Score {
  correct: number;
  points: number;
  perfect: boolean;
}
