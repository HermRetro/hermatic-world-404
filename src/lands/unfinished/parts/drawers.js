import { cream, ink } from '../../../art/brush.js'
import { write } from '../../kit/text/write.js'

// Drawers. Most of them hold what one expects, in the order in which somebody has put it away. One is stuck: a square is
// missing from its front, and only with that does it open.
const R = Math.round
const [dark, mid, lit, gold] = ['#41234b', '#6d3945', '#9f514b', '#ffcc87']

const things = [
  ({ d }, x, y) => {
    // A ball of string, with an end that hangs out.
    for (const [v, n] of [
      [0, 6],
      [1, 10],
      [2, 12],
      [3, 12],
      [4, 12],
      [5, 12],
      [6, 10],
      [7, 6],
    ])
      d(ink, x - n / 2 - 1, y - 9 + v, n + 2, 2)
    for (const [v, n] of [
      [1, 8],
      [3, 10],
      [5, 10],
      [6, 8],
    ])
      d(v % 2 ? gold : '#ed965b', x - n / 2, y - 9 + v, n, 1)
    d(gold, x + 6, y - 3, 1, 8)
    d(gold, x + 7, y + 5, 3, 1)
  },
  ({ d }, x, y) => {
    // The other string: the same ball, only that this one has been wound by somebody else.
    for (let v = 0; v < 8; v++) d(ink, x - 8 + (v % 3), y - 9 + v, 16 - (v % 2), 2)
    for (let v = 0; v < 7; v++) d(v % 2 ? '#a9cdf0' : '#5b92c4', x - 6 + (v % 3), y - 8 + v, 11, 1)
    d('#a9cdf0', x - 9, y - 4, 2, 1)
    d('#a9cdf0', x - 10, y - 4, 1, 9)
  },
  ({ d }, x, y) => {
    // A sandwich with a bite out of it.
    for (let v = 0; v < 9; v++) d(ink, x - 9 + v, y - 9 + v, 19 - 2 * v + v, 2)
    d('#efc49a', x - 7, y - 8, 14, 2)
    d('#8fb573', x - 6, y - 6, 13, 1)
    d('#c9747a', x - 5, y - 5, 11, 1)
    d('#efc49a', x - 4, y - 4, 10, 2)
    d(ink, x + 5, y - 9, 4, 3)
  },
  ({ d }, x, y) => {
    // A drawer, and that has a drawer as well.
    d(ink, x - 11, y - 10, 22, 12)
    d(lit, x - 10, y - 9, 20, 10)
    d(gold, x - 10, y - 9, 20, 1)
    d(ink, x - 6, y - 6, 12, 6)
    d(mid, x - 5, y - 5, 10, 4)
    d(gold, x - 1, y - 3, 3, 1)
  },
]

const front = ({ d }, x, y, w, h) => {
  d(ink, x, y, w, h)
  d(lit, x + 1, y + 1, w - 2, h - 2)
  d('#c57351', x + 1, y + 1, w - 2, 1)
  d(mid, x + 1, y + h - 4, w - 2, 3)
  for (let n = 6; n < w - 10; n += 17) d(mid, x + n, y + 5 + (n % 5), 9, 1)
}
const grip = ({ d }, x, y) => {
  d(ink, x - 8, y - 1, 16, 5)
  d(gold, x - 7, y, 14, 2)
  d(cream, x - 7, y, 6, 1)
}

