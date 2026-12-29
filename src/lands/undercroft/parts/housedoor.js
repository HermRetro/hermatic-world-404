import { ink, cream, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { counting, knock, showKnocks, silence } from '../../kit/parts/gates/knocks.js'
import { ring } from '../../kit/ring.js'
import { sizeOf } from '../../kit/text/write.js'
import { brass, iron } from '../furniture/piece.js'

const R = Math.round
// Leaf: shadow, dark side, face, light.
const leaves = {
  red: ['#41234b', '#6b3346', '#8a4a5b', '#b8645f'],
  green: ['#22304a', '#2f4d58', '#41707a', '#6f9fa0'],
  blue: ['#232448', '#36406e', '#4d5a8e', '#8088b8'],
  wood: ['#41234b', '#6d3945', '#9f514b', '#c57351'],
}

// Which way the top of a house and its right hand point today, by how it fell.
const lies = {
  up: [0, -1, 1, 0],
  left: [-1, 0, 0, -1],
  right: [1, 0, 0, 1],
  down: [0, 1, -1, 0],
}

/** Rectangles said in `along, up` from the middle of a doorstep, laid down as the house lies. */
function turner(d, x, y, way) {
  const [ux, uy, rx, ry] = lies[way]
  return (c, u, v, w = 1, h = 1) => {
    const a = [x + rx * u + ux * v, y + ry * u + uy * v]
    const z = [x + rx * (u + w) + ux * (v + h), y + ry * (u + w) + uy * (v + h)]
    d(c, Math.min(a[0], z[0]), Math.min(a[1], z[1]), Math.abs(a[0] - z[0]), Math.abs(a[1] - z[1]))
  }
}

/** The number of the house in brass, its middle at `u`, its lower edge at `v`. */
function figures(r, text, u, v) {
  const { glyph } = sizeOf('plain')
  const list = [...text].map(glyph)
  let at = u - R((list.reduce((sum, one) => sum + one.wide + 1, -1) + 0.1) / 2)
  for (const { wide, rows } of list) {
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < wide; i++)
        if (rows[j][i] === '#') {
          r('#4b2c3a', at + i, v + 5 - j)
          r(brass[4], at + i, v + 6 - j)
        }
    at += wide + 1
  }
}

const tall = 46
const wide = 34

// Stones all round it.
function frame(r) {
  r(ink, -17, 0, wide, tall)
  for (let v = 0; v < tall - 1; v += 9) {
    r('#5d5680', -16, v, 5, 8)
    r('#5d5680', 11, v, 5, 8)
    r('#857a9f', -16, v + 7, 5, 1)
    r('#857a9f', 11, v + 7, 5, 1)
  }
  r('#5d5680', -16, tall - 6, 32, 5)
  r('#a9a0bd', -16, tall - 2, 32, 1)
}

function front(r, { number, color, ajar }) {
  const tones = leaves[color]
  if (!ajar) frame(r)
  r(ink, -11, 0, 22, 40)
  r(tones[1], -10, 0, 20, 39)
  r(tones[2], -9, 1, 18, 37)
  // Two panels below, and a pane of dark glass on top.
  for (const u of [-8, 1]) {
    r(tones[0], u, 3, 7, 13)
    r(tones[1], u + 1, 4, 5, 11)
    r(tones[3], u, 2, 7, 1)
  }
  r(ink, -8, 30, 16, 7)
  r('#34345c', -7, 31, 14, 5)
  r('#6c7096', -5, 32, 1, 3)
  r('#6c7096', 2, 32, 1, 3)
  r(brass[3], 6, 17, 2, 3)
  figures(r, number, 0, 20)
}

// From a door that lies in the floor one sees its edge, and the stone beside it with the number on it.
function sill(r, { number, color }, way, d) {
  const tones = leaves[color]
  d(ink, 0, 27, 36, 5)
  d(tones[2], 1, 28, 34, 4)
  d(tones[3], 1, 28, 34, 1)
  for (const x of [5, 29]) d(brass[2], x, 28, 3, 4)
  d(ink, 34, 12, 20, 20)
  d('#5d5680', 35, 13, 18, 19)
  d('#a9a0bd', 35, 13, 18, 1)
  d('#423b5f', 35, 30, 18, 2)
  const [ux, uy] = lies[way]
  figures(turner(d, 44 - ux * 4, 22 - uy * 4, way), number, 0, 0)
}

const pictures = new Map()
function pictureOf(it) {
  const { number, color, way, flat, ajar } = it
  const key = [number, color, way, flat, ajar].join()
  if (!pictures.has(key)) {
    const size = 60
    pictures.set(
      key,
      flat
        ? still(56, 32, ({ d }) => sill(turner(d, 0, 0, 'up'), it, way, d))
        : still(size * 2, size * 2, ({ d }) => front(turner(d, size, size, way), it)),
    )
  }
  return pictures.get(key)
}

const lasts = 0.24

