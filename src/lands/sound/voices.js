import { hz, pitch } from '../../frontier/audio/score.js'

// A voice for every name the lands call out. Each is a few tones, struck,
// brushed or blown. Whatever rings does so on the five notes of the music, so
// banging on everything at once is still nearly a tune.
/** A step of the five-note scale as a MIDI key: 0 is the D above middle C, 5 the next one. */
export const keyOf = (step) => pitch(Math.round(step))

/** Struck: starts at once and dies away. */
const hit = (pitch, duration, gain, more) => ({
  hz: pitch,
  to: pitch * 0.72,
  duration,
  gain,
  fall: true,
  ...more,
})
/** The scrape and dust of a blow. */
const grit = (pitch, duration, gain, more) => ({
  wave: 'noise',
  hz: pitch,
  duration,
  gain,
  fall: true,
  band: 1.1,
  ...more,
})
/** Air, cloth, sand: comes and goes. */
const breath = (pitch, duration, gain, more) => ({
  wave: 'noise',
  hz: pitch,
  duration,
  gain,
  attack: duration * 0.4,
  band: 0.8,
  ...more,
})
/** A clean note that is held a little. */
const tone = (key, duration, gain, more) => ({ hz: hz(key), duration, gain, attack: 0.01, ...more })
/** Metal: a note and the crooked notes above it. */
const metal = (key, duration, gain, parts = [1, 2.76, 5.4]) =>
  parts.map((part, i) => ({
    hz: hz(key) * part,
    duration: duration / (1 + i * 0.7),
    gain: gain * [1, 0.42, 0.2, 0.12][i],
    attack: 0.003,
    fall: true,
  }))
/** A tuned bell or crystal, true to the scale. */
const bell = (key, duration, gain) => metal(key, duration, gain, [1, 2, 3.01, 4.2])
const row = (count, gap, make) =>
  Array.from({ length: count }, (_, i) =>
    [make(i)].flat().map((one) => ({ ...one, delay: (one.delay ?? 0) + i * gap })),
  ).flat()
const tune = (steps, gap, duration, gain, more) =>
  steps.map((step, i) =>
    tone(keyOf(step), duration, gain, { wave: 'triangle', cutoff: 3600, delay: i * gap, ...more }),
  )
const click = (pitch = 2400, gain = 0.03) => grit(pitch, 0.025, gain, { band: 2 })

const squeak = (from, to, duration, gain, more) => ({
  wave: 'triangle',
  hz: from,
  to,
  duration,
  gain,
  attack: 0.012,
  cutoff: 5200,
  ...more,
})
// A slow hinge catches and lets go many times.
const hinge = ({ r }, low, count, gain, body = 900) =>
  row(count, 0.045 + r() * 0.012, (i) => ({
    wave: 'sawtooth',
    hz: low * (1 + 0.05 * i + r() * 0.05),
    duration: 0.05,
    gain: gain * (0.6 + 0.4 * Math.sin((i / count) * Math.PI)),
    attack: 0.012,
    cutoff: body,
  }))
const rattle = ({ r }, count, gap, pitch, gain) =>
  row(count, gap, () => [
    grit(pitch * (0.8 + r() * 0.5), 0.05, gain * (0.5 + r() * 0.5), { band: 5 }),
    hit(pitch * (0.55 + r() * 0.2), 0.05, gain * 0.35, { wave: 'triangle' }),
  ])
const bubbles = ({ r }, count, gap, low, gain) =>
  row(count, gap, () => {
    const start = low * (0.8 + r() * 0.8)
    return { hz: start, to: start * 1.9, duration: 0.05 + r() * 0.04, gain: gain * (0.5 + r() / 2) }
  })
const feet = (low, pitch, duration, gain, more) => (note) => {
  const side = note.r() < 0.5 ? 0.94 : 1.05
  return [
    hit(low * side, duration * 0.8, 0.05, { to: low * 0.6 }),
    grit(pitch * side, duration, gain * 2.4, { band: 0.8, cutoff: pitch * 2.2, ...more }),
  ]
}

/**
 * Every voice by name: `({ r, n, long }) => tones`. `r()` is a little chance, `n` the step
 * of the scale the thing was given (its `note`), `long` the seconds it asked for, if any.
 * @type {Record<string, (note: { r: () => number, n: number, long: number }) => any[]>}
 */
