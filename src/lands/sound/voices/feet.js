// Feet, by what is under them.
import { hit, grit, breath, metal, bubbles, foot, hz } from './shapes.js'

export const feet = {
  voices: {
    'step dirt': foot(94, 640, 0.11, 0.045),
    'step grass': foot(82, 1700, 0.13, 0.024, { band: 0.6 }),
    'step stone': foot(165, 1900, 0.06, 0.03),
    'step wood': foot(122, 760, 0.1, 0.035, { band: 1.6 }),
    'step metal': (note) => [...foot(190, 2300, 0.08, 0.022)(note), ...metal(59, 0.16, 0.014, [1, 2.7])],
    'step mud': foot(76, 420, 0.17, 0.05),
    'step sand': foot(70, 1100, 0.17, 0.035, { band: 0.6 }),
    'step snow': foot(66, 560, 0.19, 0.055, { band: 0.7 }),
    'step ice': foot(300, 3000, 0.07, 0.022),
    'step paper': foot(80, 2700, 0.09, 0.02),
    'step square': (note) => [
      hit(note.r() < 0.5 ? hz(50) : hz(57), 0.05, 0.05, { wave: 'square', cutoff: 900 }),
      grit(1500, 0.025, 0.02),
    ],
    'step water': (note) => [
      breath(1100, 0.2, 0.034, { attack: 0.02, to: 700 }),
      ...bubbles(note, 2, 0.06, 330, 0.024),
    ],
  },
  loud: {
    'step dirt': 2.4,
    'step grass': 3.2,
    'step stone': 2.9,
    'step wood': 2.6,
    'step metal': 2.5,
    'step mud': 2.4,
    'step sand': 2.2,
    'step snow': 2.1,
    'step ice': 2.8,
    'step paper': 3.2,
    'step square': 3.4,
    'step water': 2.1,
  },
  same: {},
}