const kind = {
  layer: -1,
  reach: 10,
  touchedBy: { bobbin:true },
  toolPoint(it) {
    if(it.flat) return {x:it.x-11,y:it.y-14}
    const [ux,uy]=lies[it.way]
    return {x:it.x+it.foot[0]+ux*16,y:it.y+it.foot[1]+uy*16}
  },
  start(it) {
    silence(it)
    it.hit = it.tried = -9
    it.claps = null
  },
  // Under the window of Number 9 she jumps for something else, so nothing here answers in the air.
  prompt: (it, w) => (w.hero.ground ? 'Knock' : null),
  first: (it, w) => (w.carried ? -6 : -2),
  use(it, w) {
    const { length } = it.knocks
    knock(it, w)
    if (it.knocks.length === length) return 'operate'
    it.hit = w.time
    if (it.knocks.length === 1) it.onKnock?.(it, w)
    return 'operate'
  },
  hear(it, w, { name }) {
    // Shops clap their slots to it, as often as the postman has stopped when he comes to them.
    if (name === 'tune:errand' && it.stop) it.claps = { at: w.time + 3, left: it.stop }
  },
  step(it, w, dt) {
    counting(it, w, dt)
    const { claps } = it
    if (!claps || w.time < claps.at) return
    claps.at += 0.36
    it.hit = w.time
    w.call('flap', it.x, it.y - 24, it, 180)
    ring(w, it.land, it.x, it.y - 24, { from: 4, to: 30, lasts: 0.5 })
    if (--claps.left <= 0) it.claps = null
  },
  light: (it, w) =>
    it.lit(it, w) ? { x: it.x + it.lampAt[0], y: it.y + it.lampAt[1], radius: 40 } : null,
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    const [dx, dy] = it.foot
    if (it.flat) pictureOf(it)(b.ctx, x + dx, y + dy)
    else pictureOf(it)(b.ctx, x + dx, y + dy + 60)
    // The ring on the door goes up and falls.
    const up = w.time - it.hit < lasts ? 2 : 0
    if (it.flat) {
      // The sill in the cached picture starts 28 pixels left of its centre.
      d(ink, x + dx - 17, y + dy - 26 - up, 12, 7)
      d(brass[3], x + dx - 16, y + dy - 25 - up, 10, 2)
      d(brass[1], x + dx - 16, y + dy - 23 - up, 2, 3)
      d(brass[1], x + dx - 8, y + dy - 23 - up, 2, 3)
    } else {
      const r = turner(d, x + dx, y + dy, it.way)
      r(ink, -5, 13 + up, 7, 7)
      r(brass[4], -4, 18, 5, 1)
      r(brass[3], -4, 14 + up, 5, 1)
      r(brass[2], -4, 14 + up, 1, 5)
      r(brass[2], 0, 14 + up, 1, 5)
    }
    lamp(it, b, w, x + it.lampAt[0], y + it.lampAt[1])
    // The dents in the bracket count the postman's stops. He comes
    // back down the even side. A double gap separates each group of three.
    if(it.stop && w.time-it.hit<3) {
      const u=x+it.lampAt[0]+(it.flat?12:0), v=y+it.lampAt[1]-8
      const left=u-Math.floor(it.stop/2)*3-Math.floor((it.stop-1)/3)
      const len=(it.stop-1)*3+Math.floor((it.stop-1)/3)*2+2
      b.line(iron[2],x+it.lampAt[0],v+3,u,v+1,2)
      d(ink,left-2,v-2,len+4,6)
      d(iron[1],left-1,v-1,len+2,4)
      for(let i=0;i<it.stop;i++) d(it.lit(it,w)?brass[4]:iron[4],left+i*3+Math.floor(i/3)*2,v,2,2)
    }
  },
  near: showKnocks,
}

// A small lamp on an arm of iron. A knock too early only makes it blink once, slowly.
function lamp(it, b, w, x, y) {
  const { d } = b
  const [ax, ay] = it.arm
  b.line(ink, x, y, x + ax, y + ay, 3)
  b.line(iron[2], x, y, x + ax, y + ay, 1)
  const tried = w.time - it.tried
  const lit = it.lit(it, w)
  const faint = !lit && tried > 0.12 && tried < 0.7
  d(ink, x - 4, y - 5, 9, 11)
  d(iron[2], x - 3, y - 4, 7, 9)
  d(iron[3], x - 3, y - 4, 7)
  d(lit ? '#ffcc87' : faint ? '#9f6a45' : '#2b2549', x - 2, y - 2, 5, 5)
  if (lit) d(cream, x - 1, y - 1, 3, 3)
  else if (!faint) d('#4a4a78', x - 1, y - 1, 1, 2)
  d(lit ? peach : iron[1], x - 3, y + 4, 7)
  if (lit) emit(b.ctx, x, y, 40, 0xffb070, 0.9)
}

// Where the doorstep is, and where the lamp hangs, seen from the middle of the foot of the thing.
const stands = {
  up: { foot: [0, 0], lampAt: [23, -36], arm: [-7, 0], w: 34, h: 46 },
  left: { foot: [22, -18], lampAt: [-19, -41], arm: [0, 6], w: 46, h: 36 },
  right: { foot: [-22, -18], lampAt: [19, -41], arm: [0, 6], w: 46, h: 36 },
}

/**
 * The front door of a house, lying as the house lies: E knocks at it. Beside it hangs a small lamp.
 *
 * - `number` in brass, `color` of the leaf: `red green blue wood`
 * - `way` where the top of the house points: `up down left right`
 * - `ajar` it stands open into the house, so there is only its leaf
 * - `flat` the door lies in the floor and only its edge shows, with the number on a stone beside it
 * - `high` for a door that hangs upside down from the roof: so many squares above her floor it begins
 * - `lit(it, w)` whether its lamp burns, `onKnock(it, w)` for the first knock of a row
 * - `stop` how often its slot claps when somebody plays the errand
 */
export function houseDoor({
  way = 'up',
  color = 'wood',
  flat = false,
  ajar = false,
  high = 0,
  lit,
  ...more
}) {
  const at = flat
    ? { foot: [0, 0], lampAt: [15, -25], arm: [0, 7], w: 46, h: 24, reach: 6 }
    : way === 'down'
      ? { foot: [0, -high * 16], lampAt: [23, 34 - high * 16], arm: [-7, 0], w: 34, h: high * 16 }
      : stands[way]
  return {
    kind,
    era: 'now',
    free: true,
    way,
    color,
    flat,
    ajar,
    lit: lit ?? (() => false),
    ...at,
    ...more,
  }
}
