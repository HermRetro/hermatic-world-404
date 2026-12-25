// What she carries later on: the key that winds, the fork that hums, the glass and the ink, and the
// small things a land keeps for her.
import { hit, grit, breath, tone, metal, bell, row, tune, click, squeak, keyOf, hz } from './shapes.js'

const tapping = (pitch) => () => [
  hit(pitch, 0.07, 0.07, { wave: 'triangle' }),
  grit(pitch * 5, 0.03, 0.03),
]
const pane = (step, delay) => bell(keyOf(step), 0.9, 0.022).map((one) => ({ ...one, delay }))
const steps = [0, 1, 2, 3, 4].map((n) => ['note-' + (n + 1), () => bell(keyOf(n), 1.3, 0.05)])

export const tools = {
  voices: {
    'key-ratchet': () =>
      row(3, 0.1, (i) => [
        grit(1500 + i * 260, 0.02, 0.05, { band: 3 }),
        ...metal(74 + i * 2, 0.07, 0.022, [1, 2.4]),
      ]),
    'key-spring': ({ r }) =>
      row(9, 0.028, (i) => grit(2100 - i * 90 + r() * 200, 0.018, 0.03, { band: 3 })),
    'key-click': () => [
      click(1500, 0.04),
      hit(196, 0.09, 0.06, { wave: 'triangle' }),
      ...metal(67, 0.2, 0.016),
    ],
    'key-tick': () => [
      grit(2200, 0.014, 0.022, { band: 4 }),
      hit(700, 0.02, 0.012, { wave: 'triangle' }),
    ],
    'key-tock': () => [
      grit(1300, 0.018, 0.026, { band: 4 }),
      hit(470, 0.035, 0.018, { wave: 'triangle' }),
    ],
    'key-knock': () => [...metal(62, 0.16, 0.035, [1, 2.4]), hit(230, 0.05, 0.04, { wave: 'triangle' })],
    'fork-hum': ({ n }) => [
      tone(keyOf(n + 2), 1.4, 0.05, { attack: 0.4 }),
      tone(keyOf(n + 2) + 0.05, 1.4, 0.025, { attack: 0.6 }),
    ],
    'glass-tap': tapping(520),
    'stone-tap': tapping(210),
    'wire-tap': tapping(340),
    // A thin pane goes to pieces in single high tones, not in a crash.
    'glass-chime': ({ r }) => [0, 1, 2, 3, 4].flatMap((i) => pane(7 + Math.floor(r() * 5), i * 0.07)),
    'glass-scrape': () => [
      breath(900, 0.6, 0.045, { to: 640, band: 2.4 }),
      tone(keyOf(6), 0.7, 0.012, { attack: 0.25 }),
    ],
    'lens-click': () => [...metal(79, 0.1, 0.022, [1, 1.9]), click(1700, 0.03)],
    'lens-tap': () => metal(84, 0.09, 0.03, [1, 1.51]),
    'lens-ratchet': () => [grit(1700, 0.02, 0.045, { band: 3 }), ...metal(74, 0.06, 0.018, [1, 2.4])],
    'beam-chime': () => [...pane(7, 0), ...pane(9, 0.14)],
    'ink-pour': () => [
      { hz: 190, to: 420, duration: 0.3, gain: 0.06, attack: 0.05 },
      breath(620, 0.45, 0.034, { to: 380, attack: 0.05 }),
    ],
    'ink-bubble': () => [
      { hz: 420, to: 190, duration: 0.3, gain: 0.05, attack: 0.12 },
      breath(380, 0.4, 0.026, { to: 620, attack: 0.3 }),
    ],
    'ink-drip': () => [{ hz: 620, to: 990, duration: 0.05, gain: 0.05, attack: 0.003 }],
    'ink-thud': () => [hit(98, 0.2, 0.1, { to: 58 }), grit(420, 0.07, 0.03)],
    'line-twang': () => [hit(hz(45), 0.4, 0.07, { wave: 'triangle', to: hz(50), cutoff: 900 })],

    'gleam-light': () => [...pane(9, 0), ...pane(9, 0.3)],
    'curio-pop': () => [
      { ...hit(330, 0.06, 0.06), to: 700 },
      { ...tone(keyOf(5), 0.2, 0.03, { delay: 0.14 }), to: hz(keyOf(6)) },
    ],
    'plinth-stone': () => [
      hit(210, 0.06, 0.06, { wave: 'triangle' }),
      grit(1300, 0.05, 0.035, { band: 1.6 }),
    ],
    'done-mend': () => bell(keyOf(-5), 2.8, 0.07),
    'knock-back': () =>
      row(3, 0.34, () => [
        hit(150, 0.14, 0.08, { wave: 'triangle', cutoff: 700 }),
        grit(480, 0.05, 0.03),
      ]),
    'sky-wind': () => [breath(520, 1.3, 0.05, { to: 760, attack: 0.65, band: 2.4 })],
    'pencil-paper': () => [breath(2900, 0.16, 0.03, { band: 2.4 })],
    'lantern-far': () => [
      ...metal(74, 0.3, 0.014, [1, 2.4]),
      ...metal(72, 0.26, 0.01, [1, 2.4]).map((one) => ({ ...one, delay: 0.26 })),
    ],
    'girl-bell': () => tune([5, 7], 0.12, 0.2, 0.026, { wave: 'square', cutoff: 1900 }),
    ...Object.fromEntries(steps),
    'paper-out': () => [breath(2300, 0.28, 0.034, { to: 3600, band: 1.2 })],
    'map-open': ({ r }) =>
      row(4, 0.09, () => breath(2100 + r() * 1300, 0.12, 0.034, { band: 1.2 })).concat(
        squeak(300, 340, 0.05, 0.008),
      ),
  },
  loud: {
    'key-ratchet': 2.4,
    'key-spring': 3,
    'key-click': 1.8,
    'key-tick': 2.4,
    'key-tock': 2.4,
    'key-knock': 1.6,
    'glass-tap': 1.8,
    'stone-tap': 1.8,
    'wire-tap': 1.8,
    'lens-click': 1.6,
    'lens-tap': 1.6,
    'lens-ratchet': 2.4,
    'ink-thud': 1.4,
    'line-twang': 1.4,
    'gleam-light': 0.8,
    'plinth-stone': 1.8,
    'knock-back': 1.8,
    'pencil-paper': 1.8,
    'girl-bell': 1.2,
    'paper-out': 1.4,
    'map-open': 1.6,
  },
  same: {},
}