export const voices = {
  // What creatures and listening things know.
  thud: () => [hit(104, 0.17, 0.11, { to: 46 }), grit(420, 0.1, 0.045)],
  crack: () => [grit(2100, 0.05, 0.06), ...row(3, 0.045, (i) => grit(1300 - i * 260, 0.08, 0.04))],
  splash: (note) => [
    breath(1500, 0.42, 0.04, { attack: 0.015, to: 600, fall: true }),
    hit(190, 0.14, 0.05, { to: 90 }),
    ...bubbles(note, 4, 0.07, 420, 0.03).map((b) => ({ ...b, delay: b.delay + 0.1 })),
  ],
  bell: ({ n }) => bell(keyOf(n - 5), 2.6, 0.085),
  knock: () =>
    row(2, 0.17, (i) => [
      hit(236 - i * 14, 0.09, 0.07, { wave: 'triangle' }),
      grit(900, 0.035, 0.045, { band: 3 }),
    ]),
  whistle: ({ n }) => [
    { ...tone(keyOf(n + 7), 0.16, 0.04), to: hz(keyOf(n + 8)) },
    { ...tone(keyOf(n + 8), 0.34, 0.045), delay: 0.17 },
    breath(2600, 0.5, 0.008),
  ],
  creak: (note) => hinge(note, 150, 9, 0.035),
  roar: () => [
    { wave: 'sawtooth', hz: 78, to: 52, duration: 1.1, attack: 0.18, gain: 0.085, cutoff: 330 },
    { wave: 'sawtooth', hz: 82, to: 49, duration: 1.0, attack: 0.25, gain: 0.05, cutoff: 260 },
    breath(320, 1.1, 0.04, { to: 170 }),
  ],
  rustle: ({ r }) => row(4, 0.07, () => breath(2600 + r() * 1800, 0.11, 0.018 + r() * 0.014)),
  pop: () => [{ ...hit(330, 0.07, 0.07), to: 760, attack: 0.004 }, grit(1700, 0.02, 0.025)],

  // What her hands do.
  operate: () => [hit(210, 0.07, 0.06, { wave: 'triangle' }), click(1700, 0.045)],
  lift: () => [breath(900, 0.16, 0.022, { to: 1500 }), hit(180, 0.08, 0.035, { to: 235 })],
  drop: () => [hit(122, 0.13, 0.085, { to: 60 }), grit(620, 0.07, 0.035)],
  throw: () => [breath(700, 0.2, 0.042, { to: 2100, attack: 0.09 })],
  light: ({ r }) => [
    breath(800, 0.4, 0.05, { to: 1900, attack: 0.07 }),
    ...row(3, 0.06, () => grit(3000 + r() * 1500, 0.02, 0.025, { band: 3, delay: 0.08 })),
    { ...tone(keyOf(3), 0.7, 0.035, { wave: 'triangle' }), delay: 0.1 },
  ],
  camp: () => tune([-5, -3, -2, 0], 0.15, 0.8, 0.055),
  gear: () => [
    ...tune([0, 3, 2, 1, 5], 0.19, 0.5, 0.07),
    ...bell(keyOf(5), 2.4, 0.045).map((one) => ({ ...one, delay: 0.76 })),
    tone(keyOf(-5), 1.8, 0.06, { delay: 0.76, attack: 0.05 }),
  ],
  found: () => tune([2, 5, 7], 0.1, 0.42, 0.06),
  secret: () => [
    ...tune([0, 3, 7], 0.146, 0.9, 0.05),
    ...bell(keyOf(10), 1.8, 0.02).map((one) => ({ ...one, delay: 0.44 })),
  ],
  // A loose square falls into its hole: two edges meet, then its note joins in.
  square: ({ n }) => [
    grit(2600, 0.02, 0.06, { band: 3 }),
    hit(196, 0.07, 0.09, { wave: 'square', cutoff: 1400, to: 147 }),
    grit(1300, 0.03, 0.05, { delay: 0.075, band: 3 }),
    ...bell(keyOf(n), 1.9, 0.055).map((one) => ({ ...one, delay: 0.1 })),
    ...bell(keyOf(n + 3), 1.7, 0.035).map((one) => ({ ...one, delay: 0.25 })),
  ],
  mend: () => tune([0, 2, 3, 5, 7], 0.075, 0.6, 0.045, { cutoff: 5200 }),
  read: ({ r }) => [breath(3100 + r() * 500, 0.22, 0.024), breath(1500, 0.12, 0.016)],
  leaf: ({ r }) => [breath(2500 + r() * 900, 0.18, 0.028, { to: 4200 }), click(1500, 0.012)],
  talk: ({ r, n }) =>
    row(3, 0.085, () => ({
      wave: 'triangle',
      hz: hz(keyOf(n + Math.floor(r() * 4) - 3)),
      duration: 0.075,
      gain: 0.042,
      attack: 0.01,
      cutoff: 1700,
    })),
  ride: () => [...tune([-3, 0, 3], 0.11, 0.42, 0.055), hit(92, 0.2, 0.06, { to: 55 })],
  locked: () => [
    ...row(2, 0.1, (i) => [
      hit(150 - i * 24, 0.1, 0.075, { wave: 'triangle' }),
      grit(1500, 0.03, 0.035, { band: 4 }),
    ]),
  ],
  plug: () => [
    grit(2300, 0.02, 0.05, { band: 4 }),
    hit(262, 0.07, 0.065, { wave: 'triangle', delay: 0.035 }),
    { ...tone(keyOf(5), 0.16, 0.025, { wave: 'square', cutoff: 2200 }), delay: 0.07 },
    { ...tone(keyOf(8), 0.3, 0.025, { wave: 'square', cutoff: 2200 }), delay: 0.15 },
  ],
  unplug: () => [
    hit(330, 0.05, 0.06, { wave: 'triangle' }),
    { ...tone(keyOf(5), 0.14, 0.02, { wave: 'square', cutoff: 1800 }), delay: 0.03 },
    { ...tone(keyOf(2), 0.2, 0.02, { wave: 'square', cutoff: 1500 }), delay: 0.12 },
  ],
  play: () => [click(1900, 0.045), { ...hit(300, 0.05, 0.04, { wave: 'square', cutoff: 1500 }) }],
  record: () => [
    click(1500, 0.05),
    breath(3400, 0.5, 0.012, { delay: 0.05 }),
    { ...tone(keyOf(3), 0.12, 0.02, { wave: 'square', cutoff: 1800 }), delay: 0.06 },
  ],
  // The tape runs back: everything rises and stutters until it clicks shut.
  rewind: ({ long = 0.5 }) => {
    const time = Math.max(0.16, long)
    const count = Math.max(3, Math.round(time / 0.07))
    return [
      { wave: 'triangle', hz: 210, to: 1050, duration: time, gain: 0.04, attack: 0.05, cutoff: 2600 },
      breath(1500, time, 0.028, { to: 3400 }),
      ...row(Math.min(count, 12), time / Math.min(count, 12), (i) => ({
        ...tone(keyOf(3 + ((i * 3) % 7)), 0.04, 0.022, { wave: 'square', cutoff: 2400 }),
      })),
      hit(180, 0.06, 0.07, { wave: 'triangle', delay: time }),
    ]
  },

  // Wood, stone, metal, cloth, paper.
  wood: () => [hit(196, 0.1, 0.08, { wave: 'triangle', to: 130 }), grit(780, 0.045, 0.045, { band: 2 })],
  hollow: () => [hit(142, 0.3, 0.09, { to: 120 }), hit(287, 0.16, 0.035), grit(520, 0.05, 0.04)],
  stone: () => [hit(168, 0.06, 0.055, { wave: 'triangle' }), grit(1500, 0.07, 0.05, { band: 1.6 })],
  slab: () => [
    breath(240, 0.75, 0.085, { to: 150, attack: 0.08 }),
    grit(700, 0.6, 0.02, { fall: false, attack: 0.1 }),
    hit(70, 0.2, 0.08, { delay: 0.62, to: 42 }),
  ],
  rubble: ({ r }) =>
    row(5, 0.07, (i) => [
      grit(500 + r() * 900, 0.08, 0.045 - i * 0.006),
      hit(120 + r() * 90, 0.06, 0.035),
    ]),
  iron: () => [...metal(47, 0.5, 0.055), grit(1900, 0.03, 0.04, { band: 2 })],
  clank: () => [...metal(55, 0.26, 0.05, [1, 2.4, 4.1]), grit(1500, 0.03, 0.04, { band: 2 })],
  brass: ({ n }) => metal(keyOf(n), 0.75, 0.045, [1, 2.02, 3.1]),
  chain: (note) => rattle(note, 7, 0.055, 2300, 0.05),
  coin: () => [
    ...metal(keyOf(12), 0.18, 0.035, [1, 1.5]),
    ...metal(keyOf(14), 0.5, 0.035, [1, 1.5]).map((one) => ({ ...one, delay: 0.07 })),
  ],
  glass: ({ r }) => row(3, 0.06, () => metal(98 + Math.floor(r() * 3) * 2, 0.28, 0.022, [1, 1.51])),
  cloth: () => [breath(620, 0.24, 0.04, { to: 1100 }), breath(1700, 0.12, 0.014, { delay: 0.05 })],
  flap: () => row(3, 0.1, () => breath(520, 0.09, 0.05, { to: 900, attack: 0.02 })),
  paper: ({ r }) => row(3, 0.06, () => breath(3000 + r() * 1400, 0.09, 0.022, { band: 1.4 })),
  rope: (note) => hinge(note, 96, 6, 0.032, 520),
  twang: () => [
    hit(hz(50), 0.7, 0.065, { wave: 'sawtooth', cutoff: 1100, to: hz(50) * 0.97 }),
    hit(hz(62), 0.35, 0.025, { wave: 'triangle', to: hz(62) }),
  ],
  snap: () => [
    grit(2500, 0.03, 0.07, { band: 1.5 }),
    hit(420, 0.05, 0.05, { wave: 'triangle', to: 190 }),
  ],
  scrape: () => [breath(1150, 0.34, 0.045, { to: 760, band: 2 }), breath(300, 0.3, 0.03)],
  spring: () => [
    { hz: 150, to: 430, duration: 0.18, gain: 0.06, attack: 0.006 },
    { ...hit(430, 0.22, 0.03), to: 400, delay: 0.16 },
  ],

  // Doors and machines.
  door: (note) => [
    ...hinge(note, 118, 5, 0.026, 700),
    hit(128, 0.14, 0.08, { delay: 0.27, to: 74 }),
    grit(700, 0.05, 0.03, { delay: 0.27 }),
  ],
  gate: (note) => [
    ...rattle(note, 6, 0.07, 1500, 0.036),
    ...metal(43, 0.7, 0.05).map((one) => ({ ...one, delay: 0.42 })),
  ],
  lever: () =>
    [
      hinge({ r: () => 0.5 }, 210, 3, 0.022, 1200),
      hit(176, 0.09, 0.075, { wave: 'triangle', delay: 0.14 }),
      grit(1300, 0.03, 0.045, { band: 3, delay: 0.14 }),
    ].flat(),
  switch: () => [click(2100, 0.05), hit(245, 0.045, 0.05, { wave: 'triangle' })],
  plate: () => [hit(86, 0.16, 0.08, { to: 58 }), breath(420, 0.2, 0.03), click(1200, 0.03)],
  gears: (note) => rattle(note, 5, 0.11, 760, 0.045),
  ratchet: (note) => rattle(note, 6, 0.045, 1700, 0.034),
  tick: () => [grit(2700, 0.016, 0.045, { band: 4 }), hit(620, 0.025, 0.025, { wave: 'triangle' })],
  tock: () => [grit(1600, 0.02, 0.045, { band: 4 }), hit(410, 0.035, 0.032, { wave: 'triangle' })],
  steam: () => [breath(3300, 0.7, 0.034, { attack: 0.03, to: 2100 }), breath(900, 0.3, 0.02)],
  pump: () => [
    breath(260, 0.42, 0.06, { to: 420 }),
    hit(74, 0.18, 0.08, { delay: 0.38, to: 52 }),
    breath(1500, 0.25, 0.018, { delay: 0.45 }),
  ],
  motor: ({ long = 0.6 }) => [
    { wave: 'sawtooth', hz: hz(38), duration: long, gain: 0.055, attack: long / 2, cutoff: 260 },
    { wave: 'triangle', hz: hz(45) * 1.006, duration: long, gain: 0.03, attack: long / 2 },
  ],
  wheels: (note) =>
    row(2, 0.19, () => [hit(110, 0.06, 0.05), grit(1400 + note.r() * 300, 0.05, 0.035, { band: 2 })]),
  brake: () => [squeak(1240, 980, 0.5, 0.014, { attack: 0.1 }), breath(2300, 0.5, 0.02)],
  horn: () => [
    tone(57, 0.9, 0.05, { wave: 'sawtooth', cutoff: 720, attack: 0.12 }),
    tone(62, 0.9, 0.04, { wave: 'sawtooth', cutoff: 800, attack: 0.14 }),
  ],
  train: (note) => [
    breath(210, 1.5, 0.07, { to: 170 }),
    ...row(4, 0.34, () => [
      grit(620 + note.r() * 200, 0.07, 0.036),
      grit(520, 0.07, 0.03, { delay: 0.12 }),
    ]),
  ],
  engine: () =>
    row(4, 0.16, (i) => [hit(66, 0.11, 0.07 - i * 0.004, { to: 48 }), grit(420, 0.06, 0.03)]),

  // Water, fire, air, ice.
  water: (note) => [breath(900, 0.8, 0.032, { to: 1300 }), ...bubbles(note, 4, 0.15, 380, 0.025)],
  drip: ({ r }) => {
    const start = 760 + r() * 620
    return [
      { hz: start, to: start * 1.75, duration: 0.06, gain: 0.04, attack: 0.003 },
      { hz: start * 1.2, to: start * 1.9, duration: 0.05, gain: 0.012, delay: 0.11 },
    ]
  },
  pour: (note) => [breath(1300, 1, 0.04, { attack: 0.15 }), ...bubbles(note, 7, 0.12, 340, 0.022)],
  bubble: (note) => bubbles(note, 3, 0.09, 260, 0.045),
  swim: (note) => [breath(620, 0.36, 0.035, { to: 380 }), ...bubbles(note, 2, 0.12, 300, 0.02)],
  fire: ({ r }) =>
    row(4, 0.05 + r() * 0.05, () =>
      grit(1500 + r() * 2300, 0.018 + r() * 0.02, 0.03 * r() + 0.014, { band: 2 }),
    ),
  flare: () => [breath(480, 0.55, 0.06, { to: 1300, attack: 0.09 }), breath(2600, 0.35, 0.02)],
  fizzle: () => [breath(4200, 0.5, 0.034, { attack: 0.02, to: 2000 }), hit(300, 0.1, 0.02)],
  wind: ({ long = 2.2, r }) => [
    breath(420 + r() * 260, long, 0.05, { to: 330 + r() * 200, attack: long / 2, band: 1.6 }),
  ],
  gust: () => [breath(520, 1.1, 0.06, { to: 980, attack: 0.5 })],
  whoosh: () => [breath(480, 0.36, 0.055, { to: 1500, attack: 0.16 })],
  ice: () => [
    ...metal(86, 0.4, 0.028, [1, 1.48, 2.3]),
    grit(3200, 0.05, 0.032, { band: 2 }),
    grit(1900, 0.09, 0.02, { delay: 0.07 }),
  ],
  thunder: () => [
    breath(120, 2.4, 0.1, { to: 70, attack: 0.2 }),
    hit(58, 0.8, 0.09, { to: 36 }),
    breath(300, 1.2, 0.03, { delay: 0.2 }),
  ],

  // Creatures, small ones first.
  mouse: ({ r }) =>
    row(2 + Math.floor(r() * 2), 0.09, () => squeak(1500 + r() * 300, 2100, 0.05, 0.022)),
  mole: ({ r }) => [
    squeak(330 + r() * 40, 250, 0.13, 0.05, { cutoff: 900 }),
    grit(700, 0.1, 0.016, { delay: 0.14 }),
  ],
  bird: ({ r, n }) =>
    row(3, 0.11, (i) => {
      const key = keyOf(n + 12 + ((i * 2 + Math.floor(r() * 3)) % 4))
      return { hz: hz(key), to: hz(key + 2), duration: 0.075, gain: 0.027, attack: 0.012 }
    }),
  crow: () =>
    row(2, 0.24, () => ({
      wave: 'sawtooth',
      hz: 520,
      to: 400,
      duration: 0.17,
      gain: 0.032,
      attack: 0.03,
      cutoff: 1400,
    })),
  owl: () =>
    [0, 0.42, 0.62].map((delay, i) => ({
      ...tone(keyOf(1), i ? 0.17 : 0.28, 0.055, { attack: 0.06, delay }),
      to: hz(keyOf(1) - 0.8),
    })),
  gull: () => row(3, 0.3, () => squeak(hz(83), hz(78), 0.26, 0.026, { attack: 0.05, cutoff: 2600 })),
  heron: () => [
    { wave: 'sawtooth', hz: 230, to: 170, duration: 0.24, gain: 0.05, attack: 0.03, cutoff: 700 },
    grit(900, 0.2, 0.018),
  ],
  wings: () => row(4, 0.075, () => breath(760, 0.065, 0.034, { attack: 0.02, to: 480 })),
  frog: ({ n }) =>
    row(4, 0.055, (i) => ({
      wave: 'square',
      hz: hz(keyOf(n - 5)) * (1 + i * 0.03),
      duration: 0.042,
      gain: 0.04,
      attack: 0.006,
      cutoff: 640,
    })),
  cricket: () => row(4, 0.052, () => ({ hz: 3950, duration: 0.03, gain: 0.0085, attack: 0.01 })),
  bee: () => [
    { wave: 'sawtooth', hz: 212, to: 196, duration: 0.7, gain: 0.02, attack: 0.3, cutoff: 900 },
  ],
  bat: () => row(3, 0.06, () => squeak(3000, 3700, 0.03, 0.011, { cutoff: 9000 })),
  moth: () => row(6, 0.04, () => breath(1500, 0.035, 0.014, { attack: 0.012 })),
  cat: () => [
    squeak(hz(69), hz(73), 0.15, 0.04, { cutoff: 1900 }),
    squeak(hz(73), hz(67), 0.3, 0.036, { cutoff: 1700, delay: 0.14 }),
  ],
  fox: () => row(2, 0.24, () => squeak(hz(71), hz(66), 0.12, 0.038, { cutoff: 1500 })),
  goat: () =>
    row(6, 0.06, (i) => ({
      wave: 'sawtooth',
      hz: 330 - i * 7,
      duration: 0.058,
      gain: 0.036,
      attack: 0.014,
      cutoff: 1100,
    })),
  fish: (note) => [breath(1400, 0.12, 0.03, { attack: 0.01 }), ...bubbles(note, 2, 0.06, 500, 0.02)],
  crab: () => row(4, 0.07, () => grit(1900, 0.018, 0.032, { band: 4 })),
  snore: () => [
    { wave: 'sawtooth', hz: 72, to: 88, duration: 0.95, gain: 0.05, attack: 0.55, cutoff: 260 },
    breath(480, 0.9, 0.026, { delay: 1.15, to: 300 }),
  ],
  growl: () => [
    { wave: 'sawtooth', hz: 74, to: 62, duration: 0.7, gain: 0.07, attack: 0.15, cutoff: 280 },
  ],
  // Something very large, a long way down.
  giant: () => [
    { hz: hz(38), to: hz(33), duration: 3.2, gain: 0.11, attack: 1.1 },
    { wave: 'triangle', hz: hz(50), to: hz(45), duration: 3, gain: 0.045, attack: 1.2, cutoff: 420 },
  ],
  hum: ({ n, long = 1.8 }) => [
    tone(keyOf(n - 2), long, 0.034, { wave: 'triangle', attack: long * 0.3, cutoff: 900 }),
  ],
  giggle: ({ r }) =>
    row(4, 0.09, (i) => squeak(hz(keyOf(6 - i)) * (0.98 + r() * 0.04), hz(keyOf(5 - i)), 0.07, 0.028)),
  sigh: () => [breath(900, 0.8, 0.035, { to: 420, attack: 0.25 })],
  steps: () =>
    row(4, 0.31, (i) => [hit(96, 0.08, 0.04 - i * 0.003), grit(760, 0.06, 0.026 - i * 0.003)]),
  scuttle: () => row(7, 0.045, () => grit(1500, 0.022, 0.026, { band: 2 })),
  dig: ({ r }) => row(3, 0.14, () => [breath(620 + r() * 200, 0.11, 0.055, { attack: 0.02 })]),
  chew: () => row(4, 0.12, () => grit(1000, 0.045, 0.035, { band: 1.8 })),

  // Somebody speaks: one syllable at a time.
  voice: ({ r, n }) => [
    {
      wave: 'triangle',
      hz: hz(keyOf(n - 2 + Math.floor(r() * 3))),
      duration: 0.07,
      gain: 0.034,
      attack: 0.012,
      cutoff: 1500,
    },
  ],
  lick: () => [
    { hz: 420, to: 1100, duration: 0.05, gain: 0.03 },
    grit(1200, 0.03, 0.02, { delay: 0.05 }),
  ],
  hiccup: () => [squeak(300, 520, 0.07, 0.045), grit(900, 0.05, 0.03, { delay: 0.09 })],
  noticed: () => tune([3, 5], 0.09, 0.14, 0.03),
  slither: ({ long = 1.4 }) => [breath(700, long, 0.04, { to: 420 }), breath(1900, long * 0.8, 0.012)],
  footfall: () => [hit(64, 0.5, 0.12, { to: 34 }), breath(180, 0.6, 0.05, { attack: 0.03 })],

  // Answers of a puzzle.
  right: ({ n }) => bell(keyOf(n), 0.9, 0.045),
  wrong: () => [
    tone(52, 0.13, 0.045, { wave: 'triangle', cutoff: 700 }),
    tone(50, 0.24, 0.045, { wave: 'triangle', cutoff: 600, delay: 0.13 }),
  ],
  opened: () => [
    ...bell(keyOf(0), 1.6, 0.04),
    ...bell(keyOf(3), 1.5, 0.03).map((one) => ({ ...one, delay: 0.07 })),
    ...bell(keyOf(5), 1.4, 0.025).map((one) => ({ ...one, delay: 0.14 })),
  ],
  spark: ({ r }) => row(3, 0.03, () => grit(3400 + r() * 1500, 0.018, 0.04, { band: 2.5 })),
  fade: () => [breath(1300, 0.3, 0.026, { to: 420, attack: 0.03 })],
  // A chain of little flames, and two boards meeting.
  fuse: ({ r }) => [
    breath(3800, 0.35, 0.018, { attack: 0.02, to: 2900 }),
    ...row(3, 0.07 + r() * 0.03, () => grit(2600 + r() * 1200, 0.02, 0.03, { band: 2 })),
  ],
  clack: () => [
    hit(330, 0.06, 0.07, { wave: 'triangle', to: 250 }),
    hit(262, 0.08, 0.05, { wave: 'triangle', to: 200, delay: 0.05 }),
    grit(1700, 0.03, 0.035, { band: 2.5 }),
  ],
  settle: () => [hit(88, 0.13, 0.065, { to: 56 }), grit(520, 0.08, 0.025)],

  // Her console.
  cartridge: () => [click(1700, 0.045), hit(240, 0.04, 0.045, { wave: 'triangle', delay: 0.045 })],
  screen: () => tune([5, 7], 0.05, 0.09, 0.018, { wave: 'square', cutoff: 1500 }),
  'screen-off': () => tune([7, 5], 0.05, 0.09, 0.016, { wave: 'square', cutoff: 1300 }),
  'screen-stuck': () => tune([0, 0], 0.09, 0.06, 0.028, { wave: 'square', cutoff: 800 }),
  recorded: () => [
    click(1500, 0.05),
    ...tune([3, 8], 0.08, 0.16, 0.022, { wave: 'square', cutoff: 1900 }),
  ],
  // The one thing on a tape that is really not there.
  silence: () => [],

  // Things that ring.
  chime: ({ n }) => bell(keyOf(n + 5), 1.7, 0.05),
  crystal: ({ n }) => [
    ...bell(keyOf(n + 5), 2.4, 0.055),
    { ...tone(keyOf(n + 5) + 0.05, 2, 0.02, { attack: 0.3 }) },
  ],
  pluck: ({ n }) => [
    hit(hz(keyOf(n)), 0.7, 0.07, { wave: 'triangle', to: hz(keyOf(n)), cutoff: 3000 }),
    click(1700, 0.012),
  ],
  organ: ({ n, long = 1.4 }) => [
    tone(keyOf(n), long, 0.04, { attack: 0.07 }),
    tone(keyOf(n) + 12, long, 0.018, { attack: 0.07 }),
    tone(keyOf(n) + 19, long, 0.01, { attack: 0.07 }),
  ],
  drum: () => [hit(118, 0.26, 0.11, { to: 62 }), grit(520, 0.05, 0.03)],
  clock: () => row(3, 0.36, (i) => bell(keyOf(i ? -3 : -1), 1.3, 0.05)),
  phone: () => row(2, 0.5, () => row(5, 0.05, (i) => tone(i % 2 ? 83 : 81, 0.045, 0.022))),

  // The page itself. None of it is sharp or louder than the rest.
  static: () => row(5, 0.05, (i) => breath(2100 + ((i * 700) % 1500), 0.045, 0.026, { band: 0.6 })),
  glitch: ({ r }) =>
    row(4, 0.052, () => ({
      wave: 'square',
      hz: hz(keyOf(Math.floor(r() * 9) - 2)),
      duration: 0.044,
      gain: 0.026,
      attack: 0.004,
      cutoff: 2000,
    })),
  tear: ({ r }) => row(7, 0.034, () => breath(1500 + r() * 1600, 0.04, 0.034, { band: 1.2 })),
  hop: ({ n }) => [
    hit(hz(keyOf(n)), 0.06, 0.05, { wave: 'square', cutoff: 1300, to: hz(keyOf(n)) * 1.12 }),
    click(1800, 0.022),
  ],
  roll: ({ n }) =>
    row(3, 0.085, (i) => hit(hz(keyOf(n + i)), 0.05, 0.034, { wave: 'square', cutoff: 1100 })),
  copy: ({ n }) => [
    tone(keyOf(n + 3), 0.09, 0.03, { wave: 'square', cutoff: 1700 }),
    tone(keyOf(n + 3), 0.09, 0.022, { wave: 'square', cutoff: 1200, delay: 0.11 }),
  ],
  slide: () => [breath(520, 0.5, 0.05, { to: 900 }), hit(130, 0.1, 0.06, { delay: 0.45 })],
  open: () => [
    breath(480, 0.3, 0.045, { to: 1100, attack: 0.05 }),
    hit(150, 0.09, 0.05, { delay: 0.05 }),
  ],
  close: () => [breath(1100, 0.2, 0.035, { to: 480 }), hit(140, 0.1, 0.055, { delay: 0.12 })],
  land: () => [hit(96, 0.12, 0.075, { to: 52 }), grit(560, 0.09, 0.045)],
  jump: () => [{ wave: 'triangle', hz: 247, to: 440, gain: 0.05, duration: 0.14 }],

  // Feet, by what is under them.
  'step dirt': feet(94, 640, 0.11, 0.045),
  'step grass': feet(82, 1700, 0.13, 0.024, { band: 0.6 }),
  'step stone': feet(165, 1900, 0.06, 0.03),
  'step wood': feet(122, 760, 0.1, 0.035, { band: 1.6 }),
  'step metal': (note) => [...feet(190, 2300, 0.08, 0.022)(note), ...metal(59, 0.16, 0.014, [1, 2.7])],
  'step mud': feet(76, 420, 0.17, 0.05),
  'step sand': feet(70, 1100, 0.17, 0.035, { band: 0.6 }),
  'step snow': feet(66, 560, 0.19, 0.055, { band: 0.7 }),
  'step ice': feet(300, 3000, 0.07, 0.022),
  'step paper': feet(80, 2700, 0.09, 0.02),
  'step square': (note) => [
    hit(note.r() < 0.5 ? hz(50) : hz(57), 0.05, 0.05, { wave: 'square', cutoff: 900 }),
    grit(1500, 0.025, 0.02),
  ],
  'step water': (note) => [
    breath(1100, 0.2, 0.034, { attack: 0.02, to: 700 }),
    ...bubbles(note, 2, 0.06, 330, 0.024),
  ],
}

