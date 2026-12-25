// Creatures, small ones first.
import { hit, grit, breath, tone, row, squeak, bubbles, keyOf, hz } from './shapes.js'

export const animals = {
  voices: {
    mouse: ({ r }) => [
      squeak(1190 + 240 * r(), 1650, 0.056, 0.023, { cutoff: 2700 }),
      squeak(1630, 1120 + 160 * r(), 0.042, 0.013, { delay: 0.076 + r() * 0.04, cutoff: 2400 }),
      grit(1460, 0.072, 0.014, { delay: 0.14 }),
    ],
    mole: ({ r }) => [
      squeak(330 + r() * 40, 250, 0.13, 0.05, { cutoff: 900 }),
      grit(700, 0.1, 0.016, { delay: 0.14 }),
    ],
    bird: ({ r, n }) => {
      const top = hz(keyOf(n + 10))
      const turn = r() < 0.5
      return [
        { hz: top * 0.83, to: top, duration: 0.095, gain: 0.027, attack: 0.021 },
        { hz: top, to: top * 0.77, duration: 0.065, gain: 0.021, attack: 0.01, delay: 0.074 },
        {
          hz: top * 0.8,
          to: top * (turn ? 1.14 : 0.66),
          duration: 0.12,
          gain: 0.018,
          attack: 0.028,
          delay: 0.17 + r() * 0.07,
        },
      ]
    },
    crow: ({ r }) =>
      row(1 + Math.floor(2 * r()), 0.34, () => [
        {
          wave: 'sawtooth',
          hz: 370 + r() * 32,
          to: 278,
          duration: 0.24,
          gain: 0.036,
          attack: 0.05,
          cutoff: 1320,
        },
        breath(950, 0.21, 0.027, { to: 560, band: 1.7 }),
      ]),
    owl: ({ r }) =>
      [0, 0.42 + r() * 0.1, 0.72].flatMap((delay, i) => [
        {
          ...tone(keyOf(1), i ? 0.21 : 0.34, i ? 0.037 : 0.053, { attack: 0.067, delay }),
          to: hz(keyOf(1) - 0.8),
        },
        breath(670, 0.24, 0.012, { delay, to: 390 }),
      ]),
    gull: ({ r }) => [
      squeak(546, 830 + r() * 110, 0.18, 0.03, { attack: 0.046, cutoff: 1740 }),
      squeak(850, 540, 0.34, 0.026, { delay: 0.14, attack: 0.051, cutoff: 1620 }),
      breath(960, 0.4, 0.016, { to: 500, delay: 0.07 }),
      squeak(680, 450, 0.18, 0.017, { delay: 0.58 + r() * 0.15, cutoff: 1350 }),
    ],
    heron: () => [
      { wave: 'sawtooth', hz: 230, to: 170, duration: 0.24, gain: 0.05, attack: 0.03, cutoff: 700 },
      grit(900, 0.2, 0.018),
    ],
    // One long leg is set down in shallow water.
    'heron-step': () => [
      hit(150, 0.08, 0.035, { to: 90 }),
      breath(900, 0.16, 0.024, { attack: 0.015, to: 520 }),
      { hz: 420, to: 760, duration: 0.05, gain: 0.018, delay: 0.09 },
    ],
    wings: () => row(4, 0.075, () => breath(760, 0.065, 0.034, { attack: 0.02, to: 480 })),
    frog: ({ n, r }) => {
      const base = hz(keyOf(n - 5))
      const gap = 0.048 + r() * 0.016
      return [
        { hz: base, duration: 4 * gap, gain: 0.019, attack: 0.064 },
        ...row(4, gap, (i) => ({
          wave: 'triangle',
          hz: base * 2,
          to: base * 1.97,
          duration: gap * 1.12,
          gain: [0.019, 0.032, 0.026, 0.012][i],
          attack: 0.009,
          cutoff: 880,
        })),
        breath(460, 4 * gap, 0.012, { to: 320, band: 2.6 }),
      ]
    },
    cricket: ({ r }) =>
      row(3 + Math.floor(2 * r()), 0.047 + r() * 0.01, () => ({
        hz: 2610 + r() * 160,
        to: 2460,
        duration: 0.035,
        gain: 0.005,
        attack: 0.012,
      })),
    bee: ({ r }) => [
      {
        wave: 'sawtooth',
        hz: 207 + r() * 18,
        to: 187,
        duration: 0.71,
        gain: 0.021,
        attack: 0.28,
        cutoff: 820,
      },
      { hz: 417 + r() * 12, to: 381, duration: 0.56, gain: 0.007, attack: 0.26 },
    ],
    bat: ({ r }) =>
      row(3, 0.066 + r() * 0.018, () => squeak(2460 + r() * 330, 1580, 0.047, 0.009, { cutoff: 3100 })),
    moth: () => row(6, 0.04, () => breath(1500, 0.035, 0.014, { attack: 0.012 })),
    cat: ({ r }) => {
      const top = 458 + r() * 80
      return [
        squeak(312, top, 0.18, 0.038, { cutoff: 1100, attack: 0.06 }),
        squeak(top, 268, 0.36, 0.043, { delay: 0.13, attack: 0.055, cutoff: 970 }),
        breath(810, 0.43, 0.019, { to: 480, band: 2 }),
      ]
    },
    fox: () => row(2, 0.24, () => squeak(hz(71), hz(66), 0.12, 0.038, { cutoff: 1500 })),
    goat: ({ r }) =>
      row(5, 0.052 + r() * 0.009, (i) => ({
        wave: 'sawtooth',
        hz: 282 - i * 8 + r() * 16,
        to: 244 - i * 5,
        duration: 0.075,
        gain: 0.036,
        attack: 0.014,
        cutoff: 1100,
      })),
    fish: (note) => [breath(1400, 0.12, 0.03, { attack: 0.01 }), ...bubbles(note, 2, 0.06, 500, 0.02)],
    crab: () => row(4, 0.07, () => grit(1900, 0.018, 0.032, { band: 4 })),
    roar: () => [
      { wave: 'sawtooth', hz: 78, to: 52, duration: 1.1, attack: 0.18, gain: 0.085, cutoff: 330 },
      { wave: 'sawtooth', hz: 82, to: 49, duration: 1.0, attack: 0.25, gain: 0.05, cutoff: 260 },
      breath(320, 1.1, 0.04, { to: 170 }),
    ],
    growl: () => [
      { wave: 'sawtooth', hz: 74, to: 62, duration: 0.7, gain: 0.07, attack: 0.15, cutoff: 280 },
    ],
    // Something very large, a long way down.
    giant: () => [
      { hz: hz(38), to: hz(33), duration: 3.2, gain: 0.11, attack: 1.1 },
      { wave: 'triangle', hz: hz(50), to: hz(45), duration: 3, gain: 0.045, attack: 1.2, cutoff: 420 },
    ],
    scuttle: () => row(7, 0.045, () => grit(1500, 0.022, 0.026, { band: 2 })),
    dig: ({ r }) => row(3, 0.14, () => [breath(620 + r() * 200, 0.11, 0.055, { attack: 0.02 })]),
    chew: () => row(4, 0.12, () => grit(1000, 0.045, 0.035, { band: 1.8 })),
    lick: () => [
      { hz: 420, to: 1100, duration: 0.05, gain: 0.03 },
      grit(1200, 0.03, 0.02, { delay: 0.05 }),
    ],
    slither: ({ long = 1.4 }) => [breath(700, long, 0.04, { to: 420 }), breath(1900, long * 0.8, 0.012)],
    puffin: ({ r }) => [
      { wave: 'sawtooth', hz: 118, to: 96, duration: 0.55, gain: 0.05, attack: 0.12, cutoff: 520 },
      {
        wave: 'sawtooth',
        hz: 122 + r() * 8,
        to: 140,
        duration: 0.3,
        gain: 0.035,
        attack: 0.1,
        cutoff: 480,
        delay: 0.5,
      },
    ],
    goose: () =>
      row(2, 0.2, (i) => squeak(330 - i * 20, 260, 0.16, 0.04, { wave: 'sawtooth', cutoff: 950 })),
    duck: ({ r }) =>
      row(2 + Math.floor(r() * 2), 0.143 + r() * 0.034, (i) => ({
        wave: 'sawtooth',
        hz: 290 - i * 14 + r() * 16,
        to: 230,
        duration: 0.09,
        gain: 0.036,
        attack: 0.012,
        cutoff: 1000,
      })),
    dog: ({ r }) =>
      row(r() < 0.5 ? 1 : 2, 0.27 + r() * 0.13, () => [
        { wave: 'sawtooth', hz: 210, to: 130, duration: 0.13, gain: 0.06, attack: 0.012, cutoff: 760 },
        grit(700, 0.08, 0.03),
      ]),
    // It has heard everything and sings a little of each.
    starling: ({ r, n }) =>
      row(5, 0.085, () => {
        const key = keyOf(n + 8 + Math.floor(r() * 6))
        return squeak(hz(key), hz(key + (r() < 0.5 ? -2 : 3)), 0.07, 0.022, { cutoff: 4200 })
      }),
    swallow: ({ r }) =>
      row(5, 0.058 + r() * 0.01, (i) =>
        squeak(1420 + r() * 420, i % 2 ? 1220 : 1950, 0.047, 0.012, { cutoff: 2500 }),
      ),
    pigeon: ({ n }) =>
      [0, 0.26, 0.62].map((delay, i) => ({
        ...tone(keyOf(n - 2) - (i === 2 ? 2 : 0), i === 1 ? 0.3 : 0.2, 0.05, { attack: 0.06, delay }),
        wave: 'triangle',
        cutoff: 620,
      })),
    lark: ({ r, n }) =>
      row(8, 0.07, (i) => {
        const key = keyOf(n + 11 + ((i * 3 + Math.floor(r() * 2)) % 5))
        return { hz: hz(key), to: hz(key + 1), duration: 0.055, gain: 0.018, attack: 0.012 }
      }),
    cuckoo: () => [
      tone(keyOf(7), 0.2, 0.045, { attack: 0.03 }),
      tone(keyOf(5), 0.34, 0.045, { attack: 0.03, delay: 0.3 }),
    ],
    whale: ({ n }) => [
      { hz: hz(keyOf(n - 7)), to: hz(keyOf(n - 5)), duration: 1.6, gain: 0.07, attack: 0.6 },
      { hz: hz(keyOf(n - 5)), to: hz(keyOf(n - 8)), duration: 2, gain: 0.06, attack: 0.4, delay: 1.4 },
      {
        wave: 'triangle',
        hz: hz(keyOf(n)),
        to: hz(keyOf(n + 2)),
        duration: 1.6,
        gain: 0.014,
        attack: 0.7,
      },
    ],
    hooves: () =>
      row(4, 0.13, (i) => [
        hit(150 - (i % 2) * 22, 0.06, 0.06, { wave: 'triangle' }),
        grit(900, 0.03, 0.03),
      ]),
    turtle: () => [
      breath(520, 0.7, 0.045, { to: 300, attack: 0.1 }),
      hit(110, 0.1, 0.03, { delay: 0.5 }),
    ],
    otter: ({ r }) =>
      row(3, 0.12, (i) => squeak(780 + r() * 120, 1050 - i * 60, 0.09, 0.03, { cutoff: 2400 })),
    newt: ({ n }) => [
      { hz: hz(keyOf(n + 2)), to: hz(keyOf(n + 4)), duration: 0.12, gain: 0.045, attack: 0.02 },
    ],
    // Warm and pleased.
    purr: () =>
      row(9, 0.075, (i) => ({
        wave: 'sawtooth',
        hz: 58 + (i % 2) * 4,
        duration: 0.075,
        gain: 0.05,
        attack: 0.03,
        cutoff: 300,
      })),
    snail: () => [
      breath(1100, 0.6, 0.014, { to: 700 }),
      { hz: 240, to: 300, duration: 0.2, gain: 0.016, attack: 0.08 },
    ],
  },
  loud: {
    mouse: 1.7,
    'heron-step': 2,
    mole: 1.8,
    bird: 1.4,
    crow: 2.2,
    gull: 1.5,
    heron: 2.2,
    wings: 1.9,
    frog: 3,
    cricket: 3.7,
    bee: 3,
    bat: 4.5,
    moth: 3.3,
    cat: 1.4,
    fox: 1.7,
    goat: 2.65,
    fish: 1.7,
    crab: 3.5,
    roar: 1.7,
    growl: 2.6,
    giant: 1.2,
    scuttle: 3.3,
    dig: 1.2,
    chew: 3.4,
    lick: 1.4,
    slither: 1.2,
    puffin: 2,
    goose: 2.4,
    duck: 2.4,
    dog: 1.7,
    starling: 2.2,
    swallow: 3.6,
    pigeon: 1.4,
    lark: 2.4,
    cuckoo: 1.1,
    whale: 1,
    turtle: 1.4,
    hooves: 2,
    otter: 2,
    newt: 1.2,
    purr: 3.4,
    snail: 2,
  },
  same: {
    mouse: 'mice squeak rat vole shrew hedgehog',
    mole: 'badger grunt snuffle',
    bird: 'chirp tweet sparrow finch wren songbird robin chick cheep',
    crow: 'chatter raven caw jay magpie squawk',
    owl: 'hoot',
    gull: 'seagull seabird',
    heron: 'stork swan',
    wings: 'flutter flock flight',
    frog: 'croak toad ribbit',
    cricket: 'grasshopper cicada insect insects bug',
    bee: 'bees fly flies mosquito wasp',
    bat: 'bats',
    moth: 'moths butterfly firefly wisp',
    cat: 'meow kitten',
    fox: 'yip',
    goat: 'sheep bleat ram lamb deer stag',
    fish: 'eel tail',
    crab: 'claw pincer beetle',
    roar: 'bellow bear beast',
    growl: 'angry warn',
    giant: 'huge deep',
    scuttle: 'scurry skitter run spider',
    dig: 'digging burrow shovel',
    chew: 'eat munch gnaw bite crunch nibble',
    puffin: 'auk',
    goose: 'geese honk',
    duck: 'quack mallard drake',
    dog: 'hound bark',
    starling: 'mimic parrot',
    swallow: 'martin swift',
    pigeon: 'dove coo',
    lark: 'skylark nightingale',
    whale: 'leviathan',
    turtle: 'tortoise',
    hooves: 'hoof gallop trot',
    otter: 'beaver',
    newt: 'axolotl tadpole',
    purr: 'salamander',
    snail: 'slug',
  },
}
