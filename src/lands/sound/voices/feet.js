// Feet, by what is under them.
import { hit, grit, breath, metal, bubbles, foot, hz } from './shapes.js'

// The sole comes free a little later on loose ground.
const loose = (step, grain) => (note) => [...step(note), grain(note.r())]

export const feet = {
  voices: {
    'step dirt': foot(94, 640, 0.11, 0.045),
    'step grass': loose(foot(82, 1700, 0.13, 0.024, { band: 0.6 }), (r) =>
      breath(1920 + r * 800, 0.113, 0.013, { delay: 0.048, to: 1240 }),
    ),
    'step stone': foot(165, 1900, 0.06, 0.03),
    'step wood': loose(foot(122, 760, 0.1, 0.035, { band: 1.6 }), (r) =>
      hit(267 + r * 24, 0.153, 0.017, { to: 252, delay: 0.019 }),
    ),
    'step metal': (note) => [...foot(190, 2300, 0.08, 0.022)(note), ...metal(59, 0.16, 0.014, [1, 2.7])],
    'step mud': loose(foot(76, 420, 0.17, 0.05), (r) => ({
      hz: 142 + r * 50,
      to: 320,
      duration: 0.078,
      attack: 0.021,
      gain: 0.017,
      delay: 0.076,
    })),
    'step sand': loose(foot(70, 1100, 0.17, 0.035, { band: 0.6 }), (r) =>
      breath(1450 + r * 510, 0.153, 0.026, { delay: 0.05, to: 940 }),
    ),
    'step snow': loose(foot(66, 560, 0.19, 0.055, { band: 0.7 }), (r) =>
      grit(840 + r * 480, 0.126, 0.034, { delay: 0.057, band: 2.5 }),
    ),
    'step ice': loose(foot(300, 3000, 0.07, 0.022), (r) =>
      hit(1070 + r * 100, 0.19, 0.01, { to: 1040, delay: 0.017 }),
    ),
    'step paper': loose(foot(80, 2700, 0.09, 0.02), (r) =>
      breath(1800 + r * 580, 0.095, 0.014, { delay: 0.059, to: 2800 }),
    ),
    'step square': (note) => [
      hit(note.r() < 0.5 ? hz(50) : hz(57), 0.05, 0.04, { wave: 'square', cutoff: 900 }),
      grit(1250 + note.r() * 450, 0.025, 0.02),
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
    'step water': 2.55,
  },
  same: {},
}