const kind = {
  layer: -2,
  touchedBy: { bobbin: true },
  reach: 8,
  start: (it) => Object.assign(it, { open: false, out: 0 }),
  prompt: (it) => (it.open ? 'Close' : 'Open'),
  wants: () => null,
  use(it, w) {
    it.open = !it.open
    w.noise('slide', it.x, it.y)
    if (it.open) w.beside = { text: it.text, until: w.time + 4 }
    return 'operate'
  },
  step(it, w, dt) {
    if (it.open && Math.abs(w.hero.x - it.x) > 150) it.open = false
    it.out = Math.max(0, Math.min(1, it.out + (it.open ? dt : -dt) * 4))
  },
  paint(it, b, world) {
    const { d } = b
    // The chest stays put. A short handle sits at the exposed end of each tier.
    const [x, y] = [R(it.x - it.grip + Math.sign(it.grip) * it.out * 10), R(it.y)]
    const out = R(8 * it.out)
    const [w, h] = [36, 18]
    if (out) {
      // One looks into it from above: its inside is dark, and what lies in it looks over the front.
      d(ink, x - 18, y - h - 8, w, 9 + out)
      d(dark, x - 17, y - h - 7, w - 2, 7 + out)
      if (it.out > 0.6) things[it.holds](b, x, y - h + 4 + out)
    }
    front(b, x - 18 - (out >> 2), y - h + out, w + (out >> 1), h - 2)
    if (!it.grip) grip(b, x, y - 11 + out)
    else {
      const u = R(it.x - it.grip * it.out * 0.2)
      d(ink, u - 5, y - 12 + out, 10, 6)
      d(it.grip < 0 ? gold : '#a9cdf0', u - 4, y - 11 + out, 8, 3)
      d(cream, u - 4, y - 11 + out, 4)
    }
    // Only the string being inspected gets a caption. The other tray can stay out.
    if (it.out === 1 && world.beside?.text === it.text && world.beside.until > world.time) {
      const high = it.grip < 0 ? 44 : 62
      write(b, it.text, x, y - high, {
        align: 'center',
        font: 'small',
        color: it.grip > 0 ? '#a9cdf0' : gold,
      })
    }
  },
}
/** `holds` 0 to 3 what is in it, `text` how it is called. */
export const drawer = ({ grip = 0, ...options }) => ({
  kind,
  w: grip ? 10 : 30,
  h: 18,
  grip,
  ...(grip && { dx: grip, reach: 6 }),
  ...options,
})

const wide = 112
const corners = [
  [9, 4, 20],
  [26, 2, 15],
  [68, 3, 22],
  [88, 5, 16],
]
const tall = 35
const stuckKind = {
  layer: -5,
  start(it, w) {
    it.out = w.found.has(it.after) ? 1 : 0
    it.tried = -9
  },
  step(it, w, dt) {
    if (w.found.has(it.after)) it.out = Math.min(1, it.out + dt * 1.6)
  },
  // The mouse's room is right behind it, and what hides that lies over everything that hangs on the chest. So it is
  // painted after that, and with it what is cut into it.
  near(it, b, w, t) {
    wideFront(it, b)
    const gap = it.land.things.find((one) => one.kind.hole && one.art === it.art)
    gap.kind.paint({ ...gap, y: gap.y + R(it.out * 9) }, b, w, t)
  },
}
function wideFront(it, b) {
  const { d } = b
  const [x, y] = [R(it.x) - wide / 2, R(it.y) - 19]
  const out = R(it.out * 9)
  d(ink, x, y, wide, tall)
  if (out) {
    d(dark, x + 1, y + 1, wide - 2, out + 2)
    // Corners of what has been in there so long.
    for (const [u, v, n] of corners)
      for (let i = 0; i < 10; i++) d(n % 4 ? '#a9cdf0' : cream, x + u + i, y + v + (i >> 1), n - i, 1)
  }
  if (!out) return (front(b, x, y, wide, tall), grip(b, x + 24, y + 14), grip(b, x + wide - 24, y + 14))
  front(b, x - 2, y + out, wide + 4, tall - 2)
  for (const u of [24, wide - 24]) grip(b, x + u, y + 15 + out)
}
/** The wide one. `art` which square is missing from it, and with that it opens. */
export const stuck = ({ art, ...more }) => ({
  kind: stuckKind,
  art,
  after: 'home:' + art,
  w: wide,
  h: tall,
  free: true,
  ...more,
})
