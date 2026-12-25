import { at } from '../../kit/place.js'
import { done } from '../../kit/parts/finds/done.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { heightMarks } from '../../kit/parts/notes/heights.js'
import { decor } from '../../kit/paint/decor.js'
import { ink } from '../furniture/piece.js'
import { trapFloor } from '../parts/trapfloor.js'

// 10. Left is down. A child has written down which floors of the cupboard hold, when it still stood on its feet.
// It lies on its left side now: what was the lowest on the left is the lowest on the right, and up is left.

const holding = [[110, 74], [106, 74], [106, 70], [106, 66], [102, 66]] // prettier-ignore
const falling = [[98, 74], [102, 74], [98, 70], [102, 70], [110, 70], [110, 66], [102, 62], [106, 62], [110, 62]] // prettier-ignore

const colors = ['#d8602f', '#4f8f9f', '#e0a052', '#8a4a5b']

// The smile from the page. Beside it a line of crayon runs on where the wall should stop it.
function smile({ d }, w, h) {
  const c = colors[0]
  for (let u = 0; u < 15; u++) {
    const v = Math.round(5 * Math.sin((u / 14) * Math.PI))
    d(c, 2 + u, h - 34 + v, 2, 2)
  }
  d(c, 5, h - 43, 2, 4)
  d(c, 13, h - 43, 2, 4)
  for (let u = 0; u < w - 18; u++)
    d(colors[1], u, h - 14 + Math.round(2 * Math.sin(u * 0.45) - u * 0.12), 1, 2)
}

function cushion({ d }, w, h) {
  d(ink, 2, h - 9, w - 4, 9)
  d('#694459', 3, h - 8, w - 6, 7)
  d('#8a4a5b', 5, h - 9, w - 10, 5)
  d('#b8645f', 7, h - 9, w - 18, 1)
  for (const u of [2, w - 5]) d('#e0a052', u, h - 5, 3, 3)
}

// Everything she lives with: crayons in a cup, a lamp that is a jar, a window that is a drawing.
function belongings({ d, line }, w, h) {
  d(ink, 3, h - 11, 11, 11)
  d('#4a72ae', 4, h - 10, 9, 9)
  d('#8fb4dc', 4, h - 10, 2, 9)
  for (const [n, c] of colors.entries()) {
    line(ink, 6 + n * 2, h - 11, 4 + n * 3, h - 19 - (n % 2) * 2, 3)
    line(c, 6 + n * 2, h - 11, 4 + n * 3, h - 18 - (n % 2) * 2, 1)
  }
  line(colors[2], 24, h - 1, 33, h - 1, 2)
  // Drawn on the wall: a window with a sun in it, and curtains.
  const [x, y] = [30, h - 42]
  for (const [a, b, c, e] of [[0, 0, 26, 1], [0, 0, 1, 24], [26, 0, 27, 24], [0, 24, 27, 24], [13, 0, 13, 24], [0, 12, 26, 13]]) line(colors[1], x + a, y + b, x + c, y + e, 2) // prettier-ignore
  for (const [u, v] of [
    [0, 0],
    [4, 0],
    [2, -2],
    [2, 2],
    [2, 0],
  ])
    d(colors[2], x + 17 + u, y + 5 + v, 2, 2)
  for (const u of [-3, 28]) line(colors[3], x + u, y - 2, x + u + (u < 0 ? -2 : 2), y + 20, 2)
}

// Somebody has found the way in, and the light in the jam jar comes on and stays.
const visitors = {
  touch: (it, w, h) => {
    if (h.ground) done(w, it)
  },
}

export const cupboard = [
  holding.map(([col, row]) => at(col, row, trapFloor({ holds: true, dy: -16 }))),
  falling.map(([col, row]) => at(col, row, trapFloor({ dy: -16 }))),
  at(102, 65, { kind: decor({ w: 46, h: 46, paint: smile }), w: 46, h: 46, free: true }),
  // The den. The marks begin where she moved in and stop at nine.
  at(95, 65, { kind: decor({ w: 80, h: 48, paint: belongings }), w: 80, h: 48, dx: 8, free: true }),
  at(98, 65, { kind: decor({ w: 34, h: 12, paint: cushion }), w: 34, h: 12, free: true }),
  at(97, 65, { kind: visitors, id: 'den', sets: 'den', w: 40, h: 40, free: true, era: 'now' }),
  at(96, 63, lamp({ look: 'jar', cord: 5, radius: 60, when: 'den', era: 'now' })),
  at(94, 65, heightMarks({ id: 'wardrobe-marks', from: 6, to: 9 })),
]
