// Draws the scenery of every place except the countryside, which was drawn by hand:
//   public/assets/scenes/<place>/<layer>.svg
// Run with: npm run assets
import { mkdir, writeFile } from "node:fs/promises";

const root = new URL("../public/assets/scenes/", import.meta.url);
const WIDTH = 1400; // every tile repeats, so its left and right edges must match
const INK = "#1b2130";
const TAU = Math.PI * 2;

/** Rolling ground. Only whole waves fit the tile, so it repeats without a seam. */
function ridge(y, height, color, waves) {
  const points = [];
  for (let x = 0; x <= WIDTH; x += 20) {
    const t = (x / WIDTH) * TAU;
    const wave = waves.reduce((sum, n, i) => sum + Math.sin(t * n + i * 1.7) / (i + 1), 0);
    points.push(`${x} ${(y - wave * height).toFixed(1)}`);
  }
  return `<path d="M0 500L${points.join("L")}V500Z" fill="${color}"/>`;
}
const band = (y, height, color) => `<rect y="${y}" width="${WIDTH}" height="${height}" fill="${color}"/>`;
const at = (x, y, scale, art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const repeat = (xs, draw) => xs.map(draw).join("\n");
const gradient = (y, height, from, to, width = WIDTH) =>
  `<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs>` +
  `<rect y="${y}" width="${width}" height="${height}" fill="url(#g)"/>`;

const cloud = (color) =>
  `<path d="M-70 0a22 22 0 0 1 14-42a38 38 0 0 1 70-10a30 30 0 0 1 48 20a17 17 0 0 1 4 32Z" fill="${color}"/>`;
const clouds = (color) =>
  [at(240, 96, 1, cloud(color)), at(690, 150, 0.7, cloud(color)), at(1110, 78, 1.2, cloud(color))].join("\n");
const palm = (leaf) =>
  `<path d="M-5 0Q4-60-8-118L2-120Q14-60 7 0Z" fill="#7a5a38"/>` +
  `<path d="M-3-118Q-44-138-66-104Q-34-116-3-118Q-44-108-50-72Q-26-104-3-118Q-14-90-2-66Q8-92-3-118Q24-104 42-70Q42-106-3-118Q34-122 62-98Q46-140-3-118Q-20-150-48-146Q-22-136-3-118Q12-150 40-146Q16-138-3-118Z" fill="${leaf}"/>`;
const ripples = (y, color) =>
  repeat([60, 410, 760, 1110], (x) =>
    `<path d="M${x} ${y}h90M${x + 150} ${y + 16}h60M${x + 40} ${y + 32}h70" stroke="${color}" stroke-width="4" stroke-linecap="round"/>`);
const dashes = (color) => repeat([40, 320, 600, 880, 1160], (x) => `<rect x="${x}" y="484" width="130" height="7" fill="${color}"/>`);
const wall = (x, width, top, bottom, color) => `<rect x="${x}" y="${top}" width="${width}" height="${bottom - top}" fill="${color}"/>`;
const windows = (x, y, columns, rows, color, stepX = 24, stepY = 28) => {
  let d = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) d += `M${x + c * stepX} ${y + r * stepY}h11v15h-11Z`;
  return `<path d="${d}" fill="${color}"/>`;
};
const sky = (from, to, sun) => ({
  width: 2800,
  art: gradient(0, 500, from, to, 2800) + (sun ? `<circle cx="110" cy="92" r="40" fill="${sun}"/>` : ""),
});