// Other words for the same things. A name may be several words: `iron gate`, `door-slam`, `birdCall`.
const same = {
  // Her feet are heard already, by the ground they walk on.
  silence: 'step land',
  thud: 'thump bump impact fall slam stomp stamp boulder crate crash heavy',
  crack: 'break broke shatter split crumble smash',
  splash: 'plunge dive splosh',
  knock: 'tap rap hammer pick',
  creak: 'groan strain hinge squeal sway swing',
  roar: 'bellow bear beast',
  rustle: 'leaves bush grass reed reeds bramble hay straw feather nest shake',
  pop: 'burst cork mushroom bud',
  camp: 'rest bed sleep',
  found: 'pickup collect reward take gain page',
  light: 'ignite lamp lantern torch match kindle',
  throw: 'toss fling',
  lift: 'raise hoist grab carry catch',
  talk: 'say speak voice mumble murmur chat',
  wood: 'plank board log branch trunk barrel box chest table boat',
  hollow: 'empty cavity',
  stone: 'rock pebble brick tile gravel',
  slab: 'grind grinding shift monument wall',
  rubble: 'collapse rockfall debris avalanche',
  iron: 'metal clang pipe anvil rail steel tin bucket pot',
  brass: 'cup kettle dial globe valve',
  chain: 'chains shackle anchor keys key',
  coin: 'money gold penny',
  glass: 'bottle jar window lens',
  cloth: 'snatch grip fabric blanket curtain umbrella coat sheet wool',
  flap: 'flag sail kite banner tarp',
  paper: 'letter note book map scroll envelope stamped',
  rope: 'cable cord vine winch pulley',
  twang: 'string taut wire',
  scrape: 'drag push scratch saw',
  spring: 'bounce boing trampoline sproing',
  gate: 'portcullis shutter grate bars',
  door: 'hatch lid drawer cupboard trapdoor',
  lever: 'handle crank pull',
  switch: 'button toggle flick latch lock unlock click',
  plate: 'pressure press sink pedal',
  gears: 'cog cogs machine mechanism turn wheel',
  ratchet: 'winding tighten',
  steam: 'vent puff exhaust geyser',
  pump: 'piston bellows suck',
  motor: 'elevator generator power drone buzz dynamo',
  wheels: 'rails cart rolling trolley wagon carriage tram',
  horn: 'foghorn ship siren tuba',
  engine: 'chug outboard',
  water: 'stream brook flow river tide wave waves lap flood',
  drip: 'trickle droplet leak dew',
  pour: 'fill spill waterfall fountain sluice drain rain',
  bubble: 'bubbles gurgle blub boil brew',
  fire: 'burn crackle ember campfire',
  flare: 'blaze flame whoomph firework',
  fizzle: 'hiss extinguish douse sizzle quench snuff',
  wind: 'howl draught draft air',
  gust: 'updraft blow',
  whoosh: 'leap swoosh swish dash fly glide warp teleport',
  ice: 'icicle freeze frozen frost',
  thunder: 'lightning storm rumble quake tremor',
  mouse: 'mice squeak rat vole shrew hedgehog',
  mole: 'badger grunt snuffle',
  bird: 'chirp tweet sparrow finch wren songbird robin chick cheep',
  crow: 'chatter raven caw jay magpie squawk',
  owl: 'hoot',
  gull: 'seagull seabird puffin',
  heron: 'goose duck quack honk stork swan',
  wings: 'flutter flock flight',
  frog: 'croak toad ribbit',
  cricket: 'grasshopper cicada insect insects bug',
  bee: 'bees fly flies mosquito wasp',
  bat: 'bats',
  moth: 'moths butterfly firefly wisp',
  cat: 'meow purr kitten',
  fox: 'bark dog yip',
  goat: 'sheep bleat ram lamb deer stag',
  fish: 'eel newt tail',
  crab: 'claw pincer beetle',
  snore: 'sleeping snoring',
  growl: 'angry warn',
  giant: 'whale leviathan huge deep',
  hum: 'humming sing song choir singing',
  giggle: 'laugh chuckle snicker',
  sigh: 'breathe breath yawn',
  steps: 'footsteps walking walk',
  scuttle: 'scurry skitter run spider',
  dig: 'digging burrow shovel sand',
  swim: 'paddle row stroke',
  chew: 'eat munch gnaw bite crunch nibble',
  chime: 'chimes ding ting tinkle twinkle star sparkle',
  crystal: 'gem shard resonate prism',
  pluck: 'harp guitar lute zither note tone',
  organ: 'accordion harmonica flute',
  drum: 'beat boom gong',
  clock: 'strike-hour hour alarm',
  phone: 'telephone telegraph',
  static: 'noise snow radio channel crackling',
  glitch: 'error corrupt broken bit cursor type',
  tear: 'rip erase delete caret',
  hop: 'crumb loose',
  roll: 'tumble',
  copy: 'paste duplicate',
  slide: 'move moving block sliding',
  open: 'opens unfold reveal appear',
  close: 'closes shut fold vanish disappear',
  square: 'home fit slot',
  mend: 'repair fix heal',
}
const words = new Map(
  Object.entries(same).flatMap(([name, list]) => list.split(' ').map((word) => [word, name])),
)

