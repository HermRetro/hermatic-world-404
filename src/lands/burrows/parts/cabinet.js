import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'
import { pack, unpack } from '../../kit/world/pack.js'
import { speck } from '../../kit/paint/raster.js'
import { still } from '../../kit/paint/decor.js'
import { broken, seer, write } from '../../kit/text/write.js'
import { done } from '../../kit/parts/finds/done.js'
import { signs } from '../texts.js'
import { band, upright } from './pattern.js'
import { seed } from './seed.js'

const R = Math.round
const side = 8
const wide = side * size
const cells = side * side
const picture = upright.flat()
const plinth = broken(signs.cabinet)

// So far over her feet are her hands, standing and crouched.
const hands = { up: 22, low: 8 }
// The nail the sock hangs on, from the middle of the cabinet's foot.
const nail = { x: 88, y: -92 }

/** Where a drawer is: its upper left corner. `n` counts from the top left, row by row. */
const cornerOf = (it, n) => [
  it.x - wide / 2 + (n % side) * size,
  it.y - wide + Math.floor(n / side) * size,
]

/** The drawer her hands are at, or null. */
function aimed(it, h) {
  const x = h.x + h.dir * 3 - (it.x - wide / 2)
  if (x < -14 || x > wide + 14) return null
  const row = Math.floor((h.y - (h.low ? hands.low : hands.up) - (it.y - wide)) / size)
  if (row < 0 || row >= side) return null
  return row * side + Math.max(0, Math.min(side - 1, Math.floor(x / size)))
}

/** The seed that lies on a drawer. */
function seedOn(it, w, n) {
  const [left, top] = cornerOf(it, n)
  const [x, y] = [left + size / 2, top]
  return w.awake.find(
    (one) =>
      one.what === 'seed' &&
      one !== w.carried &&
      !one.gone &&
      Math.abs(one.x - x) < 14 &&
      Math.abs(one.y - y) < 14,
  )
}

/** Lays another seed into every drawer that is out and has none. Each of them always has one more. */
function refill(it, w) {
  for (const [n, sort] of Object.entries(it.seeds)) {
    if (!it.open[n] || it.out[n] < 1) continue
    if (seedOn(it, w, Number(n)) || w.carried?.sort === sort) continue
    const [left, top] = cornerOf(it, Number(n))
    const x = left + size / 2
    w.add(it.land, { ...seed({ sort }), x, y: top })
  }
}

const rowRight = (it, row) =>
  it.open.slice(row * side, row * side + side).every((on, n) => on === picture[row * side + n])

const frame = still(wide + 16, wide + 14, (b, w, h) => {
  b.d(ink, 0, 6, w, h - 6)
  b.d('#54303f', 2, 8, w - 4, h - 8)
  b.d('#7b4442', 2, 8, 4, h - 8)
  b.d('#a65d4a', 2, 8, 1, h - 8)
  b.d('#452b3e', w - 6, 8, 4, h - 8)
  // A cornice that has been dusted by somebody without a ladder: only its lower edge shines.
  b.d(ink, 0, 0, w, 9)
  b.d('#7b4442', 1, 1, w - 2, 6)
  b.d('#a65d4a', 1, 1, w - 2, 2)
  b.d('#d08a5c', 1, 6, w - 2, 1)
  b.d('#2a1830', 8, 13, wide, wide)
})

/** One drawer front with its knob and the paper that says what somebody thought was in it. */
function front(b, x, y, n, { polished = false, near = false, deep = 0 }) {
  const grain = speck(n, 3, 5)
  b.d(ink, x, y, size, size - deep)
  b.d(deep ? '#a65d4a' : '#6d3945', x + 1, y + 1, size - 2, size - 2 - deep)
  b.d(deep ? '#d08a5c' : '#8a4a45', x + 1, y + 1, size - 2, 1)
  b.d(deep ? '#7b4442' : '#54303f', x + 1, y + size - 2 - deep, size - 2, 1)
  b.d(deep ? '#8d4c47' : '#5f3340', x + 2 + R(grain * 4), y + size - 4 - deep, 6, 1)
  if (deep < 4) b.d(speck(n, 1, 9) < 0.2 ? '#c9a27a' : '#e8c79a', x + 4, y + 3, 8, 3)
  if (deep < 4) for (let u = 0; u < 3; u++) b.d('#7b4442', x + 5 + u * 2 + (n % 2), y + 4, 1, 1)
  const v = y + (deep < 4 ? 8 : 4)
  b.d(ink, x + 6, v, 4, 4)
  b.d(near ? '#fff3bb' : polished ? '#ffcc87' : '#c57351', x + 6, v, 3, 3)
  b.d(near || polished ? '#ffffff' : '#ffcc87', x + 6, v, 1, 1)
}

