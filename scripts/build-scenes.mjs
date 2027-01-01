// Draws the scenery of every place:
//   public/assets/scenes/<place>/<layer>.svg
// Run with: npm run assets
import { mkdir, writeFile } from "node:fs/promises";

const root = new URL("../public/assets/scenes/", import.meta.url);
const WIDTH = 1400; // every tile repeats, so its left and right edges must match
const TAU = Math.PI * 2;

/** Waves along one tile. Only whole waves fit, so it repeats without a seam. */
const wavy = (y, height, waves, sharp = false) => (x) => {
  const t = (x / WIDTH) * TAU;
  return y - height * waves.reduce((sum, n, i) => {
    const wave = Math.sin(t * n + i * 1.7);
    return sum + (sharp ? 1 - 2 * Math.abs(wave) ** 0.8 : wave) / (i + 1);
  }, 0);
};
const ground = (line, step = 20) => {
  const points = [];
  for (let x = 0; x <= WIDTH; x += step) points.push(`${x} ${line(x).toFixed(1)}`);
  return `M0 500L${points.join("L")}V500Z`;
};
let ids = 0;
/** A fill that changes from top to bottom. Returns its definition and its name. */
const shade = (y1, y2, ...colors) => {
  const id = `s${ids++}`;
  const stops = colors.map((color, n) => `<stop offset="${(n / (colors.length - 1)).toFixed(2)}" stop-color="${color}"/>`).join("");
  return [`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y1}" y2="${y2}">${stops}</linearGradient>`, `url(#${id})`];
};
/** Rolling ground that fades into the haze below it. */
function ridge(y, height, from, to, waves, depth = 70) {
  const [def, fill] = shade(y - height * 1.5, y + depth, from, to);
  return `${def}<path d="${ground(wavy(y, height, waves))}" fill="${fill}"/>`;
}
const band = (y, height, ...colors) => {
  if (colors.length === 1) return `<rect y="${y}" width="${WIDTH}" height="${height}" fill="${colors[0]}"/>`;
  const [def, fill] = shade(y, y + height, ...colors);
  return `${def}<rect y="${y}" width="${WIDTH}" height="${height}" fill="${fill}"/>`;
};
const at = (x, y, scale, art) => `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const repeat = (xs, draw) => xs.map(draw).join("\n");
const scatter = (count, seed) => {
  let s = seed;
  const next = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  return Array.from({ length: count }, (_, i) => [40 + ((i + next() * 0.9) / count) * (WIDTH - 80), next()]);
};

/** A flat-bottomed cloud: lit from above, in shade below. */
const cloud = (light, dark) => {
  const [def, fill] = shade(-62, 4, light, light, dark);
  return `${def}<path d="M-96 2C-112-16-92-30-74-26C-72-48-40-54-28-40C-18-68 26-70 36-40C50-52 76-44 74-24C94-28 108-12 96 2Z" fill="${fill}"/>`;
};
const clouds = (light, dark) =>
  [at(250, 104, 1, cloud(light, dark)), at(420, 176, 0.42, cloud(light, dark)), at(720, 148, 0.64, cloud(light, dark)), at(1100, 92, 1.16, cloud(light, dark)), at(1290, 186, 0.36, cloud(light, dark))].join("\n");

const LEAF = "M0 0C-16-16-44-20-66 4C-46-8-22-6 0 0Z";
const palm = (leaf, shadeOf) =>
  `<path d="M-4 0C2-40 0-84-8-120L-2-122C8-84 12-40 7 0Z" fill="#5d4a3a"/><g transform="translate(-5 -120)">` +
  [[0, 1, shadeOf], [-34, 1, leaf], [24, 0.95, leaf], [52, 0.8, shadeOf]].map(([turn, size, color]) => `<path d="${LEAF}" transform="rotate(${turn}) scale(${size} ${size * 1.25})" fill="${color}"/><path d="${LEAF}" transform="scale(-1 1) rotate(${turn}) scale(${size} ${size * 1.25})" fill="${color}"/>`).join("") +
  `</g>`;
/** A round tree with the light on one side. */
const tree = (dark, light) =>
  `<path d="M-4 4L-3-40H3L4 4Z" fill="#54483c"/><path d="M-34-46C-40-66-22-80-12-76C-6-98 22-96 24-76C42-76 44-50 30-42C20-28-22-28-34-46Z" fill="${dark}"/><path d="M-20-62C-18-76-4-76 0-70C4-86 20-82 18-70C10-62-10-56-20-62Z" fill="${light}"/>`;
const pine = (color) => `<path d="M0-82L9-58H5L16-36H10L24-12H4V2H-4V-12H-24L-10-36H-16L-5-58H-9Z" fill="${color}"/>`;

const ripples = (y, color, opacity = 0.7) =>
  `<path d="${[60, 410, 760, 1110].map((x) => `M${x} ${y}h90M${x + 150} ${y + 16}h60M${x + 40} ${y + 32}h70M${x + 210} ${y + 6}h34`).join("")}" stroke="${color}" stroke-width="2.500" stroke-linecap="round" opacity="${opacity}"/>`;
const dashes = (color) => repeat([40, 320, 600, 880, 1160], (x) => `<rect x="${x}" y="484" width="130" height="5" rx="2" fill="${color}"/>`);
const wall = (x, width, top, bottom, color) => `<rect x="${x}" y="${top}" width="${width}" height="${bottom - top}" fill="${color}"/>`;
const windows = (x, y, columns, rows, color, stepX = 24, stepY = 28) => {
  let d = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < columns; c++) d += `M${x + c * stepX} ${y + r * stepY}h10v14h-10Z`;
  return `<path d="${d}" fill="${color}"/>`;
};
/** Sky from top to horizon, with a low glow around the sun. */
const sky = (colors, sun, [x, y, r] = [110, 92, 34]) => {
  const [def, fill] = shade(0, 330, ...colors);
  return {
    width: 2800,
    art:
      `<defs>${def}<radialGradient id="glow"><stop stop-color="${sun}" stop-opacity=".95"/><stop offset=".3" stop-color="${sun}" stop-opacity=".4"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient></defs>` +
      `<rect width="2800" height="500" fill="${fill}"/>` +
      `<circle cx="${x}" cy="${y}" r="${r * 6}" fill="url(#glow)"/><circle cx="${x}" cy="${y}" r="${r}" fill="#fffaf0"/>`,
  };
};
/** Snowy mountains: each has a side in the light and a side in the shade. */
const peak = (x, width, top, foot, lit, dim, snow, snowDim) => {
  const mid = x + width * 0.52;
  const low = top + (foot - top) * 0.34;
  const edge = (side, t) => mid + (side < 0 ? x - mid : x + width - mid) * t;
  const jag = (side) => `L${edge(side, 0.34)} ${low}L${edge(side, 0.24)} ${low - 9}L${edge(side, 0.17)} ${low + 13}L${edge(side, 0.08)} ${low - 4}L${mid} ${low + 18}Z`;
  return `<path d="M${x} ${foot}L${mid} ${top}V${foot}Z" fill="${lit}"/><path d="M${mid} ${top}L${x + width} ${foot}H${mid}Z" fill="${dim}"/><path d="M${mid} ${top}${jag(-1)}" fill="${snow}"/><path d="M${mid} ${top}${jag(1)}" fill="${snowDim}"/>`;
};

const places = {
  // Early morning
  backwaters: {
    sky: sky(["#3f93a8", "#8fc7c0", "#fbe0b4"], "#ffe7ae"),
    clouds: clouds("#fff6e4", "#e9c9b0"),
    hills: ridge(232, 24, "#7fb0a6", "#c5d5bd", [2, 3, 5]),
    palms:
      ridge(276, 8, "#4b8a68", "#6ba67a", [3, 7], 20) +
      repeat([[70, 0.8], [190, 1.02], [330, 0.74], [520, 0.95], [610, 0.72], [800, 1.04], [960, 0.82], [1120, 0.98], [1290, 0.76]], ([x, s]) => at(x, 292, s, palm("#2f7a57", "#22604a"))),
    water: band(284, 216, "#a9d5c8", "#4fa0a8", "#2c7488") + ripples(300, "#e9f3df") + ripples(330, "#bfe3da", 0.5),
    bank:
      ridge(366, 5, "#9dbb5a", "#7fa348", [3, 8], 30) + ridge(396, 5, "#739a41", "#557c33", [4, 9], 70) +
      `<path d="${scatter(34, 3).map(([x, r]) => `M${x.toFixed(0)} ${(400 + r * 44).toFixed(0)}q-3-12-9-17q7 2 10 9q1-12 5-18q0 12-1 18q4-8 10-10q-6 8-8 18Z`).join("")}" fill="#4a7230"/>`,
    path: { front: true, art: band(462, 38, "#c49062", "#94653f") + band(462, 4, "#dcb083") + `<path d="M90 480h60M180 490h34M390 482h44M700 478h70M800 491h30M1010 484h56M1270 480h60" stroke="#7d5334" stroke-width="3" stroke-linecap="round" opacity=".6"/>` },
  },
  // Morning sun on pink walls
  "pink-city": {
    sky: sky(["#e58f6b", "#f6bb86", "#fde4bd"], "#fff0c9"),
    clouds: clouds("#fff0df", "#f0b99a"),
    fort:
      ridge(222, 22, "#cf8d70", "#eab58d", [2, 3]) +
      repeat([[180, 1], [900, 1.1]], ([x, s]) => at(x, 214, s, `<path d="M-120 40V-6h22v-14h22v14h30v-30h16v-12h30v12h16v30h34v-16h20v16h20V40Z" fill="#b87459"/><path d="M-98-20h22v60h-22ZM-30-48H0v88h-30Z" fill="#c98468"/>`)),
    bazaar:
      repeat([0, 280, 560, 840, 1120], (x, i) => {
        const top = [176, 206, 160, 196, 184][i];
        const [light, dark] = [["#e08a78", "#c96f62"], ["#ea9f8a", "#d37f6e"], ["#d97e6e", "#bf645a"], ["#e5947f", "#cc7567"], ["#eda792", "#d68775"]][i];
        const [def, fill] = shade(top, 330, light, dark);
        const arch = (ax, ay) => `M${ax} ${ay}v-22q0-4 5-7q8-5 8-10q0 5 8 10q5 3 5 7v22Z`;
        return def + wall(x, 280, top, 330, fill) + `<rect x="${x}" y="${top}" width="5" height="${330 - top}" fill="#fff" opacity=".14"/>` +
          `<path d="M${x + 40} ${top - 9}q0-34 30-42q30 8 30 42ZM${x + 180} ${top - 9}q0-34 30-42q30 8 30 42ZM${x + 69} ${top - 64}h2v16h-2ZM${x + 209} ${top - 64}h2v16h-2Z" fill="${light}"/>` +
          `<path d="M${x} ${top}h280v-9h-280ZM${x} ${top + 58}h280v-5h-280Z" fill="#ffe9da"/>` +
          `<path d="${[24, 78, 132, 186, 234].map((o) => arch(x + o, top + 47) + arch(x + o, top + 105)).join("")}" fill="#7e3a3c"/>`;
      }),
    street: band(318, 182, "#f3d6a8", "#d6a674", "#bd8a5c") + `<path d="${[100, 440, 800, 1150].map((x) => `M${x} 356h110M${x + 160} 408h140`).join("")}" stroke="#a97648" stroke-width="3" stroke-linecap="round" opacity=".5"/>`,
    road: { front: true, art: band(460, 40, "#62534f", "#463b3a") + band(460, 4, "#f0d8ba") + dashes("#e9d5bd") },
    bunting: { front: true, art: repeat([0, 700], (o) => `<path d="M${o} 8Q${o + 350} 64 ${o + 700} 8" fill="none" stroke="#5a3a36" stroke-width="2"/>` + repeat([1, 2, 3, 4, 5, 6, 7, 8, 9], (n) => { const t = n / 10; const y = 8 + 4 * 28 * t * (1 - t); return `<path d="M${o + t * 700 - 13} ${y.toFixed(1)}h26l-13 28Z" fill="${["#1f6b57", "#fff3e2", "#b93a32"][n % 3]}"/>`; })) },
  },
  // Late afternoon by the sea
  seafront: {
    sky: sky(["#3b86b4", "#8fc3d2", "#fbe3c0"], "#fff0c4"),
    clouds: clouds("#fffaf0", "#e7cdbd"),
    skyline: repeat([[0, 110, 172], [110, 80, 214], [190, 130, 148], [330, 90, 196], [420, 150, 178], [590, 70, 118], [660, 130, 188], [800, 110, 156], [930, 90, 206], [1020, 140, 170], [1180, 80, 132], [1260, 140, 192]], ([x, w, top], i) => {
      const [def, fill] = shade(top, 292, ["#86a9ba", "#93b1bd", "#7c9fb3"][i % 3], "#d3cfc2");
      return def + wall(x, w, top, 292, fill) + `<rect x="${x + w * 0.72}" y="${top}" width="${w * 0.28}" height="${292 - top}" fill="#5c8299" opacity=".28"/>` + windows(x + 14, top + 14, Math.floor((w - 18) / 24), Math.floor((274 - top) / 28), "#f8e6c4");
    }),
    sea: band(286, 214, "#9ccbd0", "#3b93b3", "#1e6a8f") + ripples(300, "#fdf0d4") + ripples(330, "#a8dbe2", 0.5),
    promenade:
      band(378, 122, "#e6d7bd", "#c5b191") + band(378, 12, "#fbf3e2") + band(390, 5, "#ab9a7d") +
      `<path d="${[0, 140, 280, 420, 560, 700, 840, 980, 1120, 1260].map((x) => `M${x} 398v64`).join("")}" stroke="#b09d7c" stroke-width="3" opacity=".7"/>`,
    road: { front: true, art: band(462, 38, "#48505d", "#333a46") + band(462, 4, "#f0b93c") + dashes("#e4e7ec") },
    lamps: { front: true, speed: 1.5, art: repeat([330, 1030], (x) => `<path d="M${x} 500V34q0-22 24-22h44" fill="none" stroke="#2c3442" stroke-width="8"/><path d="M${x + 54} 9h44v10h-44Z" fill="#ffe9b0"/>`) },
  },
  // Clear northern noon
  fjord: {
    sky: sky(["#4f93bd", "#a3cbdb", "#eef0e6"], "#fff6d9"),
    clouds: clouds("#ffffff", "#c5d5e0"),
    peaks: repeat([[620, 360, 104], [-20, 330, 118], [250, 430, 70], [900, 420, 58], [1210, 190, 128]], ([x, w, top]) => peak(x, w, top, 300, "#8ea9be", "#6a89a4", "#ffffff", "#d5e2ec")),
    forest:
      ridge(262, 9, "#3f7466", "#5d9180", [2, 5], 30) +
      repeat(scatter(46, 9), ([x, r]) => at(x.toFixed(0), 290, (0.46 + r * 0.5).toFixed(2), pine(r > 0.5 ? "#295446" : "#336554"))),
    sea: band(280, 220, "#9cc8d3", "#3c88a8", "#174d70") + ripples(296, "#f0f8f8") + ripples(326, "#8fc4d4", 0.5),
    swell: { speed: 0.8, art: ripples(372, "#7cb8cf", 0.8) + ripples(430, "#5f9fbc", 0.8) },
    rail: { front: true, speed: 0, art: band(462, 10, "#ffffff", "#c9d3da") + band(490, 10, "#e6ecef", "#b6c2cb") + repeat(Array.from({ length: 10 }, (_, n) => n * 140 + 66), (x) => `<rect x="${x}" y="468" width="7" height="32" fill="#dfe6ea"/>`) },
  },
  // Golden hour over the farms
  countryside: {
    sky: sky(["#4d8fb5", "#a9c9c4", "#fddca0"], "#ffe2a0", [90, 86, 34]),
    clouds: clouds("#fff4df", "#eab995"),
    hills: ridge(238, 28, "#7f9fa5", "#cdbf9b", [2, 3, 7]),
    trees:
      ridge(262, 10, "#6d9a58", "#a9b862", [2, 5], 40) +
      repeat(scatter(16, 21), ([x, r]) => at(x.toFixed(0), 282, (0.5 + r * 0.55).toFixed(2), tree("#46753f", "#86a84e"))),
    field:
      band(276, 224, "#d3c766", "#9cb04c", "#63893a") +
      `<path d="${[0, 350, 700, 1050].map((x) => `M${x} 330q90-10 180 0t170 0v3q-90 7-170 0t-180 0ZM${x + 90} 392q100-9 200 0v4q-100 7-200 0ZM${x} 438q80-8 160 0v5q-80 6-160 0Z`).join("")}" fill="#5f8433" opacity=".45"/>` +
      `<path d="${scatter(40, 17).map(([x, r]) => `M${x.toFixed(0)} ${(350 + r * 100).toFixed(0)}q-2-9-7-13q6 1 8 7q1-9 4-13q0 9-1 13q3-6 8-7q-5 6-6 13Z`).join("")}" fill="#55782f"/>`,
    track: { art: band(466, 34, "#8f8272", "#5f564c") + band(474, 6, "#e8ebee", "#a8b0b8"), front: true },
    poles: { art: repeat([300, 1000], (x) => `<path d="M${x} 500V0h11V500ZM${x - 34} 40h80v8h-80ZM${x - 22} 70h56v7h-56Z" fill="#40352c"/>`), front: true },
  },
  // Pink light on the mountain
  fuji: {
    sky: sky(["#5d8dc0", "#b9bfd9", "#fbd5cf"], "#ffe9df", [210, 120, 26]),
    clouds: clouds("#fff6f5", "#e6b9c6"),
    mountain: {
      speed: 0.02,
      art: (() => {
        const [def, fill] = shade(80, 320, "#6c83b4", "#c3b1ca");
        return `${def}<path d="M90 320C260 260 380 160 470 92Q500 80 530 84L560 80Q594 82 622 96C710 160 840 262 1010 320Z" fill="${fill}"/><path d="M560 80Q594 82 622 96C710 160 840 262 1010 320H700C650 240 590 160 560 80Z" fill="#54699c" opacity=".3"/><path d="M352 182C396 150 436 118 470 92Q500 80 530 84L560 80Q594 82 622 96C656 122 696 152 738 182L690 160L650 190L600 156L548 198L498 158L446 192L404 160Z" fill="#fff"/><path d="M560 80Q594 82 622 96C656 122 696 152 738 182L690 160L650 190L600 156Z" fill="#dfd6ea"/>`;
      })(),
    },
    town: ridge(272, 7, "#86a99f", "#bcc9ba", [2, 5], 30) + repeat([[40, 90, 236], [150, 60, 214], [260, 100, 242], [420, 70, 222], [560, 110, 240], [730, 60, 206], [840, 90, 236], [990, 70, 218], [1110, 110, 244], [1280, 70, 226]], ([x, w, top]) => wall(x, w, top, 300, "#d6d5e0") + wall(x + w * 0.7, w * 0.3, top, 300, "#b6b9cd") + windows(x + 12, top + 12, Math.floor((w - 14) / 24), Math.floor((290 - top) / 28), "#8895b5")),
    blossom: repeat([[90, 0.9], [330, 0.7], [560, 1], [850, 0.8], [1060, 0.95], [1300, 0.72]], ([x, s]) => at(x, 316, s, `<path d="M-6 0Q0-30-16-50L-8-54L2-34L14-56L22-52Q6-28 8 0Z" fill="#574044"/><path d="M-52-58C-58-82-34-92-26-88C-22-112 22-114 26-90C46-94 58-70 46-56C40-38-40-36-52-58Z" fill="#ef9fb4"/><path d="M-34-72C-32-88-14-88-10-82C-4-104 20-98 18-84C34-84 34-70 24-68C4-60-22-60-34-72Z" fill="#fcd0da"/>`)),
    fields: band(300, 200, "#c4cf7e", "#86ab54", "#567f3e") + repeat([330, 352, 382, 420], (y, i) => `<path d="M0 ${y}H1400" stroke="#4f7a3a" stroke-width="${3 + i * 2}" stroke-dasharray="${[50, 70, 100, 140][i] - 20} 20" opacity=".4"/>`),
    viaduct: { front: true, speed: 0, art: band(468, 32, "#b9c0ca", "#8a93a1") + band(468, 5, "#f1f3f6") },
    masts: { front: true, speed: 1.6, art: repeat([240, 940], (x) => `<path d="M${x} 500V0h11V500ZM${x - 70} 34h90v7h-90Z" fill="#6a7486"/>`) },
  },
  // High and bright
  islands: {
    sky: sky(["#1d6fae", "#6db5d6", "#dff0ea"], "#fff3cf"),
    high: { speed: 0.03, art: clouds("#ffffff", "#bcd8e6") },
    horizon: ridge(286, 9, "#6fa9b8", "#a7d0cf", [2, 3, 7], 10),
    sea: { speed: 0.3, art: band(282, 218, "#8fd6d3", "#2a9fb6", "#125f8c") + ripples(298, "#eafaf5") + ripples(330, "#8fdbe0", 0.5) },
    reef: { speed: 0.8, art: repeat([[210, 372], [900, 392]], ([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="170" ry="15" fill="#8fe8d5" opacity=".4"/><ellipse cx="${x - 20}" cy="${y}" rx="100" ry="8" fill="#c9f6e6" opacity=".4"/>`) + ripples(430, "#6fcbd6") },
    wisps: { front: true, speed: 1.7, art: repeat([[200, 494, 1.2], [880, 502, 1.5]], ([x, y, s]) => `<g opacity=".8">${at(x, y + 24, s, cloud("#ffffff", "#d3e6ef"))}</g>`) },
  },
};

const SPEEDS = { sky: 0, clouds: 0.02, hills: 0.06, trees: 0.14, field: 0.8, track: 1.2, poles: 1.5, fort: 0.06, skyline: 0.08, horizon: 0.05, peaks: 0.05, forest: 0.14, town: 0.1, palms: 0.18, bazaar: 0.3, blossom: 0.28, water: 0.45, sea: 0.3, bank: 0.8, street: 0.8, promenade: 0.8, fields: 0.8, path: 1.2, road: 1.2, bunting: 1.4 };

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
