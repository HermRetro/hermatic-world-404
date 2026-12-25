// Creatures, small ones first.
import { grit, breath, tone, row, squeak, bubbles, keyOf, hz } from './shapes.js'

export const animals = {
  voices: {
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
  },
  loud: {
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
    roar: 2.2,
    growl: 3.4,
    giant: 1.2,
    scuttle: 3.3,
    dig: 1.2,
    chew: 3.4,
    lick: 1.4,
    slither: 1.2,
  },
  same: {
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
    roar: 'bellow bear beast',
    growl: 'angry warn',
    giant: 'whale leviathan huge deep',
    scuttle: 'scurry skitter run spider',
    dig: 'digging burrow shovel sand',
    chew: 'eat munch gnaw bite crunch nibble',
  },
}