const places = {
  backwaters: {
    sky: sky("#7cc9d8", "#fbf0c9", "#ffe58a"),
    clouds: clouds("#fffdf2"),
    hills: ridge(236, 24, "#8dbfa6", [2, 3, 5]),
    palms:
      ridge(276, 8, "#5f9f62", [3, 7]) +
      repeat([[70, 0.8], [190, 1.02], [330, 0.74], [520, 0.95], [610, 0.72], [800, 1.04], [960, 0.82], [1120, 0.98], [1290, 0.76]], ([x, s]) => at(x, 292, s, palm("#3c8450"))),
    water: gradient(284, 216, "#6cc0c4", "#3b96a8") + ripples(300, "#a9dfdc"),
    bank: ridge(366, 5, "#a3c553", [3, 8]) + ridge(396, 5, "#7eae3f", [4, 9]) + repeat([150, 480, 830, 1230], (x) => `<path d="M${x} 392q-4-22-16-30M${x} 392q0-26 2-36M${x} 392q6-20 18-26" fill="none" stroke="#4d8534" stroke-width="5" stroke-linecap="round"/>`),
    path: { front: true, art: band(462, 38, "#c98d56") + repeat([90, 390, 700, 1010, 1270], (x) => `<path d="M${x} 480h60M${x + 90} 490h34" stroke="#a96f3e" stroke-width="5" stroke-linecap="round"/>`) },
  },
  "pink-city": {
    sky: sky("#f7b67c", "#fdebc8", "#fff6d5"),
    clouds: clouds("#fff1dc"),
    fort:
      ridge(222, 22, "#dfa27a", [2, 3]) +
      repeat([[180, 1], [900, 1.1]], ([x, s]) => at(x, 214, s, `<path d="M-120 40V-6h22v-14h22v14h30v-30h16v-12h30v12h16v30h34v-16h20v16h20V40Z" fill="#cd8762"/>`)),
    bazaar:
      repeat([0, 280, 560, 840, 1120], (x, i) => {
        const top = [176, 206, 160, 196, 184][i];
        const color = ["#e9917c", "#f0a38c", "#e58672", "#eb9a83", "#f2ab95"][i];
        const arch = (ax, ay) => `M${ax} ${ay}v-24q13-20 26 0v24Z`;
        return wall(x, 280, top, 330, color) +
          `<path d="M${x} ${top}h280v-9h-280ZM${x} ${top + 58}h280v-6h-280Z" fill="#fbe0d0"/>` +
          `<path d="M${x + 40} ${top - 9}q0-34 30-40q30 6 30 40ZM${x + 180} ${top - 9}q0-34 30-40q30 6 30 40Z" fill="${color}"/>` +
          `<path d="${[24, 78, 132, 186, 234].map((o) => arch(x + o, top + 46) + arch(x + o, top + 104)).join("")}" fill="#a94f45"/>`;
      }),
    street: gradient(318, 182, "#efcf9f", "#dcae76") + repeat([100, 440, 800, 1150], (x) => `<path d="M${x} 356h110M${x + 160} 408h140" stroke="#c99a63" stroke-width="5" stroke-linecap="round"/>`),
    road: { front: true, art: band(460, 40, "#6d5d5a") + band(460, 5, "#f3dcc0") + dashes("#f3dcc0") },
    bunting: { front: true, art: repeat([0, 700], (o) => `<path d="M${o} 8Q${o + 350} 64 ${o + 700} 8" fill="none" stroke="${INK}" stroke-width="3"/>` + repeat([1, 2, 3, 4, 5, 6, 7, 8, 9], (n) => { const t = n / 10; const y = 8 + 4 * 28 * t * (1 - t); return `<path d="M${o + t * 700 - 13} ${y.toFixed(1)}h26l-13 26Z" fill="${["#12663f", "#fff6e6", "#c9241c"][n % 3]}"/>`; })) },
  },
  seafront: {
    sky: sky("#5cb8dc", "#e3f3ec", "#fff3b8"),
    clouds: clouds("#ffffff"),
    skyline: repeat([[0, 110, 172], [110, 80, 214], [190, 130, 148], [330, 90, 196], [420, 150, 178], [590, 70, 118], [660, 130, 188], [800, 110, 156], [930, 90, 206], [1020, 140, 170], [1180, 80, 132], [1260, 140, 192]], ([x, w, top]) => wall(x, w, top, 292, "#9fc4cf") + windows(x + 14, top + 14, Math.floor((w - 18) / 24), Math.floor((274 - top) / 28), "#c9e2e4")),
    sea: gradient(286, 214, "#3fa6c4", "#2380a8") + ripples(304, "#8fd2df"),
    promenade:
      band(378, 122, "#e2d3b8") + band(378, 14, "#f6ecd8") + band(392, 6, "#c2ae8b") +
      repeat([0, 140, 280, 420, 560, 700, 840, 980, 1120, 1260], (x) => `<path d="M${x} 398v64" stroke="#cdb994" stroke-width="4"/>`),
    road: { front: true, art: band(462, 38, "#4a5160") + band(462, 5, "#ffcf1a") + dashes("#eef0f4") },
    lamps: { front: true, speed: 1.5, art: repeat([330, 1030], (x) => `<path d="M${x} 500V34q0-22 24-22h44" fill="none" stroke="#39404f" stroke-width="10"/><path d="M${x + 54} 8h44v12h-44Z" fill="#ffe9a3"/>`) },
  },
  fjord: {
    sky: sky("#8fc6de", "#f7ead6", "#fff3c4"),
    clouds: clouds("#ffffff"),
    peaks: repeat([[-20, 330, 118], [250, 430, 70], [620, 360, 104], [900, 420, 58], [1210, 190, 128]], ([x, w, top]) => {
      const mid = x + w / 2;
      const cap = (300 - top) * 0.3;
      const half = (w / 2) * 0.3;
      return `<path d="M${x} 300L${mid} ${top}L${x + w} 300Z" fill="#7d97ae"/>` +
        `<path d="M${mid} ${top}L${mid + half} ${top + cap}L${mid + half * 0.4} ${top + cap * 0.72}L${mid} ${top + cap * 1.2}L${mid - half * 0.4} ${top + cap * 0.75}L${mid - half} ${top + cap}Z" fill="#fff"/>`;
    }),
    forest: ridge(262, 9, "#4d7f6b", [2, 5]) + repeat([[60, 1], [130, 0.8], [330, 1.1], [390, 0.8], [640, 0.9], [710, 1.1], [980, 1], [1040, 0.75], [1300, 1]], ([x, s]) => at(x, 284, s, `<path d="M0-72L24-30H13L32 0H-32L-13-30H-24Z" fill="#35644f"/>`)),
    sea: gradient(280, 220, "#4fa3bd", "#1d5f86") + ripples(300, "#9fd3de"),
    swell: { speed: 0.8, art: ripples(372, "#7fbfd2") + ripples(430, "#69aec6") },
    rail: { front: true, speed: 0, art: band(470, 9, "#fffdf7") + band(490, 10, "#fffdf7") + repeat(Array.from({ length: 10 }, (_, n) => n * 140 + 66), (x) => `<rect x="${x}" y="470" width="8" height="30" fill="#fffdf7"/>`) },
  },
  fuji: {
    sky: sky("#8cc4e8", "#fdeef0", null),
    clouds: clouds("#ffffff"),
    mountain: {
      speed: 0.02,
      art: `<path d="M120 320L470 96Q500 78 530 82L560 78Q590 80 620 98L980 320Z" fill="#6f8fb8"/><path d="M356 170L470 96Q500 78 530 82L560 78Q590 80 620 98L738 170L690 156L650 184L600 152L548 190L498 154L446 186L404 156Z" fill="#fff"/>`,
    },
    town: ridge(272, 7, "#8eb7a5", [2, 5]) + repeat([[40, 90, 236], [150, 60, 214], [260, 100, 242], [420, 70, 222], [560, 110, 240], [730, 60, 206], [840, 90, 236], [990, 70, 218], [1110, 110, 244], [1280, 70, 226]], ([x, w, top]) => wall(x, w, top, 300, "#d9dfe6") + windows(x + 12, top + 12, Math.floor((w - 14) / 24), Math.floor((290 - top) / 28), "#8fa6bc")),
    blossom: repeat([[90, 0.9], [330, 0.7], [560, 1], [850, 0.8], [1060, 0.95], [1300, 0.72]], ([x, s]) => at(x, 316, s, `<path d="M-6 0Q0-30-16-50L-8-54L2-34L14-56L22-52Q6-28 8 0Z" fill="#6b4a45"/><circle cx="-26" cy="-60" r="26" fill="#f5b5c4"/><circle cx="26" cy="-62" r="25" fill="#f3a9bb"/><circle cy="-82" r="30" fill="#f9c8d2"/>`)),
    fields: gradient(300, 200, "#b6d06a", "#79ad4c") + repeat([330, 352, 382, 420], (y, i) => `<path d="M0 ${y}H1400" stroke="#5f9641" stroke-width="${4 + i * 2}" stroke-dasharray="${46 + i * 12} ${24 + (i * 12) % 24}" opacity=".5"/>`.replace(/stroke-dasharray="[^"]+"/, `stroke-dasharray="${[50, 70, 100, 140][i] - 20} 20"`)),
    viaduct: { front: true, speed: 0, art: band(468, 32, "#c4cad3") + band(468, 6, "#eef1f5") },
    masts: { front: true, speed: 1.6, art: repeat([240, 940], (x) => `<path d="M${x} 500V0h14V500ZM${x - 70} 34h90v8h-90Z" fill="#7d8796"/>`) },
  },
  islands: {
    sky: sky("#2f8fd0", "#d8f2f4", "#fff6cf"),
    high: { speed: 0.03, art: clouds("#ffffff") },
    horizon: ridge(286, 9, "#79b9c4", [2, 3, 7]),
    sea: { speed: 0.3, art: gradient(282, 218, "#3fbcc6", "#1677a3") + ripples(306, "#93e0de") },
    reef: { speed: 0.8, art: repeat([[210, 372], [900, 392]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="170" ry="15" fill="#7fe0cd" opacity=".55"/>`) + ripples(430, "#7fd3da") },
    wisps: { front: true, speed: 1.7, art: repeat([[200, 494, 1.2], [880, 502, 1.5]], ([x, y, s]) => `<g opacity=".72">${at(x, y + 24, s, cloud("#ffffff"))}</g>`) },
  },
};

const SPEEDS = { sky: 0, clouds: 0.02, hills: 0.06, fort: 0.06, skyline: 0.08, horizon: 0.05, peaks: 0.05, forest: 0.14, town: 0.1, palms: 0.18, bazaar: 0.3, blossom: 0.28, water: 0.45, sea: 0.3, bank: 0.8, street: 0.8, promenade: 0.8, fields: 0.8, path: 1.2, road: 1.2, bunting: 1.4 };

/** Draws the files and returns the layer lists for the catalog. */
export async function buildScenes() {
  const scenes = {};
  for (const [place, layers] of Object.entries(places)) {
    await mkdir(new URL(`${place}/`, root), { recursive: true });
    scenes[place] = [];
    for (const [name, value] of Object.entries(layers)) {
      const { art, width = WIDTH, front = false, speed = SPEEDS[name] } = typeof value === "string" ? { art: value } : value;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} 500" width="${width}" height="500">\n${art}\n</svg>\n`;
      await writeFile(new URL(`${place}/${name}.svg`, root), svg);
      scenes[place].push({ src: `scenes/${place}/${name}.svg`, width, speed, front });
    }
  }
  return scenes;
}
