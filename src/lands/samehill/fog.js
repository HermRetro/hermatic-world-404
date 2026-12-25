import { fogfield } from '../kit/screen/effects.js'

const x = (col) => -12240 + col * 16
const y = (row) => -316 + row * 16

/** The height at which the fog ends. Whoever lets it sink writes `land.state.sunk`, in pixels. */
export const surface = y(10)
export const tones = ['#586b92', '#7288a9', '#4b5d84']

/** Under the hill and in the soft way the air is clear. */
export const indoors = (h) => h.y > y(30) || (h.y > y(24) && h.x > x(126.5) && h.x < x(151))

// Fog lies on the ring and nowhere else: it begins at Last Post, and behind the hill she walks down out of
// it. It is thinner than fog can be, because the largest things here are only seen through it.
export const fogs = ({ land, w }) => [
  fogfield({
    id: 'hill',
    tones,
    sight: 9,
    full: 17,
    thick: 0.8,
    drift: 4,
    edge: 192,
    // It lies on the ground. What is under the ground it leaves alone.
    foot: 120,
    surface: surface + (land.state.sunk ?? 0),
    strength: indoors(w.hero) ? 0 : 1,
    area: { left: x(62), top: y(0), right: x(206), bottom: y(35) },
  }),
]
