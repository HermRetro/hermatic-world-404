import { drawn } from '../parts/drawn.js'
import { dimmed } from '../parts/lamp-behind.js'

// Somebody has sat in the upper window of the house all the time. Its lines are so thin that they only show when the
// large lamp is out: two eyes, whiskers and a tail. The ring on its nose is there in the light as well, for whoever knows.
const at = ([x, y]) => [189.5 + x / 16, 31.4 + y / 16]
const line = (...points) => points.map(at)

export const cat = [
  drawn({
    id: 'cat-lines',
    ring: [189, 30],
    alive: true,
    seen: (it, w) => dimmed(w, it.land) > 0.5,
    along: ['cat'],
    parts: [
      {
        area: line(
          [-7, 0],
          [-8, -7],
          [-6, -14],
          [-7, -23],
          [-3, -19],
          [3, -19],
          [7, -23],
          [6, -14],
          [8, -7],
          [7, 0],
        ),
      },
    ],
    strokes: [
      line([7, 0], [12, -2], [13, -9], [10, -14]),
      line([-4, -14], [-4, -12]),
      line([4, -14], [4, -12]),
      line([-7, -11], [-13, -13]),
      line([-7, -9], [-13, -8]),
      line([7, -11], [13, -13]),
      line([7, -9], [13, -8]),
      line([-2, 0], [-2, -5]),
      line([2, 0], [2, -5]),
    ],
  }),
]
