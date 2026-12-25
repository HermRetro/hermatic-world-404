// Whatever rings does so on the five notes of the music, so banging on everything at once is still nearly a tune.
import { hit, grit, breath, tone, bell, row, click, keyOf, hz } from './shapes.js'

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
  },
  loud: {
    bell: 1.5,
    right: 1.5,
    wrong: 3.7,
    opened: 1.4,
    fade: 2.3,
    chime: 0.8,
    crystal: 0.7,
    pluck: 1.3,
    drum: 1.5,
    clock: 1.2,
    phone: 2,
  },
  same: {
    chime: 'chimes ding ting tinkle twinkle star sparkle',
    crystal: 'gem shard resonate prism',
    pluck: 'harp guitar lute zither note tone',
    organ: 'accordion harmonica flute',
    drum: 'beat boom gong',
    clock: 'strike-hour hour alarm',
    phone: 'telephone telegraph',
  },
}
