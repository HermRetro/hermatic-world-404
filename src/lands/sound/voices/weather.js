// Water, fire, air and ice.
import { hit, grit, breath, metal, row, squeak, bubbles, keyOf, hz } from './shapes.js'

export const weather = {
  voices: {
    splash: (note) => [
      breath(1500, 0.42, 0.04, { attack: 0.015, to: 600, fall: true }),
      hit(190, 0.14, 0.05, { to: 90 }),
      ...bubbles(note, 4, 0.07, 420, 0.03).map((b) => ({ ...b, delay: b.delay + 0.1 })),
    ],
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
    // Ice under weight, long before it breaks.
    'ice-creak': ({ r }) => [
      squeak(1900, 700, 0.34, 0.016, { cutoff: 3200 }),
      ...row(3, 0.08 + r() * 0.04, () => grit(2400 + r() * 800, 0.03, 0.03, { band: 3 })),
      hit(70, 0.5, 0.04, { to: 44, delay: 0.1 }),
    ],
    // Thin crackling that runs inward and ends in one dull knock, and the same backwards into a drip.
    freeze: ({ r, long = 1.1 }) => [
      ...row(9, long / 9, (i) =>
        grit(2300 + i * 170 + r() * 500, 0.024, 0.018 + i * 0.002, { band: 3 }),
      ),
      ...metal(91, 0.3, 0.008, [1, 1.48]).map((one) => ({ ...one, delay: long * 0.5 })),
      hit(118, 0.16, 0.075, { to: 74, delay: long }),
    ],
    thaw: ({ r, long = 1.1 }) => [
      hit(118, 0.12, 0.04, { to: 90 }),
      ...row(8, long / 8, (i) =>
        grit(3700 - i * 190 + r() * 400, 0.024, 0.032 - i * 0.003, { band: 3, delay: 0.08 }),
      ),
      { hz: 860, to: 1500, duration: 0.06, gain: 0.05, attack: 0.003, delay: long + 0.12 },
    ],
    // Water rises or sinks: a low gurgle for as long as that takes.
    level: ({ r, long = 1.6 }) => {
      const time = Math.min(7, long)
      const count = Math.max(4, Math.min(14, Math.round(time * 3)))
      return [
        breath(300, time, 0.045, { to: 360, band: 1.4 }),
        ...bubbles({ r }, count, time / count, 170, 0.034),
      ]
    },
    // Falling water on stretched cloth.
    canopy: ({ r }) =>
      row(11, 0.08, () => [
        grit(1100 + r() * 1300, 0.03, 0.016 + r() * 0.018, { band: 1.5, delay: r() * 0.05 }),
        hit(210 + r() * 90, 0.035, 0.012, { delay: r() * 0.05 }),
      ]),
    // Down becomes up: a small gulp, and a breath that is drawn in after it.
    'turn-over': () => [
      { hz: 210, to: 128, duration: 0.1, gain: 0.055, attack: 0.01 },
      { hz: 140, to: 460, duration: 0.24, gain: 0.04, attack: 0.05, delay: 0.1 },
      breath(520, 0.4, 0.026, { to: 1500, delay: 0.08, attack: 0.28 }),
    ],
    // Hours fly past.
    hours: ({ long = 1.2 }) => [
      breath(900, long, 0.034, { to: 1700, attack: long * 0.4 }),
      breath(2600, long, 0.01),
    ],
    lapping: ({ r }) =>
      row(2, 0.5 + r() * 0.2, () => breath(620 + r() * 200, 0.42, 0.034, { to: 380, attack: 0.12 })),
    plip: ({ n }) => [
      { hz: hz(keyOf(n + 5)), to: hz(keyOf(n + 7)), duration: 0.09, gain: 0.05, attack: 0.003 },
    ],
    rain: ({ r }) =>
      row(8, 0.05, () => grit(2600 + r() * 2200, 0.025, 0.014 + r() * 0.016, { band: 1.6 })),
    sand: () => [breath(2900, 0.9, 0.022, { band: 0.6 }), breath(1300, 0.7, 0.014)],
  },
  loud: {
    splash: 1.7,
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
    'ice-creak': 1.8,
    lapping: 1.4,
    plip: 1,
    freeze: 2,
    thaw: 1.8,
    level: 1.4,
    canopy: 1.8,
    'turn-over': 1.4,
    rain: 3,
    sand: 1.4,
  },
  same: {
    splash: 'plunge dive splosh',
    water: 'stream brook flow river tide wave waves flood',
    drip: 'trickle droplet leak dew',
    pour: 'fill spill waterfall fountain sluice drain',
    bubble: 'bubbles gurgle blub boil brew',
    swim: 'paddle row stroke',
    fire: 'burn crackle ember campfire',
    flare: 'blaze flame whoomph firework',
    fizzle: 'hiss extinguish douse sizzle quench snuff',
    wind: 'howl draught draft air',
    gust: 'updraft blow',
    whoosh: 'leap swoosh swish dash fly glide warp teleport',
    ice: 'icicle frost',
    freeze: 'frozen freezing',
    thaw: 'melt',
    'turn-over': 'somersault',
    thunder: 'lightning storm rumble quake tremor',
    'ice-creak': 'ice-crack crackling-ice',
    lapping: 'lap shore ripple',
    plip: 'plop drop-ring',
    rain: 'patter drizzle',
    sand: 'hourglass trickling grain',
  },
}
