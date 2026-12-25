import { fogfield } from '../kit/screen/effects.js'
import { windowsIn } from './life/fogfair.js'
import { farWindows } from './parts/farhouse.js'
import { clearing, fogOver } from './parts/sight.js'

// Two places where the fog never lifts, whatever the sky does elsewhere. The weather of the land comes on top.
const x = (col) => -8400 + col * 16
const y = (row) => -316 + row * 16
const tones = ['#566a6d', '#82948c', '#33454f']

// The lid goes up with the first knock, in as long as it takes, and never comes down again.
const lid = (w, land) => {
  if (!land.kept.house) return 1
  const { unveiled } = land.state
  return unveiled === undefined ? 0 : Math.max(0, 1 - (w.time - unveiled) / 2.6)
}

// What comes with a front of fog, or by order. It lies on the air and never on the water: whoever wants to see
// far looks down. The bell makes a hole in it, which is a row of round ones, one beside the other.
function front({ g, w, land }) {
  const hole = clearing(land, w)
  const clear = []
  if (hole)
    for (let u = -Math.min(hole.reach, 900); u <= Math.min(hole.reach, 900); u += 150)
      clear.push({ x: hole.x + u, y: y(24), r: 170 })
  // Two lit windows far off are seen through it, and no more of the house than what stands round them.
  const far = farWindows(land, g.hero)
  if (far) clear.push(far)
  clear.push(...windowsIn(land))
  // The lamp on the hill has its square back: its light goes along the boards as far as the belfry.
  if (w.found.has('home:samehill-2'))
    for (let col = 8; col < 152; col += 7) clear.push({ x: x(col), y: y(24), r: 74 })
  // Whatever the weather does, the house stays where it is.
  if (land.kept.house) for (const col of [95, 101, 106]) clear.push({ x: x(col), y: y(17), r: 110 })
  return fogfield({
    id: 'front',
    tones,
    sight: 5,
    full: 11,
    thick: 0.93,
    foot: 28,
    edge: 160,
    clear,
    // On the false stair her head comes out of it, and it lies below her like a sea.
    surface: land.state.above ? y(-9) + land.state.above * 21 * 16 : null,
    strength: fogOver(land),
    area: { left: x(14), top: y(-8), right: x(346), bottom: y(30) + 6 },
  })
}

export const fogs = ({ g, w, land }) => [
  front({ g, w, land }),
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
    strength: lid(w, land),
    area: { left: x(80), top: y(0), right: x(113), bottom: y(26) },
  }),
]
