// Water, fire, air and ice.
import { hit, grit, breath, metal, row, bubbles } from './shapes.js'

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
  },
  same: {
    splash: 'plunge dive splosh',
    water: 'stream brook flow river tide wave waves lap flood',
    drip: 'trickle droplet leak dew',
    pour: 'fill spill waterfall fountain sluice drain rain',
    bubble: 'bubbles gurgle blub boil brew',
    swim: 'paddle row stroke',
    fire: 'burn crackle ember campfire',
    flare: 'blaze flame whoomph firework',
    fizzle: 'hiss extinguish douse sizzle quench snuff',
    wind: 'howl draught draft air',
    gust: 'updraft blow',
    whoosh: 'leap swoosh swish dash fly glide warp teleport',
    ice: 'icicle freeze frozen frost',
    thunder: 'lightning storm rumble quake tremor',
  },
}
