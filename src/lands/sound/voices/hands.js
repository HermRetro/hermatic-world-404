// What her hands do, and what they find.
import { hit, grit, breath, tone, bell, row, tune, click, keyOf } from './shapes.js'

export const hands = {
  voices: {
    headphones: ({ r }) => [
      breath(870 + r() * 190, 0.18, 0.039, { to: 1650 }),
      hit(316, 0.064, 0.065, { delay: 0.056, to: 192 }),
      grit(1740, 0.037, 0.032, { delay: 0.061 }),
      { hz: 147, to: 139, attack: 0.03, duration: 0.33, gain: 0.011 },
    ],
    pads: () => [breath(1200, 0.23, 0.04, { to: 490 }), hit(194, 0.07, 0.05, { delay: 0.115 })],
    umbrella: () => [
      breath(410, 0.22, 0.072, { to: 1050 }),
      hit(157, 0.18, 0.068, { delay: 0.032 }),
      grit(1760, 0.07, 0.026, { delay: 0.07 }),
    ],
    'fold-up': () => [breath(1540, 0.26, 0.035, { to: 480 }), click(1180, 0.025)],
    operate: () => [hit(210, 0.07, 0.06, { wave: 'triangle' }), click(1700, 0.045)],
    lift: () => [breath(900, 0.16, 0.022, { to: 1500 }), hit(180, 0.08, 0.035, { to: 235 })],
    drop: () => [hit(122, 0.13, 0.085, { to: 60 }), grit(620, 0.07, 0.035)],
    throw: () => [breath(700, 0.2, 0.042, { to: 2100, attack: 0.09 })],
    light: ({ r }) => [
      breath(800, 0.4, 0.05, { to: 1900, attack: 0.07 }),
      ...row(3, 0.06, () => grit(3000 + r() * 1500, 0.02, 0.025, { band: 3, delay: 0.08 })),
      { ...tone(keyOf(3), 0.7, 0.035, { wave: 'triangle' }), delay: 0.1 },
    ],
    camp: ({ r }) => [breath(620, 0.37, 0.042), grit(1850 + r() * 450, 0.053, 0.039, { delay: 0.18 })],
    gear: () => [
      ...tune([0, 3, 2, 1, 5], 0.19, 0.5, 0.07),
      ...bell(keyOf(5), 2.4, 0.045).map((one) => ({ ...one, delay: 0.76 })),
      tone(keyOf(-5), 1.8, 0.06, { delay: 0.76, attack: 0.05 }),
    ],
    found: () => [click(1200, 0.046), hit(245, 0.098, 0.066, { delay: 0.03 })],
    secret: () => [breath(580, 0.48, 0.05, { to: 1750 }), grit(2300, 0.075, 0.023, { delay: 0.32 })],
    // A loose square falls into its hole: two edges meet, then its note joins in.
    square: ({ n }) => [
      grit(2600, 0.02, 0.06, { band: 3 }),
      hit(196, 0.07, 0.09, { wave: 'square', cutoff: 1400, to: 147 }),
      grit(1300, 0.03, 0.05, { delay: 0.075, band: 3 }),
      ...bell(keyOf(n), 1.9, 0.055).map((one) => ({ ...one, delay: 0.1 })),
    ],
    mend: () => [hit(156, 0.12, 0.071), grit(1320, 0.04, 0.041, { delay: 0.063 })],
    read: ({ r }) => [breath(3100 + r() * 500, 0.22, 0.024), breath(1500, 0.12, 0.016)],
    leaf: ({ r }) => [breath(2500 + r() * 900, 0.18, 0.028, { to: 4200 }), click(1500, 0.012)],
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
          ...grit(920 + i * 100, 0.04, 0.032),
        })),
        hit(180, 0.06, 0.07, { wave: 'triangle', delay: time }),
      ]
    },
    cartridge: () => [click(1700, 0.045), hit(240, 0.04, 0.045, { wave: 'triangle', delay: 0.045 })],
    screen: () => [
      click(920, 0.034),
      ...tune([5, 7], 0.05, 0.09, 0.018, { wave: 'square', cutoff: 1500 }),
      tone(50, 0.72, 0.012, { attack: 0.125 }),
    ],
    'screen-off': () => tune([7, 5], 0.05, 0.09, 0.016, { wave: 'square', cutoff: 1300 }),
    'screen-stuck': () => tune([0, 0], 0.09, 0.06, 0.028, { wave: 'square', cutoff: 800 }),
    recorded: () => [
      click(1500, 0.05),
      ...tune([3, 8], 0.08, 0.16, 0.022, { wave: 'square', cutoff: 1900 }),
    ],
    // The one thing on a tape that is really not there.
    silence: () => [],
  },
  loud: {
    operate: 2.5,
    lift: 2.6,
    drop: 1.9,
    gear: 0.7,
    found: 0.8,
    square: 1.4,
    mend: 0.8,
    read: 1.3,
    leaf: 1.4,
    locked: 2.4,
    unplug: 1.9,
    play: 2.7,
    record: 2.2,
    rewind: 1.2,
    cartridge: 2.6,
    screen: 1.3,
    'screen-off': 1.5,
    'screen-stuck': 2.1,
    recorded: 1.4,
  },
  same: {
    lift: 'raise hoist grab carry catch',
    throw: 'toss fling',
    light: 'ignite lamp lantern torch match kindle',
    camp: 'rest bed sleep',
    found: 'pickup collect reward take gain page',
    square: 'home fit slot',
    mend: 'repair fix heal',
  },
}
