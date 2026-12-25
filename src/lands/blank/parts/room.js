// The Room. It is only on the old page, behind the sheet, and it is the one place there that shows something
// larger than the game: a child's room in the evening, with a tall window on a lake. Five cartridges stand on the
// shelf, and there is room for a sixth. One corner of the picture on the wall is torn off; it sits on the Wire.
import { at } from '../../kit/place.js'
import { decor } from '../../kit/paint/decor.js'
import { tones } from '../../kit/paint/oldpage.js'

const [dark, dim, pale, light] = tones
const then = (spec, more) => ({
  kind: decor(spec),
  w: spec.w,
  h: spec.h,
  era: 'then',
  free: true,
  ...more,
})

// Evening over a lake: a low sun and its light on the water, and pines on the other shore.
const windowOf = {
  w: 88,
  h: 62,
  layer: -4,
  paint({ d, disk }) {
    d(dark, 0, 0, 88, 58)
    d(light, 4, 4, 80, 50)
    d(pale, 4, 24, 80, 12)
    disk(light, 58, 30, 8)
    d(dim, 4, 36, 80, 18)
    for (let x = 4; x < 84; x += 5) {
      const tall = 3 + ((x * 7) % 6)
      d(dark, x, 36 - tall, 1, tall)
      d(dark, x - 1, 37 - (tall >> 1), 3, tall >> 1)
    }
    for (let v = 0; v < 7; v++) d(light, 52 + ((v * 5) % 4), 39 + v * 2, 13 - v, 1)
    d(pale, 14, 42, 9, 1)
    d(pale, 28, 47, 6, 1)
    // The cross, and a step below it.
    d(dark, 42, 4, 4, 50)
    d(dark, 4, 26, 80, 3)
    d(dark, 0, 54, 88, 8)
    d(pale, 2, 55, 84, 2)
  },
  // Something small goes over the water, and comes back.
  live(it, b, w, t) {
    const u = w.reduced ? 10 : (t * 3) % 66
    const x = Math.round(it.x) - 38 + (u < 33 ? u : 66 - u)
    b.d(light, x, it.y - 18, 3, 1)
    b.d(dark, x + 1, it.y - 20, 1, 2)
  },
}

const shelf = {
  w: 72,
  h: 26,
  layer: -4,
  paint({ d }) {
    d(dark, 0, 18, 72, 4)
    d(pale, 1, 19, 70, 1)
    for (const x of [6, 62]) d(dark, x, 22, 4, 4)
    // The fourth place is empty.
    for (const n of [0, 1, 2, 4, 5]) {
      const x = 4 + n * 11
      d(dark, x, 4, 9, 14)
      d(n % 2 ? dim : pale, x + 1, 5, 7, 12)
      d(light, x + 2, 7, 5, 5)
      d(dark, x + 3, 14, 3, 1)
    }
  },
}

const lamp = {
  w: 22,
  h: 50,
  layer: -3,
  paint({ d }) {
    d(dark, 10, 14, 3, 34)
    d(dark, 5, 46, 13, 4)
    for (let v = 0; v < 13; v++) d(dark, 6 - (v >> 1), v, 11 + 2 * (v >> 1), 1)
    for (let v = 1; v < 12; v++) d(dim, 7 - (v >> 1), v, 9 + 2 * (v >> 1), 1)
    // It is off. The cord to pull hangs down.
    d(pale, 17, 13, 1, 6)
    d(dark, 16, 19, 3, 2)
  },
}

// Hills and a brick house; where its corner was one sees the wall.
const picture = {
  w: 38,
  h: 34,
  layer: -4,
  paint({ d }) {
    d(dark, 0, 0, 38, 34)
    d(light, 3, 3, 32, 28)
    d(pale, 3, 18, 32, 13)
    d(dim, 9, 13, 11, 9)
    d(dark, 8, 11, 13, 2)
    d(light, 12, 16, 3, 3)
    d(dim, 24, 15, 6, 3)
    d(light, 26, 6, 4, 4)
    for (let v = 0; v < 12; v++) d(v ? light : dark, 38 - 12 + v, 34 - 1 - v, 12 - v, 1)
    d(dark, 18, 0, 2, 1)
  },
}

// The little screen shows no more than fifty pixels over the floor, so all of it hangs where a child reaches it.
export const furniture = [
  at(38, 55, then(lamp, { id: 'room-lamp' })),
  at(42, 54, then(windowOf, { id: 'room-window', dx: 6, dy: 14 })),
  // Over the bed, for whoever climbs onto it.
  at(48, 51, then(picture, { id: 'room-picture', dx: 8, dy: 6 })),
  at(55, 53, then(shelf, { id: 'room-shelf', dy: 10 })),
]
