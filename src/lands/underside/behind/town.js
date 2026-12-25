import { poses } from '../../kit/behind/marks.js'
import { groundAt } from '../../kit/behind/stage.js'
import { starless } from './sky.js'

// A small town on the nearest of the far hills, the other way up. In its widest window a man pours tea, and it goes
// the way it always goes there. While she holds up a burning stick one window after another goes dark, as one draws
// a curtain when somebody shines a light in; when she has put it out they all come back.
const [ink, wall, edge, lamp, bright] = ['#12203c', '#24506b', '#8fb0ae', '#ffcc87', '#fff3bb']
const roofs = ['#4a3350', '#5b3a55']
/** Middle, width, height to the eaves, and the windows: `[x, y over the ground, wide, high]`. */
const houses = [
  {
    x: -52,
    wide: 26,
    tall: 24,
    panes: [
      [-6, 8],
      [4, 8],
      [4, 17],
    ].map((p) => [...p, 4, 5]),
  },
  {
    x: 0,
    wide: 46,
    tall: 34,
    panes: [
      [-9, 8, 22, 14],
      ...[
        [-17, 25],
        [-6, 25],
        [12, 25],
      ].map((p) => [...p, 5, 5]),
    ],
  },
  {
    x: 45,
    wide: 20,
    tall: 42,
    panes: [
      [-3, 9],
      [-3, 20],
      [-3, 31],
    ].map((p) => [...p, 5, 6]),
  },
]
const panes = houses.flatMap((house, n) => house.panes.map((pane) => ({ n, pane })))
/** Seconds from one cup to the next, and how long he pours. */
const [every, pours] = [44, 9]

const front = poses(60, 62, ({ d }, n) => {
  const { wide, tall } = houses[n]
  const half = wide >> 1
  d(ink, -half - 1, -tall, wide + 2, tall + 4)
  d(wall, -half, -tall + 1, wide, tall + 3)
  d(edge, half - 1, -tall + 1, 1, tall)
  for (let j = 0; j < 11; j++)
    d(roofs[j % 4 === 3 ? 1 : 0], -half - 3 + j, -tall - j, wide + 6 - 2 * j, 1)
  d(edge, -half - 3, -tall, wide + 6, 1)
  d(ink, half - 9, -tall - 14, 4, 9)
})

function guest(d, x, y, u) {
  // Behind a table: bald, in a waistcoat, both hands on the pot.
  const pouring = u > 0 && u < 1
  const lift = pouring ? 1 : 0
  d(ink, x - 7, y - 5, 18, 1)
  d('#5b3142', x - 5, y - 9, 6, 4)
  d('#d99a72', x - 4, y - 12, 4, 3)
  d(ink, x - 5, y - 13, 5, 1)
  d('#a45658', x + 1, y - 9 - lift, 4, 3)
  d(ink, x + 5, y - 9 - lift, 2, 1)
  d('#dfe8c4', x + 7, y - 6, 3, 1)
  if (pouring) d('#8a4d2c', x + 7, y - 8 - lift, 1, 2 + lift)
}

const act = {
  name: 'town',
  start(it) {
    it.lit = panes.map(() => true)
    it.next = 0
  },
  hold(it, w) {
    act.step(it, w)
  },
  step(it, w) {
    if (w.time < it.next) return
    const shone = w.gear.tools.stick.lit
    const n = it.lit.lastIndexOf(shone)
    if (n < 0) return
    // One draws the curtain after another. That it is over they all see at once.
    if (shone) it.lit[n] = false
    else it.lit.fill(true)
    it.next = w.time + 0.7
  },
  paint(it, { ctx, d }, s) {
    const foot = houses.map(
      (house) => Math.round(groundAt(it, it.x + house.x)) - Math.round(groundAt(it, it.x)),
    )
    const y = (n) => Math.round(groundAt(it, it.x)) - foot[n]
    for (const [n, house] of houses.entries()) front(ctx, it.x + house.x, y(n), n)
    const u = (s.w.time % every) / pours
    const dark = starless(s.w)
    for (const [k, { n, pane }] of panes.entries()) {
      const [dx, up, wide, high] = pane
      const [x, v] = [Math.round(it.x) + houses[n].x + dx, y(n) - up - high]
      d(ink, x - 1, v - 1, wide + 2, high + 2)
      if (!it.lit[k] || dark) {
        d('#2f6079', x, v, wide, 1)
        continue
      }
      d(lamp, x, v, wide, high)
      d(bright, x, v, wide, 2)
      if (wide > 9) guest(d, x + 9, v + high, u)
      else d(ink, x + (wide >> 1), v, 1, high)
      s.shine(x + wide / 2, v + high / 2, 12 + wide, lamp, 0.4)
    }
  },
}

export const town = (more) => ({ act, ...more })
