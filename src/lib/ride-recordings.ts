import type { Vehicle } from "@/game/types";

// The sound of every ride, made in the browser like the short tones, so there is nothing to download.
// Each one is worked out once, before it is needed, and then played like a normal recording.

/** Length of the background in seconds. It repeats without a gap. */
const LOOP = 16;
const HORN_SECONDS = 4;
const RATE = 24000;
/** How loud the backgrounds are: all the same, and well under the tones of the game. */
const BED_LEVEL = 0.028;
const HORN_PEAK = 0.2;

type Wobble = [timesPerSecond: number, depth: number];

/** What the recipes below are made of. Times are in seconds. */
function tools(context: OfflineAudioContext, out: AudioNode, loops: boolean) {
  const noise = context.createBuffer(1, LOOP * RATE, RATE);
  const samples = noise.getChannelData(0);
  for (let n = 0; n < samples.length; n++) samples[n] = Math.random() * 2 - 1;

  // Only whole waves fit in the loop, or it would click when it starts again.
  const fit = (hertz: number) => (loops ? Math.round(hertz * LOOP) / LOOP : hertz);
  // The second time round also holds what still rings from the first.
  const times = (at: number) => (loops ? [at, at + LOOP] : [at]);

  function level(gain: number, wobble?: Wobble) {
    const node = context.createGain();
    node.gain.value = gain;
    if (wobble) {
      const wave = context.createOscillator();
      const depth = context.createGain();
      wave.frequency.value = fit(wobble[0]);
      depth.gain.value = gain * wobble[1];
      wave.connect(depth).connect(node.gain);
      wave.start();
    }
    node.connect(out);
    return node;
  }

  function filter(type: BiquadFilterType, hertz: number, q = 0.7) {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = hertz;
    node.Q.value = q;
    return node;
  }

  return {
    /** A steady engine or motor. */
    hum(hertz: number, gain: number, cut: number, wobble?: Wobble) {
      const wave = context.createOscillator();
      wave.type = "sawtooth";
      wave.frequency.value = fit(hertz);
      wave.connect(filter("lowpass", cut)).connect(level(gain, wobble));
      wave.start();
    },
    /** Wind, water or wheels. */
    air(type: BiquadFilterType, hertz: number, gain: number, wobble?: Wobble, q?: number) {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.connect(filter(type, hertz, q)).connect(level(gain, wobble));
      source.start();
    },
    /** A knock or a click. */
    knock(at: number, hertz: number, gain: number, fade: number) {
      for (const start of times(at)) {
        const source = context.createBufferSource();
        const volume = level(0);
        source.buffer = noise;
        volume.gain.setValueAtTime(gain, start);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + fade);
        source.connect(filter("bandpass", hertz, 1.6)).connect(volume);
        source.start(start, (at * 3.7) % 8);
        source.stop(start + fade);
      }
    },
    /** A bell, a chime or a note of the tune. */
    ring(at: number, hertz: number, gain: number, fade: number, bend = 1) {
      for (const start of times(at)) {
        const wave = context.createOscillator();
        const volume = level(0);
        wave.frequency.setValueAtTime(hertz, start);
        if (bend !== 1) wave.frequency.exponentialRampToValueAtTime(hertz * bend, start + fade);
        volume.gain.setValueAtTime(0, start);
        volume.gain.linearRampToValueAtTime(gain, start + 0.012);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + fade);
        wave.connect(volume);
        wave.start(start);
        wave.stop(start + fade);
      }
    },
    /** A horn or a whistle: it swells, holds and dies away. */
    blow(at: number, seconds: number, hertz: number, gain: number, cut: number, { swell = 0.04, from = 1 } = {}) {
      const wave = context.createOscillator();
      const volume = level(0);
      wave.type = "sawtooth";
      wave.frequency.setValueAtTime(hertz * from, at);
      wave.frequency.exponentialRampToValueAtTime(hertz, at + swell * 2);
      volume.gain.setValueAtTime(0, at);
      volume.gain.linearRampToValueAtTime(gain, at + swell);
      volume.gain.setValueAtTime(gain, at + seconds);
      volume.gain.setTargetAtTime(0, at + seconds, 0.09 + swell);
      wave.connect(filter("lowpass", cut)).connect(volume);
      wave.start(at);
    },
  };
}

