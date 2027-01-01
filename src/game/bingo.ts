import type { Vehicle } from "./types";

/** What we shout when somebody wins, to match the ride. */
export const BINGOS: Record<Vehicle, [string, ...string[]]> = {
  bicycle: ["Backwater bingo!", "Palm tree bingo!", "Roadside bingo!", "Coconut bingo!"],
  scooter: ["Roadside bingo!", "Pink city bingo!", "Bazaar bingo!", "Camel bingo!"],
  ship: ["Seashore bingo!", "That's a sea win!", "Fjord bingo!", "Ship ahoy bingo!"],
  bus: ["Bus stop bingo!", "Roadside bingo!", "Seafront bingo!", "Double-decker bingo!"],
  train: ["Trackside bingo!", "Farmyard bingo!", "Jungle bingo!", "Haystack bingo!"],
  "bullet-train": ["Bullet bingo!", "Mount Fuji bingo!", "Jungle bingo!", "Cherry blossom bingo!"],
  airplane: ["Sky-high bingo!", "Cloud nine bingo!", "Island bingo!", "Window seat bingo!"],
};

/** The next turn gives the next call, so two wins in a row on one ride never sound the same. */
export function bingoFor(vehicle: Vehicle, turn: number): string {
  const calls = BINGOS[vehicle];
  return calls[turn % calls.length] ?? calls[0];
}
