import { boards, shelters } from './joinery.js'
import { buried, grown } from './growth.js'
import { materials } from './ground.js'
import { shimmer } from './shimmer.js'
import { planks, walls } from './walls.js'

export const look = {
  materials,
  back: walls,
  backs: { planks },
  passes: [buried, boards, shelters, grown],
  life: shimmer,
  // The beams and fireflies of the old woods have no business in this fog.
  air: false,
  // At both ends and over the crown the evening goes on.
  beyond: { left: 640, top: 320, right: 640 },
  // The light on the living rock goes deep, and a cover has to hide all of it.
  reach: 44,
  // One round of the ring. Whoever is moved by it has to find every blade of grass in its place.
  repeats: 80 * 16,
}
