import { palette, blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'
import { paint } from '../life/craft.js'
import { outside, abutment, fence } from '../life/yard.js'
import { fern, stones, coral } from '../life/banks.js'
import { brace } from '../life/masonry.js'

const { round } = Math

// The larger halls have an open ground floor. Give each end its own
// footing, with the outer edge sunk into the road as it bends away.
// Work in the hall's coordinate system so nothing drifts under the posts.
const ends = new WeakMap()
export const reach = 144

function footing(b, c, hall, side, edge) {
  const { d } = b
  const floor = hall.floors[0]
  const ground = (x) => round(floor.surface(edge + x)) - round(floor.surface(edge))
  const west = side < 0
  switch (hall.id) {
    case 'cinema': {
      // The copper fluting steps back into the grade alongside the booth.
      const copper = blend(c.red, c.recess, 0.4)
      // The booth flanks are recessed 24px behind the corner pilasters.
      d(c.mortar, west ? -4 : -28, -146, 33, 149)
      d(c.recess, west ? -3 : -24, -142, 28, 143)
      for (const y of [-128, -93, -58, -23]) d(c.mortar, west ? -3 : -25, y, 29, 4)
      for (let j = 0; j < (west ? 4 : 3); j++) {
        const x = side * (6 + 16 * j)
        const y = -146 + j * 34
        const h = ground(x) - y
        d(c.mortar, x - 11, y, 23, h + 12)
        d(c.recess, x - 8, y + 3, 17, h + 9)
        d(c.shade, x - 5, y + 8, 11, h - 2)
        d(copper, x - 4, y + 8, 3, h - 12)
        d(c.mortar, x - 12, y + 18, 25, 6)
        d(copper, x - 9, y + 19, 19, 2)
      }
      break
    }
    case 'dome':
      abutment(b, c, ground, -side * 25, side * (west ? 117 : 60), west ? -159 : -97)
      stones(b, c, ground, side * 44, west ? 6 : 3, side * 15)
      break
    case 'mill':
      if (west) {
        // A short knee under the loading sill leaves open water below it.
        brace(b, c, 28, -147, -66, -89, c.shade, 7)
        fence(b, c, ground, 28, -66, 32, true)
      } else {
        // Stop the mooring lines at the first piling, short of the mailbox.
        fence(b, c, ground, -28, 16, 25, true)
      }
      break
    case 'lodge':
      // The mill shares this quay. Leave the letter box between them clear.
      if (west) fence(b, c, ground, 37, -53, 28)
      else {
        fence(b, c, ground, -39, 93, 35)
        fern(b, c, ground, -18, 25)
        fern(b, c, ground, 4, 14)
      }
      break
    case 'hollow':
      fern(b, c, ground, -side * 46, 36)
      fern(b, c, ground, side * 4, 23)
      fern(b, c, ground, side * (west ? 31 : 67), 16)
      break
    case 'echo':
      stones(b, c, ground, -side * 41, west ? 6 : 9, side * 16)
      break
    case 'tide':
      abutment(b, c, ground, -side * 19, side * 91, west ? -92 : -125)
      coral(b, c, ground, side * 22 - 9, west ? 39 : 57)
      coral(b, c, ground, side * 74 - 8, 20)
      break
  }
}
export function shoulders(ctx, hall, night) {
  const sky = palette(hall.site, night)
  let views = ends.get(hall)
  if (!views) {
    views = new Map()
    ends.set(hall, views)
  }
  if (!views.has(sky)) {
    const c = outside(paint(sky), sky)
    views.set(
      sky,
      [-1, 1].map((side) => {
        const edge = side < 0 ? hall.left : hall.right
        const cut = woodcut(reach * 2, 288, edge, reach, 177)
        footing(cut.b, c, hall, side, edge)
        return {
          stamp: cut.finish(),
          x: edge - hall.left - reach,
          y: round(hall.floors[0].surface(edge)) - round(hall.y) - 177,
        }
      }),
    )
  }
  for (const { stamp, x, y } of views.get(sky)) ctx.drawImage(stamp, x, y)
}
