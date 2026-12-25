// The page itself. None of it is sharp or louder than the rest.
import { hit, grit, breath, tone, metal, row, click, hinge, keyOf, hz } from './shapes.js'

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
    // The great squares: a weight that lifts itself, a wall that glides past, and a landing that is felt.
    'great-lift': () => [
      { hz: 49, to: 73, duration: 0.9, gain: 0.11, attack: 0.5 },
      { ...tone(38, 0.9, 0.04, { attack: 0.55, wave: 'triangle', cutoff: 420 }) },
      breath(190, 0.8, 0.05, { to: 330, attack: 0.5 }),
    ],
    'great-slide': () => [
      breath(340, 1.5, 0.05, { to: 250, attack: 0.7, band: 1.2 }),
      breath(1300, 1.1, 0.008, { attack: 0.6, delay: 0.2 }),
    ],
    'great-home': () => [
      hit(62, 0.42, 0.16, { to: 41 }),
      hit(124, 0.09, 0.05, { to: 80 }),
      grit(700, 0.03, 0.03, { band: 2 }),
    ],
    // The golden one: a strap that is asked too much, higher each time, and then it slips off her.
    'gold-creak': ({ r, n }) => hinge({ r }, hz(keyOf(n - 5)), 6, 0.034, 1100),
    'gold-drop': () => [
      breath(900, 0.24, 0.036, { to: 420, attack: 0.03 }),
      hit(233, 0.08, 0.075, { wave: 'triangle', to: 170, delay: 0.24 }),
      ...metal(76, 0.35, 0.02, [1, 2.02]).map((one) => ({ ...one, delay: 0.24 })),
    ],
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
    'great-lift': 1.2,
    'great-slide': 1.4,
    'great-home': 1.2,
    'gold-creak': 3.5,
    'gold-drop': 1.6,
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
