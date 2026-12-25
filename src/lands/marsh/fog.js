import { fogfield } from '../kit/screen/effects.js'

// Two places where the fog never lifts, whatever the sky does elsewhere. The weather of the land comes on top.
const x = (col) => -8400 + col * 16
const y = (row) => -316 + row * 16
const tones = ['#566a6d', '#82948c', '#33454f']

// Within the walls of the house the air is clear.
const indoors = (h) => h.x > x(92) && h.x < x(110) && h.y > y(6) && h.y < y(25)

export const fogs = ({ g, land }) => [
  // Behind the hill, where the road ends. It goes on into Same Hill, so it does not end at the border.
  fogfield({
    id: 'hill',
    tones,
    sight: 7,
    full: 15,
    thick: 0.9,
    edge: 176,
    foot: 96,
    area: { left: x(-12), top: y(0), right: x(15), bottom: y(36) },
  }),
  // A lid over the Still Water. Below it one sees from shore to shore, and nothing at all above.
  fogfield({
    id: 'lid',
    tones,
    sight: 3,
    full: 8,
    thick: 0.94,
    edge: 128,
    foot: 56,
    strength: land.kept.house && indoors(g.hero) ? 0 : 1,
    area: { left: x(80), top: y(0), right: x(113), bottom: y(26) },
  }),
]