const known = (word) =>
  Object.hasOwn(voices, word) ? word : (words.get(word) ?? words.get(word.replace(/s$/, '')))

function guess(name) {
  const whole = known(name) ?? known(name.toLowerCase())
  if (whole) return whole
  const parts = name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .split(/[^a-z]+/)
    .filter((part) => part.length > 2)
  // The last word says what happens, the ones before it to what.
  for (const part of parts.reverse()) {
    const plain = known(part) ?? known(part.replace(/(ing|ed|es|s|y)$/, ''))
    if (plain) return plain
  }
  for (const part of parts)
    for (const voice of Object.keys(voices))
      if (part.length > 3 && voice.length > 3 && (part.startsWith(voice) || part.endsWith(voice)))
        return voice
  return null
}

const guesses = new Map()
/** The voice a name is sung with, or null when nothing in the name says anything. */
export function voiceNamed(name) {
  if (!guesses.has(name)) guesses.set(name, guess(name))
  return guesses.get(name)
}

// How much louder or softer each voice is played than it is written, so that all of them stand
// about as far forward as the music, and small things a little behind.
const loudness = {
  thud: 1.5,
  crack: 1.6,
  splash: 1.7,
  bell: 1.5,
  knock: 2.2,
  whistle: 0.7,
  creak: 3.2,
  roar: 2.2,
  rustle: 1.9,
  pop: 2,
  operate: 2.5,
  lift: 2.6,
  drop: 1.9,
  gear: 0.7,
  found: 0.8,
  square: 1.4,
  mend: 0.8,
  read: 1.3,
  leaf: 1.4,
  talk: 2.1,
  locked: 2.4,
  unplug: 1.9,
  play: 2.7,
  record: 2.2,
  rewind: 1.2,
  wood: 2,
  hollow: 1.4,
  stone: 1.6,
  slab: 0.7,
  rubble: 2.5,
  iron: 2.2,
  clank: 2,
  brass: 1.3,
  chain: 2.5,
  coin: 0.8,
  glass: 1.7,
  cloth: 1.3,
  flap: 1.3,
  paper: 2.1,
  rope: 5.3,
  twang: 2.1,
  snap: 1.8,
  spring: 2.1,
  door: 2,
  gate: 2.7,
  lever: 2.1,
  switch: 2.3,
  plate: 2.1,
  gears: 4.3,
  ratchet: 3.4,
  tick: 3.4,
  tock: 2.5,
  steam: 1.3,
  motor: 2.8,
  wheels: 2.9,
  brake: 2,
  horn: 1.5,
  engine: 2,
  water: 1.3,
  pour: 1.2,
  bubble: 2.3,
  swim: 1.7,
  fire: 4.2,
  flare: 0.8,
  fizzle: 1.8,
  gust: 0.7,
  whoosh: 0.7,
  ice: 1.2,
  thunder: 1.8,
  mouse: 1.7,
  mole: 1.8,
  bird: 1.4,
  crow: 2.2,
  gull: 1.5,
  heron: 2.2,
  wings: 1.9,
  frog: 3.5,
  cricket: 3.7,
  bee: 3,
  bat: 4.5,
  moth: 3.3,
  cat: 1.4,
  fox: 1.7,
  goat: 3.4,
  fish: 1.7,
  crab: 3.5,
  snore: 1.6,
  growl: 3.4,
  giant: 1.2,
  hum: 2,
  giggle: 2.3,
  steps: 3.8,
  scuttle: 3.3,
  dig: 1.2,
  chew: 3.4,
  voice: 2.7,
  lick: 1.4,
  hiccup: 2.1,
  slither: 1.2,
  footfall: 1.3,
  right: 1.5,
  wrong: 3.7,
  opened: 1.4,
  spark: 4.5,
  fade: 2.3,
  settle: 2.8,
  fuse: 5,
  clack: 3,
  cartridge: 2.6,
  screen: 1.3,
  'screen-off': 1.5,
  'screen-stuck': 2.1,
  recorded: 1.4,
  chime: 0.8,
  crystal: 0.7,
  pluck: 1.3,
  drum: 1.5,
  clock: 1.2,
  phone: 2,
  static: 2.1,
  glitch: 2.4,
  tear: 2.2,
  hop: 1.7,
  roll: 2.7,
  open: 1.2,
  close: 2,
  land: 1.9,
  jump: 2,
  'step dirt': 2.4,
  'step grass': 3.2,
  'step stone': 2.9,
  'step wood': 2.6,
  'step metal': 2.5,
  'step mud': 2.4,
  'step sand': 2.2,
  'step snow': 2.1,
  'step ice': 2.8,
  'step paper': 3.2,
  'step square': 3.4,
  'step water': 2.1,
}

