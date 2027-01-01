// Draws the evening landscape behind the front page: public/assets/dusk/<layer>.svg
// Every layer is one tile that repeats, so its left and right edges match.
// Run with: npm run assets
import { mkdir, writeFile } from "node:fs/promises";

const root = new URL("../public/assets/dusk/", import.meta.url);
const WIDTH = 2400;
const HEIGHT = 900;
const TAU = Math.PI * 2;

/** Always the same numbers, so the drawing only changes when this file does. */
function dice(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/** A skyline made of whole waves, each smaller and faster than the last. Sharp makes peaks instead of hills. */
function skyline(seed, base, height, { start = 2, octaves = 6, sharp = false, fade = 0.55 } = {}) {
  const random = dice(seed);
  const waves = Array.from({ length: octaves }, (_, i) => ({
    n: Math.round(start * 1.9 ** i + random() * 1.5),
    phase: random() * TAU,
    size: fade ** i,
  }));
  return (x) => {
    const t = (x / WIDTH) * TAU;
    const sum = waves.reduce((total, { n, phase, size }) => {
      const wave = Math.sin(t * n + phase);
      return total + size * (sharp ? 1 - 2 * Math.abs(wave) ** 0.8 : wave);
    }, 0);
    return base - sum * height;
  };
}
const shape = (line, step, bottom) => {
  const points = [];
  for (let x = 0; x <= WIDTH; x += step) points.push(`${x} ${line(x).toFixed(1)}`);
  return `M0 ${bottom}L${points.join("L")}V${bottom}Z`;
};
const fade = (id, y1, y2, ...stops) =>
  `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}">${stops
    .map(([at, color, opacity = 1]) => `<stop offset="${at}" stop-color="${color}" stop-opacity="${opacity}"/>`)
    .join("")}</linearGradient>`;

const SHORE = 612;

function mountains(seed, top, height, colors, options) {
  const line = skyline(seed, top, height, { sharp: true, ...options });
  // The sun is low on the right: each slope that faces it catches a little light.
  let lit = "";
  for (let x = 0; x < WIDTH; x += 12) {
    const a = line(x);
    const b = line(x + 12);
    if (b > a + 3) lit += `M${x} ${a.toFixed(1)}L${x + 12} ${b.toFixed(1)}L${x + 12 - 26} ${(b + 46).toFixed(1)}Z`;
  }
  return (
    `<defs>${fade("m", top - height * 1.6, SHORE, [0, colors[0]], [1, colors[1]])}${fade("r", SHORE, SHORE + 130, [0, colors[1], 0.55], [1, colors[1], 0])}</defs>` +
    `<path d="${shape(line, 12, SHORE)}" fill="url(#m)"/><path d="${lit}" fill="${colors[2]}" opacity=".3"/>` +
    `<path d="${shape((x) => SHORE + (SHORE - line(x)) * 0.42, 12, SHORE)}" fill="url(#r)"/>`
  );
}

/** A pine: a trunk line with uneven branches. */
function pine(random, x, y, height) {
  const half = height * (0.15 + random() * 0.04);
  const steps = 10;
  let left = "";
  let right = "";
  for (let i = 1; i <= steps; i++) {
    const at = y - height + (height * 0.94 * i) / steps;
    const reach = half * (i / steps) ** 1.05 * (0.82 + random() * 0.36);
    left = `L${(x - reach).toFixed(1)} ${at.toFixed(1)}L${(x - reach * 0.42).toFixed(1)} ${(at - height * 0.02).toFixed(1)}${left}`;
    right += `L${(x + reach * 0.42).toFixed(1)} ${(at - height * 0.02).toFixed(1)}L${(x + reach).toFixed(1)} ${at.toFixed(1)}`;
  }
  // Left side runs bottom to top, so its two points per branch are already in that order.
  return `M${x.toFixed(1)} ${(y - height).toFixed(1)}${right}L${(x + 2).toFixed(1)} ${y.toFixed(1)}L${(x - 2).toFixed(1)} ${y.toFixed(1)}${left}Z`;
}
function forest(seed, line, count, [small, tall], color, foot) {
  const random = dice(seed);
  let trees = "";
  for (let i = 0; i < count; i++) {
    const clump = 0.5 + 0.5 * Math.sin((i / count) * TAU * 3 + seed);
    const x = 30 + ((i + random() * 0.9) / count) * (WIDTH - 60);
    if (random() > 0.35 + clump * 0.65) continue;
    trees += pine(random, x, line(x) + 8, small + (tall - small) * random() * (0.4 + clump * 0.6));
  }
  return `<defs>${fade("f", line(0) - tall, HEIGHT, [0, color], [1, foot])}</defs><path d="${trees}${shape(line, 20, HEIGHT)}" fill="url(#f)"/>`;
}

function clouds() {
  const random = dice(11);
  const streaks = Array.from({ length: 17 }, (_, i) => {
    const width = 170 + random() * 420;
    const x = width / 2 + 10 + random() * (WIDTH - width - 20);
    const y = 150 + random() * 300;
    const thick = 6 + random() * 15;
    const top = Array.from({ length: 5 }, (_, n) => thick * (0.4 + random() * 1.1) * Math.sin(((n + 0.7) / 5.4) * Math.PI));
    const at = (n) => (x - width / 2 + (width * n) / 5).toFixed(0);
    return `<path d="M${at(0)} ${y.toFixed(0)}C${at(0.6)} ${(y - top[0]).toFixed(0)} ${at(1)} ${(y - top[1] * 1.6).toFixed(0)} ${at(1.8)} ${(y - top[1]).toFixed(0)}S${at(2.8)} ${(y - top[2] * 1.9).toFixed(0)} ${at(3.4)} ${(y - top[3]).toFixed(0)}S${at(4.5)} ${(y - 2).toFixed(0)} ${at(5)} ${y.toFixed(0)}C${at(3.6)} ${(y + thick * 0.5).toFixed(0)} ${at(1.5)} ${(y + thick * 0.55).toFixed(0)} ${at(0)} ${y.toFixed(0)}Z" fill="url(#c${i % 2})" opacity="${(0.35 + random() * 0.5).toFixed(2)}"/>`;
  });
  return `<defs>${fade("c0", 120, 470, [0, "#6f7d92"], [0.5, "#d98f83"], [1, "#ffcf94"])}${fade("c1", 120, 470, [0, "#58708a"], [0.55, "#c47f80"], [1, "#f9b27b"])}</defs>${streaks.join("")}`;
}

function verge() {
  const random = dice(29);
  const line = skyline(8, 826, 7, { start: 3, octaves: 3 });
  let grass = "";
  for (let x = 6; x < WIDTH - 6; x += 7) {
    const y = line(x) + 6;
    const tall = 10 + random() * 26;
    const lean = -6 + random() * 14;
    grass += `M${x} ${y.toFixed(0)}Q${(x + lean * 0.3).toFixed(1)} ${(y - tall * 0.6).toFixed(0)} ${(x + lean).toFixed(1)} ${(y - tall).toFixed(0)}Q${(x + lean * 0.3 + 3).toFixed(1)} ${(y - tall * 0.5).toFixed(0)} ${x + 4} ${y.toFixed(0)}Z`;
  }
  // Three poles to a tile, with the wires sagging from one to the next and over the edge.
  const gap = WIDTH / 3;
  let wires = "";
  let poles = "";
  for (let i = -1; i < 3; i++) {
    const x = 400 + i * gap;
    if (i >= 0) poles += `M${x - 6} 860L${x - 4} 300H${x + 4}L${x + 6} 860ZM${x - 52} 330H${x + 52}V339H${x - 52}ZM${x - 38} 372H${x + 38}V380H${x - 38}Z`;
    for (const [dx, y] of [[-48, 326], [48, 326], [-34, 368], [34, 368]]) wires += `M${x + dx} ${y}Q${x + dx + gap / 2} ${y + 84} ${x + dx + gap} ${y}`;
  }
  return `<defs>${fade("v", 790, HEIGHT, [0, "#12302c"], [1, "#071512"])}</defs><path d="${wires}" fill="none" stroke="#0d211f" stroke-width="2"/><path d="${poles}" fill="#0c1f1c"/><path d="${grass}${shape(line, 20, HEIGHT)}" fill="url(#v)"/>`;
}

const layers = {
  clouds: clouds(),
  far: mountains(5, 470, 52, ["#a9788a", "#e8a283", "#ffd3a0"], { start: 2, octaves: 6 }),
  near: mountains(23, 540, 38, ["#5d5670", "#a8707a", "#f5ae86"], { start: 3, octaves: 6 }),
  woods: forest(4, skyline(31, 690, 15, { start: 2, octaves: 4 }), 150, [34, 92], "#2b4a4b", "#173634"),
  pines: forest(7, skyline(12, 772, 17, { start: 2, octaves: 4 }), 74, [80, 235], "#183735", "#0b211f"),
  verge: verge(),
};

await mkdir(root, { recursive: true });
for (const [name, art] of Object.entries(layers)) {
  await writeFile(new URL(`${name}.svg`, root), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}" width="${WIDTH}" height="${HEIGHT}">${art}</svg>\n`);
}

// One flat picture of the same view, for the images shown when a link is shared.
const WIDE = (HEIGHT * 1200) / 630;
const stacked = Object.entries(layers)
  .map(([name, art]) => art.replace(/id="(\w+)"/g, `id="${name}-$1"`).replace(/url\(#(\w+)\)/g, `url(#${name}-$1)`))
  .join("");
const sky = fade("sky", 0, HEIGHT, [0, "#10263b"], [0.22, "#2b4d66"], [0.42, "#83707f"], [0.55, "#df8f77"], [0.65, "#fcc183"], [0.68, "#ffdda2"], [0.684, "#c48879"], [0.84, "#35505c"]);
await writeFile(
  new URL("../art/dusk.svg", import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDE.toFixed(0)} ${HEIGHT}" width="1200" height="630"><defs>${sky}<radialGradient id="glow"><stop stop-color="#ffe6ad" stop-opacity=".95"/><stop offset=".25" stop-color="#ffb76b" stop-opacity=".5"/><stop offset="1" stop-color="#ffb76b" stop-opacity="0"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#sky)"/><circle cx="1260" cy="515" r="260" fill="url(#glow)"/><circle cx="1260" cy="515" r="42" fill="#fff4d4"/>${stacked}</svg>\n`,
);
