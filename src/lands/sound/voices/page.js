// The page itself. None of it is sharp or louder than the rest.
import { hit, breath, tone, row, click, keyOf, hz } from './shapes.js'

export const page = {
  voices: {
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
    // A set far away, between two stations, as soft as rain on felt.
    'radio-far': ({ r, n }) => [
      breath(1500, 1, 0.02, { band: 0.6 }),
      ...row(3, 0.22, () =>
        tone(keyOf(n + Math.floor(r() * 4)), 0.18, 0.01, {
          wave: 'triangle',
          cutoff: 1300,
          attack: 0.05,
        }),
      ),
    ],
    tuning: () => [
      { hz: 420, to: 1150, duration: 0.5, gain: 0.014, attack: 0.1 },
      breath(1700, 0.55, 0.024, { to: 2500, band: 0.9 }),
    ],
  },
  loud: {
    static: 2.1,
    glitch: 2.4,
    tear: 2.2,
    hop: 1.7,
    roll: 2.7,
    'radio-far': 2.2,
    tuning: 1.6,
  },
  same: {
    static: 'noise snow radio channel crackling',
    glitch: 'error corrupt broken bit cursor type',
    tear: 'rip erase delete caret',
    hop: 'crumb loose',
    roll: 'tumble',
    copy: 'paste duplicate',
    'radio-far': 'far-radio wireless',
    tuning: 'tune-in dial-turn',
  },
}