/** What looks out of a drawer when nobody has put anything of note into it. */
function odds(b, x, y, n) {
  const kind = Math.floor(speck(n, 7, 2) * 5)
  if (kind === 0) b.d('#c57351', x + 4, y + 3, 3, 3)
  else if (kind === 1) {
    b.d('#6d3945', x + 4, y + 2, 8, 4)
    b.d('#d08a5c', x + 4, y + 2, 8, 1)
    b.d('#ffcc87', x + 7, y + 4, 2, 1)
  } else if (kind === 2) for (const u of [3, 6, 10]) b.d('#8d7b7a', x + u, y + 5, 2, 1)
}

// Where moths have eaten: a hole with an uneven edge in the middle of the band.
const eaten = (row, col) => Math.hypot(row - 3.6, (col - 3.4) * 0.95) + speck(col, row, 4) * 0.8 < 3.1

/** The band again, the size of a child's foot. Every row of drawers that is right mends a row of it. */
function sock(it, b, w) {
  const x = R(it.x) + nail.x
  const y = R(it.y) + nail.y
  const sway = w.reduced ? 0 : R(Math.sin(w.time * 1.1) * (it.shaken > 0 ? 2 : 0.7))
  const turned = w.on(it.land, 'giant')
  const [u, wool, light, shade] = [x - 6 + sway, '#a65d4a', '#c57351', '#7b4442']
  // The loop, on a nail in the planks.
  b.d(ink, x - 1, y - 4, 4, 4)
  b.d('#ffcc87', x - 1, y - 4, 2, 2)
  b.line('#e8c79a', x, y - 2, u + 2, y + 4, 1)
  // Leg, heel and foot, round where a foot is round.
  b.d(ink, u - 1, y + 3, 26, 40)
  b.disk(ink, u + 9, y + 43, 10, 9)
  b.d(ink, u + 9, y + 36, 24, 17)
  b.disk(ink, u + 33, y + 44, 8, 8)
  b.d(wool, u, y + 4, 24, 38)
  b.disk('#e8c79a', u + 9, y + 43, 9, 8)
  b.d(wool, u + 10, y + 37, 23, 15)
  b.disk('#e8c79a', u + 33, y + 44, 7, 7)
  b.d(wool, u + 24, y + 37, 9, 15)
  b.d(light, u + 24, y + 37, 9, 2)
  b.d(shade, u + 12, y + 50, 20, 2)
  // The cuff is ribbed.
  b.d(light, u, y + 4, 24, 6)
  for (let n = 1; n < 24; n += 3) b.d(shade, u + n, y + 4, 1, 6)
  band(b, upright, u, y + 12, 3, (row, col) => !eaten(row, col) || (turned && it.right[row]))
  // One thread hangs out of the hole.
  if (!it.right[5]) b.line('#e8c79a', u + 12, y + 28, u + 15 + sway, y + 40, 1)
}

function pull(it,w,n) {
    const { land } = it
    it.open[n] = !it.open[n]
    land.kept.drawers = pack(it.open.map(Number))
    w.save()
    const [x, y] = cornerOf(it, n)
    w.noise('drawer', x + 8, y + 8, { pitch: (it.open[n] ? 1.15 : 0.95) + speck(n, 2, 6) * 0.2 })
    if (it.open[n]) it.inside[n]?.(it, w, x + 8, y + 6)
    else {
      // What lay on it goes in with it.
      const one = seedOn(it, w, n)
      if (one) w.remove(one)
    }
    const row = Math.floor(n / side)
    const before = it.right[row]
    it.right[row] = rowRight(it, row)
    // Once his foot can be seen, the small sock says which rows are like it.
    if (it.right[row] && !before && land.kept.sock && w.on(land, 'giant')) {
      it.shaken = 1.2
      w.noise('sewing', it.x + nail.x, it.y + nail.y, { volume: 0.6 })
      w.puff({ x: it.x + nail.x, y: it.y + nail.y + 24, spread: 26, wide: 12, count: 6, gravity: 40, colors: ['#e8c79a', '#c57351'] }) // prettier-ignore
    }
    if (it.right.every(Boolean) && done(w, it)) it.sigh = 2.4
    return 'operate'
  }

// One drawer above her hands. A tug here makes the next foothold
// while she is still standing on the one below it.
const higher=(it)=>it.aim===null || it.aim<side ? null : it.aim-side

