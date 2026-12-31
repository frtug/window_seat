import { createRound, placeFor } from "@/game/engine";
import { LEVELS } from "@/game/levels";
import type { Catalog, Level, Scene, Sighting } from "@/game/types";

export interface Preview {
  level: Level;
  scene: Scene;
  sightings: Sighting[];
}

/** A sample ride for every stage. Always the same one, so the server and the browser agree. */
export const previewsOf = (catalog: Catalog): Preview[] =>
  LEVELS.map((level) => ({
    level,
    scene: placeFor(catalog, level).scene,
    sightings: createRound(catalog, level, level.id * 7).sightings,
  }));