type Tools = ReturnType<typeof tools>;

const every = (step: number, run: (at: number, n: number) => void) => {
  for (let n = 0; n * step < LOOP; n++) run(n * step, n);
};

/** A few soft notes over the ride, one place for each second. They come from a five-note scale, so they always fit together. */
function tune({ ring }: Tools, root: number, notes: string, gain: number) {
  const scale = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2, 9 / 4, 5 / 2];
  [...notes].forEach((note, second) => {
    if (note === ".") return;
    const hertz = root * scale[Number(note)]!;
    ring(second, hertz, gain, 2.6);
    ring(second, hertz * 2, gain * 0.25, 1.4);
  });
}

/** What you hear all the way. */
const BEDS: Record<Vehicle, (make: Tools) => void> = {
  // Tyres on a path, the chain ticking round, and birds in the palms
  bicycle(make) {
    make.air("bandpass", 900, 0.05, [0.5, 0.4]);
    every(0.25, (at, n) => make.knock(at, 3200, n % 4 === 0 ? 0.1 : 0.05, 0.03));
    for (const at of [2.2, 2.45, 2.7, 9.1, 9.3, 13.6, 13.9]) make.ring(at, 2700, 0.02, 0.14, 1.35);
    tune(make, 392, "0...2.3...4.3...", 0.05);
  },
  // A small engine that putters
  scooter(make) {
    make.hum(56, 0.16, 420, [14, 0.8]);
    make.hum(112, 0.06, 700, [14, 0.6]);
    make.air("bandpass", 700, 0.03, [0.25, 0.5]);
    tune(make, 336, "0..3..2...4..3..", 0.05);
  },
  // Waves along the hull, engines far below, and a gull
  ship(make) {
    make.air("lowpass", 650, 0.13, [0.125, 0.75]);
    make.air("bandpass", 1900, 0.022, [0.1875, 0.9]);
    make.hum(55, 0.09, 260, [1, 0.25]);
    for (const at of [5.5, 6, 6.4]) make.ring(at, 1500, 0.022, 0.38, 0.68);
    tune(make, 220, "0.....3.....4...", 0.06);
  },
  // An old diesel, a rattling window, and the conductor's bell: two rings mean go
  bus(make) {
    make.hum(42, 0.15, 340, [10.5, 0.5]);
    make.hum(84, 0.07, 480, [2.625, 0.3]);
    make.air("lowpass", 500, 0.06, [0.25, 0.4]);
    every(1.6, (at) => make.knock(at + 0.3, 1500, 0.05, 0.05));
    for (const at of [7, 7.3]) {
      make.ring(at, 1850, 0.045, 0.7);
      make.ring(at, 4300, 0.014, 0.35);
    }
    tune(make, 252, "0..2...........4", 0.05);
  },
  // Wheels over the joints of the rails: ta-dum, ta-dum
  train(make) {
    make.air("lowpass", 320, 0.1, [0.5, 0.25]);
    make.hum(55, 0.04, 240);
    every(1, (at) => {
      for (const [later, gain] of [[0, 0.5], [0.13, 0.34], [0.46, 0.4], [0.59, 0.28]] as const) {
        make.knock(at + later, 210, gain, 0.11);
        make.knock(at + later, 1100, gain * 0.16, 0.04);
      }
    });
    tune(make, 330, "0.2.3...4.3.2...", 0.045);
  },
  // A smooth rush of air and the sound of the motors
  "bullet-train"(make) {
    make.air("bandpass", 480, 0.14, [0.1875, 0.25], 0.5);
    make.air("highpass", 2600, 0.008, [0.25, 0.5]);
    make.hum(110, 0.035, 500, [0.25, 0.3]);
    make.hum(165, 0.025, 600, [0.1875, 0.4]);
    every(2, (at) => make.knock(at, 170, 0.2, 0.12));
    tune(make, 440, "0.3.4...5.4.3...", 0.035);
  },
  // The steady hush of a cabin
  airplane(make) {
    make.air("lowpass", 420, 0.16, [0.0625, 0.15]);
    make.air("bandpass", 1300, 0.025, [0.125, 0.3]);
    make.hum(92, 0.03, 300);
    make.hum(92.5, 0.03, 300);
    tune(make, 276, "0....3....5.....", 0.05);
  },
};