const kind = {
  toolPoint(it) {
    const n=higher(it)
    if(n===null) return null
    const [x,y]=cornerOf(it,n)
    return {x:x+8,y:y+8}
  },
  touchedBy:{bobbin(it,w){
    const n=higher(it)
    if(n===null)return 'locked'
    return pull(it,w,n)
  }},
  layer: -2,
  reach: 16,
  start(it, w) {
    const { land } = it
    // Somebody was in a hurry the last time, so one or two are not quite shut.
    it.open = unpack(land.kept.drawers, cells).map((on, n) =>
      land.kept.drawers ? !!on : it.ajar.includes(n),
    )
    it.out = it.open.map(Number)
    it.right = upright.map((_, row) => rowRight(it, row))
    it.aim = null
    it.sigh = it.shaken = 0
  },
  // What lies on a drawer is nearer to her hand than the drawer, unless she bends down to it.
  first(it, w) {
    if (w.hero.low || it.aim === null) return 60
    const below = it.aim + side
    if (seedOn(it, w, it.aim) || (below < cells && seedOn(it, w, below))) return -60
    // One on another drawer is not in the way.
    return Object.keys(it.seeds).some((n) => it.open[n] && seedOn(it, w, Number(n))) ? 60 : 0
  },
  prompt: (it) => (it.aim === null ? null : it.open[it.aim] ? 'Shut' : 'Open'),
  wants: () => null,
  use: (it,w)=>pull(it,w,it.aim),
  step(it, w, dt) {
    it.aim = aimed(it, w.hero)
    if (it.aim !== null) {
      const [x, y] = cornerOf(it, it.aim)
      it.kind.sign = { x: x + size / 2 - it.x, y: y - (it.y - it.h) }
    }
    if (w.ticks % 40 === 0) refill(it, w)
    it.shaken = Math.max(0, it.shaken - dt)
    it.sigh = Math.max(0, it.sigh - dt)
    for (let n = 0; n < cells; n++) {
      const goal = it.open[n] ? 1 : 0
      if (it.out[n] !== goal) it.out[n] += Math.max(-dt * 7, Math.min(dt * 7, goal - it.out[n]))
    }
  },
  box: (it) =>
    it.open.flatMap((open, n) => {
      if (!open) return []
      const [left, top] = cornerOf(it, n)
      return [{ left, top, right: left + size, bottom: top + 8, ledge: true }]
    }),
  paint(it, b, w) {
    frame(b.ctx, it.x, it.y)
    const target = it.aim
    // Once in its life it breathes as well.
    const swell = it.sigh > 0 && !w.reduced ? Math.sin((1 - it.sigh / 2.4) * Math.PI) * 5 : 0
    for (let n = 0; n < cells; n++) {
      const [x, y] = cornerOf(it, n)
      const out = Math.min(1, it.out[n] + (it.open[n] ? 0 : (swell / 5) * 0.4))
      const how = { polished: n === 26, near: n === target }
      if (out < 0.1) {
        front(b, x, y, n, how)
        continue
      }
      // It is seen a little from above: what is in it, and before that its front, further down and lighter.
      const deep = R(6 * out)
      b.d(ink, x, y, size, size)
      b.d('#1a0f22', x + 1, y + 1, size - 2, deep)
      if (deep > 4) (it.shows[n] ?? odds)(b, x, y, n, it, w)
      b.d('#ffcc87', x, y, 1, deep + 1)
      b.d('#d08a5c', x + size - 1, y, 1, deep + 1)
      front(b, x, y + deep, n, { ...how, deep })
      b.d('#ffcc87', x, y + deep, size, 1)
    }
    if (target !== null) {
      const [x, y] = cornerOf(it, target)
      for (const [u, v] of [[0, 0], [size - 3, 0], [0, size - 3], [size - 3, size - 3]]) b.d('#fff3bb', x + u, y + v, 3, 1) // prettier-ignore
    }
    if (it.land.kept.sock) sock(it, b, w)
    const [x, y] = [R(it.x), R(it.y) + 5]
    write(b, plinth, x, y, {
      font: 'small',
      align: 'center',
      clear: seer(w, x, y),
      color: '#ffcc87',
      shade: '#2a1830',
    })
  },
}

/** The small one in the fourth row is the same cabinet, and all its drawers are as they are in the large one. */
function tiny(b, x, y, n, it) {
  b.d('#7b4442', x + 3, y + 1, 10, 6)
  for (let k = 0; k < cells; k++)
    if (it.open[k]) b.d('#ffcc87', x + 4 + (k % side), y + 1 + Math.floor((k / cells) * 6), 1, 1)
}

/**
 * Sixty-four drawers. Each is a step once it is out, and stays as she left it for good. Its square is the lowest
 * one, left of the middle.
 *
 * - `sets` the signal that is on, for good, once the drawers are like the band on his foot
 * - `inside` what happens when a drawer comes out: `{ [n]: (it, w, x, y) => {} }`, `n` from the top left
 * - `seeds` which seed lies in a drawer: `{ [n]: 'bean' }`
 * - `ajar` which are out before she has touched any
 * - `shows` what is seen in it then: `{ [n]: (b, x, y, n, it, w) => {} }`
 */
export const cabinet = ({ inside = {}, shows = {}, seeds = {}, ajar = [], ...more }) => ({
  // The mark for E goes from drawer to drawer, so it is this one's own.
  kind: { ...kind },
  id: 'cabinet',
  inside,
  seeds,
  ajar,
  shows: { 24: tiny, ...shows },
  w: wide,
  h: wide,
  dx: size / 2,
  ...more,
})

/** The number of a drawer by its row and column, both from 1 as everybody here counts them. */
export const drawer = (row, col) => (row - 1) * side + col - 1
