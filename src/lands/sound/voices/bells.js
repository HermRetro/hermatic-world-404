// Whatever rings does so on the five notes of the music, so banging on everything at once is still nearly a tune.
import { hit, grit, breath, tone, metal, bell, row, click, keyOf, hz } from './shapes.js'

export const bells = {
  voices: {
    bell: ({ n }) => bell(keyOf(n - 5), 2.6, 0.085),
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
    fade: () => [breath(1300, 0.3, 0.026, { to: 420, attack: 0.03 })],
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
    // Bells of other sizes, from a ship's gong to a bent rod on a cord.
    gong: ({ n }) => [
      ...metal(keyOf(n - 10), 4.2, 0.075, [1, 2, 2.67, 4]),
      { hz: hz(keyOf(n - 10)) * 1.004, duration: 4, gain: 0.05, attack: 0.25 },
    ],
    'great-bell': ({ n }) => [...bell(keyOf(n - 12), 6, 0.1), breath(300, 1.2, 0.012)],
    triangle: ({ n }) => metal(keyOf(n + 10), 2.2, 0.035, [1, 2, 3.01]),
    handbell: ({ n }) => row(3, 0.13, () => bell(keyOf(n + 3), 0.8, 0.035)),
    'glass-note': ({ n }) => [
      ...bell(keyOf(n + 5), 1.2, 0.05).slice(0, 2),
      { hz: hz(keyOf(n + 5)) * 1.003, duration: 1.6, gain: 0.018, attack: 0.2 },
    ],
    // Not that. It is not unkind about it.
    doubt: () => [
      tone(keyOf(1), 0.2, 0.034, { wave: 'triangle', cutoff: 900, attack: 0.03 }),
      {
        ...tone(keyOf(0), 0.45, 0.034, { wave: 'triangle', cutoff: 800, attack: 0.04, delay: 0.22 }),
        to: hz(keyOf(0)) * 0.985,
      },
    ],
    'music-box': ({ n }) => bell(keyOf(n + 10), 0.9, 0.035).slice(0, 2),
    fiddle: ({ n, long = 0.8 }) => [
      tone(keyOf(n + 2), long, 0.03, { wave: 'sawtooth', cutoff: 1500, attack: long * 0.25 }),
      tone(keyOf(n + 2) + 0.06, long, 0.018, { wave: 'sawtooth', cutoff: 1200, attack: long * 0.35 }),
    ],
  },
  loud: {
    bell: 1.5,
    right: 1.5,
    wrong: 3.7,
    opened: 1.4,
    fade: 2.3,
    chime: 1.15,
    crystal: 1.08,
    pluck: 1.3,
    drum: 1.5,
    clock: 1.2,
    phone: 1.5,
    gong: 1,
    'great-bell': 1,
    triangle: 1.1,
    handbell: 1.1,
    'glass-note': 1.2,
    doubt: 1.8,
    'music-box': 1.1,
    fiddle: 1.9,
  },
  same: {
    chime: 'chimes ding ting tinkle twinkle star sparkle',
    crystal: 'gem shard resonate prism',
    pluck: 'harp guitar lute zither note tone',
    organ: 'accordion harmonica flute',
    drum: 'beat boom',
    clock: 'strike-hour hour alarm',
    phone: 'telephone telegraph',
    gong: 'tamtam',
    'great-bell': 'cathedral tower-bell church',
    handbell: 'doorbell shopbell counter-bell',
    'glass-note': 'glasses rim',
    doubt: 'unsure hm nearly',
    'music-box': 'musicbox jewel-box',
    fiddle: 'violin cello bow',
  },
}
