import { torn } from '../../kit/paint/edges.js'
import { boards, shelters } from './joinery.js'
import { buried, grown, planted } from './growth.js'
import { materials } from './ground.js'
import { mingle } from './mingle.js'
import { shimmer } from './shimmer.js'
import { former } from './then.js'
import { planks, walls } from './walls.js'

/** Under the two roofs the boards end at a post, everywhere else a wall breaks off where the open begins. */
const roofed = ({ col }) => {
  const own = col + 12240 / 16
  return (own > 34 && own < 42) || own > 200
}

export const look = {
  materials,
  back: walls,
  backs: { planks },
  passes: [mingle, torn({ straight: roofed }), buried, boards, shelters, planted, grown],
  life: shimmer,
  former,
  // The beams and fireflies of the old woods have no business in this fog.
  air: false,
  // At both ends and over the crown the evening goes on.
  beyond: { left: 640, top: 320, right: 640 },
  // The light on the living rock goes deep, and a cover has to hide all of it.
  reach: 40,
  // One round of the ring. Whoever is moved by it has to find every blade of grass in its place.
  repeats: 80 * 16,
}
