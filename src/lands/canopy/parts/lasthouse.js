import { ink, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { load } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'

// The last house of the Street, the only one whose door had to wait for its own ladder. Once everybody is up, it
// opens, what she used to climb into bed with falls out, and one can go in: a room for somebody very small.
const R = Math.round
const [wide, high] = [78, 56]

const room = still(wide + 4, high + 4, (b, w, h) => {
  const { d, line, disk } = b
  const foot = h - 1
  d(ink, 0, 0, w, h)
  for (let u = 2; u < w - 2; u++)
    d(u % 9 === 0 ? '#6d3945' : u % 9 === 1 ? '#a8604f' : '#8d4c47', u, 2, 1, h - 4)
  d('#6d3945', 2, 2, w - 4, 4)
  d('#573046', 2, foot - 6, w - 4, 5)
  d('#d48a59', 2, foot - 7, w - 4, 1)
  // A bed as high as a table: three rungs are missing in front of it.
  d(ink, 3, 26, 27, foot - 32)
  d('#703a48', 4, 27, 3, foot - 34)
  d('#703a48', 26, 27, 3, foot - 34)
  d('#2f7f97', 4, 30, 25, 7)
  d('#5b8ba5', 4, 30, 25, 2)
  d('#a9d3d8', 16, 30, 6, 7)
  d(cream, 5, 26, 9, 5)
  d('#c5b6b1', 5, 29, 9, 2)
  // On the wall a hill made of squares, and what she did not know about it.
  d(ink, 35, 9, 25, 20)
  d('#f0dcb4', 36, 10, 23, 18)
  for (const [n, many] of [1, 2, 3].entries())
    for (let i = 0; i < many; i++) d('#3d7f92', 45 - n * 2 + i * 4, 14 + n * 4, 3, 3)
  for (const [u, v] of [[53, 12], [54, 11], [55, 12], [55, 13], [54, 14], [54, 16]]) d('#c2453f', u, v) // prettier-ignore
  // A line with seven rags, one for each knot she practised.
  line('#d48a59', 33, 33, 72, 36)
  for (let n = 0; n < 7; n++) {
    d('#c2453f', 34 + n * 5.4, 33 + n * 0.45, 3, 3)
    d('#ee8a5e', 34 + n * 5.4, 33 + n * 0.45, 3, 1)
    d('#8a2f3c', 35 + n * 5.4, 36 + n * 0.45, 1, 2 + (n % 3))
  }
  // A window to the west.
  d(ink, 64, 10, 13, 17)
  d('#8a4f63', 65, 11, 11, 15)
  d('#d9805a', 65, 19, 11, 4)
  d('#ffbe74', 65, 23, 11, 3)
  disk('#fff3bb', 70, 24, 2)
  d('#9f514b', 70, 11, 1, 15)
})

// Rolled out of a drawing, on a stand of cotton reels.
function telescope(b, x, y) {
  b.d(ink, x - 1, y - 14, 4, 14)
  b.d('#a45658', x, y - 13, 2, 13)
  for (let n = 0; n < 16; n++) {
    const v = y - 19 - R(n * 0.45)
    b.d(ink, x - 6 + n, v - 1, 1, n > 9 ? 9 : 7)
    b.d(n === 9 || n === 10 ? '#c2453f' : '#f0dcb4', x - 6 + n, v, 1, n > 9 ? 7 : 5)
    if (n % 5 === 2) b.d('#3d7f92', x - 6 + n, v + 2, 1, 2)
  }
}

const inside = (it, h) =>
  Math.abs(h.x - it.x) < wide / 2 + 4 && h.y <= it.sill + 3 && h.y > it.sill - high && h.ground

const house = {
  always: true,
  layer: -1,
  reach: 10,
  start(it, w) {
    it.open = w.on(it.land, 'homes') ? 1 : 0
    it.shown = 0
    if (it.open) drop(it, w)
  },
  box: (it) =>
    it.open
      ? { left: it.x - wide / 2, right: it.x + wide / 2, top: it.sill, bottom: it.sill + 6, ledge: true }
      : null,
  prompt: (it, w) => (it.open && inside(it, w.hero) ? 'Look' : null),
  use(it, w) {
    // To the top of her ladder. What she saw from there cannot be seen from here.
    w.glance(...it.view, 3)
    w.noise('paper', it.x, it.sill - 16)
    return 'read'
  },
  step(it, w, dt) {
    if (!it.open && w.on(it.land, 'homes')) {
      it.open = 1
      w.glance(it.x, it.sill, 2.6)
      w.call('creak', it.x, it.sill - 16, it, 200)
      drop(it, w)
    }
    const near = it.open && inside(it, w.hero)
    if (near && it.shown > 0.5 && !w.kept(it)) {
      w.keep(it)
      w.event ??= 'secret'
    }
    it.shown += Math.max(-dt * 4, Math.min(dt * 4, Number(!!near) - it.shown))
  },
  light: (it) => (it.open ? { x: it.x, y: it.sill - 24, radius: 70 } : null),
  paint(it, b) {
    if (!it.open) return
    const x = R(it.x)
    // The door stands open, and it is light in there.
    b.d(ink, x - 9, it.sill - 37, 18, 37)
    b.d('#ffbe74', x - 8, it.sill - 36, 16, 36)
    b.d(cream, x - 5, it.sill - 34, 9, 26)
    b.d('#c57351', x - 8, it.sill - 4, 16, 4)
    b.d(ink, x - 16, it.sill - 37, 8, 38)
    b.d('#41234b', x - 15, it.sill - 36, 6, 36)
    b.d('#d48a59', x - 15, it.sill - 18, 2, 2)
    emit(b.ctx, x, it.sill - 20, 54, '#ffbe74', 0.7)
    if (it.shown < 0.05) return
    // The front of it draws up like a blind, so that one can see her in there.
    const rows = R((high + 4) * it.shown)
    b.ctx.save()
    b.ctx.beginPath()
    b.ctx.rect(x - wide / 2 - 2, it.sill + 1 - rows, wide + 4, rows)
    b.ctx.clip()
    room(b.ctx, x, it.sill + 1)
    telescope(b, x + 25, it.sill - 6)
    b.ctx.restore()
  },
}

function drop(it, w) {
  w.add(it.land, { ...bedLadder({ id: 'bed-ladder' }), x: it.x + 14, y: it.sill + 36 })
}

/** The house whose door is at its square; `view` is where the telescope looks. */
export const lastHouse = ({ sill, view, ...more }) => ({
  kind: house,
  free: true,
  era: 'now',
  sill,
  view,
  w: 40,
  h: 34,
  ...more,
})

// ---- what falls out of it ----

const long = 3 * size
const folded = (b, w, h) => {
  b.d(ink, 0, 0, w, h)
  for (const v of [1, 4, 7]) {
    b.d('#a45658', 1, v, w - 2, 2)
    b.d('#ffcc87', 1, v, w - 2, 1)
  }
  for (const u of [3, w - 5]) b.d('#c2453f', u, 0, 2, h)
}

const lies = (it, w) => it !== w.carried && !it.broken && !it.stuck && !!it.under

function unfolded(it, b, w, _, x, y) {
  const up = R(it.up)
  if (up < 9) return
  for (const side of [-6, 6]) {
    b.d(ink, x + side - 2, y - up, 4, up)
    b.d('#a45658', x + side - 1, y - up, 2, up)
    b.d('#ffcc87', x + side - 1, y - up, 1, up)
  }
  for (let v = 6; v < up; v += 9) {
    b.d(ink, x - 5, y - v - 1, 10, 4)
    b.d('#ffcc87', x - 5, y - v, 10, 1)
    b.d('#a45658', x - 5, y - v + 1, 10, 1)
  }
  for (const side of [-6, 6]) b.d('#c2453f', x + side - 2, y - (up >> 1), 4, 3)
}

/** A ladder for a bed. Set down it unfolds to three squares, on her head it is a bundle of sticks. */
export function bedLadder(options) {
  const spec = load({
    name: 'bed-ladder',
    w: 16,
    h: 10,
    weight: 0.5,
    paint: folded,
    live: unfolded,
    start: (it) => (it.up = 0),
    step(it, w, dt) {
      const goal = lies(it, w) ? long : 0
      const before = Math.floor(it.up / size)
      it.up = goal ? Math.min(goal, it.up + 150 * dt) : 0
      if (Math.floor(it.up / size) > before) w.noise('clack', it.x, it.y - it.up)
    },
    ...options,
  })
  const { kind } = spec
  return {
    ...spec,
    kind: {
      ...kind,
      rope: (it, w) => (it.up === long && lies(it, w) ? [it.x, it.y - long, it.y] : null),
      box: (it, w) =>
        it.up === long && lies(it, w)
          ? { left: it.x - 8, right: it.x + 8, top: it.y - long, bottom: it.y - long + 4, ledge: true }
          : null,
    },
  }
}
