// Somebody is there: voices, breath and steps.
import { hit, grit, breath, tone, row, tune, squeak, keyOf, hz } from './shapes.js'

export const people = {
  voices: {
    talk: ({ r, n }) =>
      row(3, 0.085, () => ({
        wave: 'triangle',
        hz: hz(keyOf(n + Math.floor(r() * 4) - 3)),
        duration: 0.075,
        gain: 0.042,
        attack: 0.01,
        cutoff: 1700,
      })),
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
    snore: () => [
      { wave: 'sawtooth', hz: 72, to: 88, duration: 0.95, gain: 0.05, attack: 0.55, cutoff: 260 },
      breath(480, 0.9, 0.026, { delay: 1.15, to: 300 }),
    ],
    hum: ({ n, long = 1.8 }) => [
      tone(keyOf(n - 2), long, 0.034, { wave: 'triangle', attack: long * 0.3, cutoff: 900 }),
    ],
    giggle: ({ r }) =>
      row(4, 0.09, (i) => squeak(hz(keyOf(6 - i)) * (0.98 + r() * 0.04), hz(keyOf(5 - i)), 0.07, 0.028)),
    sigh: () => [breath(900, 0.8, 0.035, { to: 420, attack: 0.25 })],
    hiccup: () => [squeak(300, 520, 0.07, 0.045), grit(900, 0.05, 0.03, { delay: 0.09 })],
    noticed: () => tune([3, 5], 0.09, 0.14, 0.03),
    steps: () =>
      row(4, 0.31, (i) => [hit(96, 0.08, 0.04 - i * 0.003), grit(760, 0.06, 0.026 - i * 0.003)]),
    footfall: () => [hit(64, 0.5, 0.12, { to: 34 }), breath(180, 0.6, 0.05, { attack: 0.03 })],
    whistle: ({ n }) => [
      { ...tone(keyOf(n + 7), 0.16, 0.04), to: hz(keyOf(n + 8)) },
      { ...tone(keyOf(n + 8), 0.34, 0.045), delay: 0.17 },
      breath(2600, 0.5, 0.008),
    ],
    jump: () => [{ wave: 'triangle', hz: 247, to: 440, gain: 0.05, duration: 0.14 }],
    land: () => [hit(96, 0.12, 0.075, { to: 52 }), grit(560, 0.09, 0.045)],
  },
  loud: {
    talk: 2.1,
    voice: 2.7,
    snore: 1.6,
    hum: 2,
    giggle: 2.3,
    hiccup: 2.1,
    steps: 3.8,
    footfall: 1.3,
    whistle: 0.7,
    jump: 2,
    land: 1.9,
  },
  same: {
    talk: 'say speak voice mumble murmur chat',
    snore: 'sleeping snoring',
    hum: 'humming sing song choir singing',
    giggle: 'laugh chuckle snicker',
    sigh: 'breathe breath yawn',
    steps: 'footsteps walking walk',
  },
}