const sumOf = (name) => {
  let n = 7
  for (const letter of name) n = (n * 31 + letter.charCodeAt(0)) >>> 0
  return n
}

// Nobody has a voice for it yet: two soft notes on wood, always the same two for the same name.
function stranger(name) {
  const sum = sumOf(name)
  const first = keyOf((sum % 7) - 2)
  const second = keyOf(((sum >> 4) % 7) - 1)
  return [first, second].map((key, i) =>
    hit(hz(key), 0.24, 0.05 - i * 0.012, {
      wave: 'triangle',
      to: hz(key),
      cutoff: 1900,
      delay: i * 0.09,
    }),
  )
}

/**
 * The tones of a named sound. A name without a voice gets two quiet notes of its own; only `silence` has none.
 *
 * - `note`      a step of the five-note scale for everything that rings, sings or hops
 * - `pitch`     1 as it is, 2 an octave higher: small things and high voices
 * - `duration`  how long it lasts, for what can be held: `hum`, `wind`, `motor`, `organ`, `slither`, `rewind`
 * @param {string} name
 * @param {{ r?: () => number, note?: number, pitch?: number, duration?: number }} [options]
 */
export function voiceOf(name, { r = () => 0.5, note = 0, pitch: high = 1, duration = undefined } = {}) {
  const voice = voiceNamed(name)
  // Voices that sing stay on the scale when they are higher or lower.
  const steps = voice === 'voice' || voice === 'talk' ? Math.round(5 * Math.log2(high)) : 0
  const tones = voice ? voices[voice]({ r, n: note + steps, long: duration }) : stranger(name)
  const loud = loudness[voice] ?? 1
  const rise = steps ? 1 : high
  return tones.map((one) => ({
    ...one,
    hz: one.hz * rise,
    to: (one.to ?? one.hz) * rise,
    gain: one.gain * loud,
  }))
}

/** The same sound from far behind the picture: slow, low and soft at the edges. */
export const behind = (tones) =>
  tones.map((one) => ({
    ...one,
    hz: one.hz * 0.62,
    to: (one.to ?? one.hz) * 0.62,
    duration: Math.min(7, one.duration * 1.9),
    attack: Math.max(0.05, (one.attack ?? 0.01) * 2.5),
    delay: (one.delay ?? 0) * 1.8,
    cutoff: Math.min(one.cutoff ?? 700, 700),
  }))