/** What you hear when you leave, and every time you press the button. */
const HORNS: Record<Vehicle, (make: Tools) => void> = {
  // Tring, tring
  bicycle({ ring }) {
    for (const start of [0, 0.55])
      for (let n = 0; n < 7; n++) {
        ring(start + n * 0.045, 2150, 0.3, n === 6 ? 0.9 : 0.2);
        ring(start + n * 0.045, 3480, 0.14, 0.18);
        ring(start + n * 0.045, 5300, 0.06, 0.1);
      }
  },
  // Beep beep
  scooter({ blow }) {
    for (const at of [0, 0.24]) for (const hertz of [415, 523]) blow(at, 0.12, hertz, 0.2, 2200, { swell: 0.012 });
  },
  // One long, deep call, and its echo from the cliffs
  ship({ blow }) {
    for (const [hertz, gain] of [[98, 0.3], [147, 0.2], [196, 0.12]] as const) {
      blow(0, 1.5, hertz, gain, 620, { swell: 0.16, from: 0.96 });
      blow(1.15, 1.5, hertz, gain * 0.2, 320, { swell: 0.4 });
    }
  },
  // Paa-paam
  bus({ blow }) {
    for (const hertz of [311, 392]) {
      blow(0, 0.14, hertz, 0.2, 1500, { swell: 0.02 });
      blow(0.28, 0.42, hertz, 0.2, 1500, { swell: 0.02 });
    }
  },
  // Long and far away: five pipes at once
  train({ blow }) {
    for (const [hertz, gain] of [[311, 0.14], [370, 0.13], [415, 0.12], [494, 0.11], [622, 0.07]] as const) {
      blow(0, 0.45, hertz, gain, 1600, { swell: 0.07, from: 0.94 });
      blow(0.75, 1.3, hertz, gain, 1600, { swell: 0.07, from: 0.94 });
    }
  },
  // A clear chord that slides up
  "bullet-train"({ blow }) {
    for (const [hertz, gain] of [[370, 0.17], [466, 0.15], [554, 0.1]] as const) blow(0, 1, hertz, gain, 2000, { swell: 0.12, from: 0.84 });
  },
  // Bing-bong
  airplane({ ring }) {
    for (const [at, hertz] of [[0, 587], [0.55, 466]] as const) {
      ring(at, hertz, 0.3, 1.9);
      ring(at, hertz * 2, 0.06, 1);
    }
  },
};

/** Makes a recording as loud as we want it, so no ride is louder than another. */
function setLevel(data: Float32Array<ArrayBuffer>, scale: (peak: number, average: number) => number) {
  let peak = 0;
  let squares = 0;
  for (const value of data) {
    peak = Math.max(peak, Math.abs(value));
    squares += value * value;
  }
  const factor = scale(peak, Math.sqrt(squares / data.length));
  for (let n = 0; n < data.length; n++) data[n]! *= factor;
}

async function record(seconds: number, loops: boolean, recipe: (make: Tools) => void) {
  const context = new OfflineAudioContext(1, seconds * RATE, RATE);
  // Small speakers cannot play the deepest tones, and they would only use up the volume.
  const out = context.createBiquadFilter();
  out.type = "highpass";
  out.frequency.value = 70;
  out.connect(context.destination);
  recipe(tools(context, out, loops));
  return (await context.startRendering()).getChannelData(0);
}

function toBuffer(data: Float32Array<ArrayBuffer>) {
  const buffer = new AudioBuffer({ length: data.length, sampleRate: RATE });
  buffer.copyToChannel(data, 0);
  return buffer;
}

async function make(vehicle: Vehicle) {
  const [twice, horn] = await Promise.all([record(LOOP * 2, true, BEDS[vehicle]), record(HORN_SECONDS, false, HORNS[vehicle])]);
  const bed = twice.slice(LOOP * RATE);
  setLevel(bed, (peak, average) => Math.min(BED_LEVEL / average, 0.16 / peak));
  setLevel(horn, (peak) => HORN_PEAK / peak);
  return { bed: toBuffer(bed), horn: toBuffer(horn) };
}

const made = new Map<Vehicle, ReturnType<typeof make>>();

export function recordingsOf(vehicle: Vehicle) {
  let recordings = made.get(vehicle);
  if (!recordings) {
    recordings = make(vehicle);
    made.set(vehicle, recordings);
  }
  return recordings;
}
