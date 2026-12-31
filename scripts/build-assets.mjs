// Turns the drawings in art/ into the files the game loads:
//   public/assets/sprites/<item>-<color>.svg  and  public/assets/catalog.json
// Run with: npm run assets
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { buildScenes } from "./build-scenes.mjs";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");
const write = (path, text) => writeFile(new URL(path, root), text);

const { palettes, items, scenes } = JSON.parse(await read("art/catalog.source.json"));
await mkdir(new URL("public/assets/sprites/", root), { recursive: true });

const drawn = await buildScenes();
const catalog = {
  version: 1,
  items: [],
  scenes: scenes.map((scene) => ({ ...scene, layers: scene.layers ?? drawn[scene.id] })),
};

for (const { id, label, lane, palette } of items) {
  const art = await read(`art/sprites/${id}.svg`);
  // viewBox is drawn around 0,0 = the point where the item touches the ground
  const [, top, width, height] = art.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
  const variants = [];

  for (const [color, hex] of Object.entries(palettes[palette])) {
    const src = `sprites/${id}-${color}.svg`;
    const eye = color === "black" ? "#ffffff" : "#1b2130";
    await write(`public/assets/${src}`, art.replaceAll("{{color}}", hex).replaceAll("{{eye}}", eye));
    const text = label.replace("{color}", color);
    variants.push({ id: color, label: text[0].toUpperCase() + text.slice(1), src });
  }
  catalog.items.push({ id, lane, width, height, baseline: height + top, variants });
}

await write("public/assets/catalog.json", JSON.stringify(catalog, null, 2) + "\n");
console.log(`Built ${catalog.items.length} items, ${catalog.items.flatMap((i) => i.variants).length} pictures`);
