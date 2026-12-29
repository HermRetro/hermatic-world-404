import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { ring } from '../../kit/ring.js'
import { size } from '../../kit/tiles.js'
import { brass } from '../furniture/piece.js'

const R = Math.round

// The comedy in five moments: where each is played, in columns, and what somebody has to do there. The first,
// second and fourth are deeds and can come too early. The others only need somebody to stand and look.
export const crosses = { rests: 145, leaps: 151, looksBack: 142, knocks: 148, looksAtUs: 139 }
const order = Object.keys(crosses)
const half = 13
const long = 1

const tests = {
  rests: (h) => h.sit > 0.55,
  leaps: (h, up) => up > 14 && h.vy < 0,
  looksBack: (h, up, it) => it.still > long && h.dir < 0,
  knocks: (h, up, it, w) => it.knocked > w.time - 0.05,
  looksAtUs: (h, up, it) => it.still > long && h.dir < 0 && h.old,
}
const deeds = new Set(['rests', 'leaps', 'knocks'])

function act(it, w, name) {
  const n = order.indexOf(name)
  if (n < it.n || w.kept(it)) return
  if (n > it.n) {
    if (!deeds.has(name)) return
    // Somebody down there clears his throat. It begins again with the first.
    if (w.time - it.coughed > 1.5) w.call('cough', it.x - 200, it.y - 20, it, 420)
    ring(w, it.land, it.x - 220, it.y + 8, { from: 2, to: 16, lasts: 0.5 })
    it.coughed = w.time
    it.missed = name
    it.n = 0
    return
  }
  it.n++
  it.lit[name] = w.time
  const x = it.at(name)
  w.play(it, n, { aside: x - it.x, up: 44 })
  ring(w, it.land, x, it.y - 4, { from: 3, to: 20, lasts: 0.45 })
  if (name === 'knocks' && !w.gear.has('handheld')) {
    // The fifth moment nobody can give them yet. One person is pleased all the same.
    w.call('clap', it.x - 210, it.y, it, 420)
    ring(w, it.land, it.x - 210, it.y + 8, { from: 2, to: 22, lasts: 0.7 })
  }
  if (name !== 'looksAtUs') return
  it.over = w.time
  w.call('applause', it.x - 160, it.y, it, 700)
  done(w, it, { x, y: it.y - 24 })
}

const play = {
  layer: 0,
  start(it, w) {
    it.at = (name) => it.land.left + (crosses[name] + 0.5) * size
    it.n = w.kept(it) ? order.length : 0
    it.lit = {}
    it.still = 0
    it.knocked = it.coughed = it.over = -99
    it.deed = it.missed = null
  },
  step(it, w, dt) {
    const { hero: h } = w
    const up = it.y - h.y
    const near = up > -4 && up < 70 && order.find((name) => Math.abs(h.x - it.at(name)) < half)
    it.still = near && h.ground && Math.abs(h.vx) < 4 && !(h.sit > 0.1) ? it.still + dt : 0
    if (!near) return void (it.deed = null)
    if (!tests[near](h, up, it, w)) {
      if (h.ground && !(h.sit > 0)) it.deed = null
      return
    }
    // One leap is one leap, however long it lasts.
    if (it.deed === near) return
    it.deed = near
    act(it, w, near)
  },
  light(it, w) {
    const all = order.filter((name) => shines(it, w, name))
    return all.length ? all.map((name) => ({ x: it.at(name), y: it.y - 8, radius: 34 })) : null
  },
  paint(it, b, w) {
    const { d } = b
    for (const name of order) {
      const x = R(it.at(name))
      const y = R(it.y)
      // The trap has opened under the second cross.
      if (name === 'leaps' && w.kept(it)) continue
      for (let n = -3; n <= 3; n++) for (const k of [-1, 1]) d('#e8dcd8', x + n, y + 7 + n * k, 2, 1)
      shell(b, x, y, shines(it, w, name))
    }
  },
}
// Too early, the light at her feet comes on for a moment and goes out again.
const shines = (it, w, name) =>
  w.kept(it) || order.indexOf(name) < it.n || (name === it.missed && w.time - it.coughed < 0.7)

// A footlight behind its shell of tin, seen from where nobody is supposed to stand.
function shell(b, x, y, lit) {
  const { d } = b
  d(ink, x - 7, y - 6, 14, 7)
  d(brass[lit ? 3 : 1], x - 6, y - 5, 12, 5)
  d(brass[lit ? 4 : 2], x - 6, y - 5, 12)
  for (const u of [-3, 0, 3]) d(brass[lit ? 2 : 0], x + u, y - 4, 1, 4)
  if (!lit) return
  d(cream, x - 3, y - 8, 6, 2)
  d(peach, x - 2, y - 10, 4, 2)
  emit(b.ctx, x, y - 12, 34, 0xffd9a0, 0.7)
}

/** The five crosses on the stage and whoever watches from the dark. `sets` when the comedy has been played. */
export const comedy = (options) => ({
  kind: play,
  w: 20 * size,
  h: 60,
  free: true,
  always: true,
  ...options,
})

// The door on the canvas. It opens to nobody, and everybody in the house believes in it.
const painted = {
  touchedBy: {bobbin: (it,w)=>{
    const stage=it.land.things.find(one=>one.name===it.for)
    if(stage && !w.kept(stage)) act(stage,w,'knocks')
    it.hit=w.time
    w.call('knock',it.x,it.y-20,it,200)
    return 'operate'
  }},
  layer: -1,
  reach: 4,
  start: (it) => (it.hit = -9),
  prompt: () => 'Knock',
  first: () => -2,
  use(it, w) {
    it.hit = w.time
    w.call('knock', it.x, it.y - 20, it, 200)
    const all = it.land.things.find((one) => one.name === it.for || one.id?.endsWith('/' + it.for))
    if (all) all.knocked = w.time
    return 'operate'
  },
  paint(it, { d }, w) {
    const [x, y] = [R(it.x), R(it.y)]
    // A flat of canvas on a frame, with a strut behind it. It shakes when it is knocked at.
    const s = w.time - it.hit < 0.3 && !w.reduced ? R(Math.sin((w.time - it.hit) * 50)) : 0
    d(ink, x - 17 + s, y - 52, 35, 52)
    d('#5f7478', x - 16 + s, y - 51, 33, 50)
    for (let v = 3; v < 50; v += 8)
      for (let u = (v >> 3) % 2 ? 0 : 6; u < 31; u += 12) d('#4d5f66', x - 15 + u + s, y - v - 1, 6, 1)
    d(ink, x - 10 + s, y - 42, 21, 42)
    d('#8a4a5b', x - 9 + s, y - 41, 19, 41)
    d('#b8645f', x - 9 + s, y - 41, 19)
    for (const v of [37, 18]) {
      d('#6b3346', x - 6 + s, y - v, 13, 14)
      d('#a45658', x - 6 + s, y - v + 13, 13)
    }
    d('#ffe29c', x + 5 + s, y - 22, 3, 3)
    // Its light is painted too, on the wrong side.
    d('#cfc5d2', x + 13 + s, y - 34, 2, 5)
  },
}
export const canvasDoor = (options) => ({ kind: painted, w: 30, h: 52, free: true, ...options })

const tongues = /** @type {[number, number, string][]} */ ([
  [16, 26, ink],
  [15, 25, '#9f514b'],
  [11, 18, '#ed965b'],
  [6, 11, '#ffcc87'],
])
const flames = {
  layer: -1,
  paint(it, { d }) {
    const [x, y] = [R(it.x), R(it.y)]
    // Cut out of cardboard, and somebody has given it eyes by mistake: two knots in the paper.
    for (const [w, h, c] of tongues)
      // prettier-ignore
      for (let v = 0; v < h; v++) {
        const k = v / h
        const far = R(w * Math.sqrt(1 - k) * (0.75 + 0.25 * Math.cos(k * 9)))
        const lean = R(3 * Math.sin(k * 5))
        d(c, x - far + lean, y - v - 5, far * 2, 1)
      }
    d(ink, x - 18, y - 6, 36, 6)
    d('#6d3945', x - 17, y - 5, 34, 4)
    d('#9f514b', x - 17, y - 5, 34, 1)
    for (const u of [-12, 0, 11]) d('#c57351', x + u, y - 4, 3, 2)
  },
}
export const cardboardFire = (options) => ({ kind: flames, w: 34, h: 30, free: true, ...options })

// The weight for the scenery. It comes down as the last thing that evening, through the trap, and its rope is
// the way up again.
const late = 0.7
const bag = {
  layer: 1,
  always: true,
  start: (it, w) => (it.fall = w.meets(it) ? 9 : 0),
  step(it, w, dt) {
    if (it.fall === 9 || !w.meets(it) || (w.hero.old && !it.fall)) return
    if (!it.fall) w.call('snap', it.x, it.y - it.high, it, 300)
    it.fall += dt
    if (it.fall < late + Math.sqrt(it.high / 450)) return
    it.fall = 9
    w.call('thud', it.x, it.y, it, 260)
    // Felt on the stage and in the seats, not a street further on.
    if (!w.reduced && Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 260)
      w.shake = Math.max(w.shake, 0.15)
    w.puff({
      x: it.x,
      y: it.y - 2,
      wide: 14,
      count: 14,
      vy: -30,
      spread: 40,
      colors: ['#a9a0bd', '#857a9f'],
    })
  },
  rope: (it) => (it.fall === 9 ? [it.x, it.y - it.climbs, it.y - 8] : null),
  paint(it, b) {
    const { d } = b
    const down = it.fall === 9 ? it.high : 450 * Math.max(0, it.fall - late) ** 2
    const [x, y] = [R(it.x), R(it.y - it.high + Math.min(it.high, down))]
    const top = R(it.y - it.high) - 26
    b.line(ink, x, top, x, y - 20, 4)
    b.line('#cfa467', x, top, x, y - 20, 2)
    for (let v = top + 3; v < y - 20; v += 5) d('#8a5236', x - 1, v, 2)
    d(ink, x - 9, y - 18, 18, 18)
    d('#857a9f', x - 8, y - 17, 16, 16)
    d('#a9a0bd', x - 8, y - 17, 5, 14)
    d('#5d5680', x + 3, y - 15, 5, 14)
    d(ink, x - 5, y - 22, 10, 5)
    d('#a9a0bd', x - 4, y - 21, 8, 3)
    d('#8a5236', x - 4, y - 18, 8, 1)
  },
}
/** Hangs `high` px over the place where it lands when its signal comes. She climbs its rope for `climbs` px. */
export const sandbag = (options) => ({ kind: bag, w: 18, h: 22, free: true, era: 'now', ...options })

// Whoever sat here for years went home. For every moment that is right one moth takes a seat, and stays.
const seats = /** @type {[number, number][]} */ ([
  [-8, 0],
  [-3, 1],
  [-6, 2],
  [-1, 0],
  [-10, 1],
])
const guests = {
  layer: 1,
  always: true,
  start: (it) => (it.came = []),
  step(it, w, dt) {
    const { n, coughed } = it.land.things.find((one) => one.kind === play)
    for (const k of seats.keys()) it.came[k] = k < n ? Math.min(1, (it.came[k] ?? (n === 5 && coughed < 0 ? 1 : 0)) + dt / 1.4) : undefined // prettier-ignore
  },
  paint(it, { d }, w, t) {
    for (const [k, [col, row]] of seats.entries()) {
      const near = it.came[k]
      if (near === undefined) continue
      const far = w.reduced ? 0 : (1 - near) ** 2
      const x = R(it.x + col * size + far * (70 - 30 * k) + 9 * far * Math.sin(near * 14))
      const y = R(it.y - row * 9 - far * 60)
      const flaps = near < 1 && !w.reduced && Math.sin(near * 60) > 0
      // Wings folded like a coat, two feelers, all looking at the stage.
      if (flaps) {
        d(ink, x - 7, y - 9, 15, 5)
        d('#e8c39a', x - 6, y - 8, 13, 3)
      } else {
        d(ink, x - 5, y - 9, 10, 9)
        d('#b98a78', x - 4, y - 8, 8, 7)
        d('#f4e3d2', x - 4, y - 8, 3, 6)
        d('#7a5168', x - 1, y - 5, 2, 2)
      }
      d(ink, x + 2, y - 12, 4, 4)
      d('#f4e3d2', x + 3, y - 11, 2, 2)
      const nods = near === 1 && !w.reduced && Math.sin(t * 0.7 + k * 2) > 0.9 ? 1 : 0
      d('#e8c39a', x + 5, y - 14 + nods)
      d('#e8c39a', x + 6, y - 15 + nods)
    }
  },
}
export const moths = () => ({ kind: guests, w: 14 * size, h: 40, free: true, era: 'now' })

// What the poster shows: a girl on a cross, in the light, with something round over each ear.
export function starring({ d, disk }, w, h) {
  const x = w >> 1
  disk('#efa855', x, h - 6, 24, 20)
  disk('#ffcc87', x, h - 6, 18, 16)
  for (const side of [-1, 1])
    for (let v = 0; v < h; v++) {
      const wide = 16 - Math.round(7 * Math.sin((v / h) * Math.PI))
      for (let u = 0; u < wide; u++)
        d(u % 5 === 4 ? '#4b2440' : u % 5 ? '#b8645f' : '#d9655a', side < 0 ? u : w - 1 - u, v)
    }
  d('#4b2440', 0, h - 4, w, 4)
  d(ink, x - 5, h - 14, 11, 9)
  d(ink, x - 4, h - 6, 3, 4)
  d(ink, x + 2, h - 6, 3, 4)
  disk(ink, x, h - 19, 8)
  d('#ffe9cf', x - 4, h - 20, 9, 7)
  d(ink, x - 5, h - 23, 10, 4)
  for (const u of [-9, 6]) {
    d(ink, x + u - 1, h - 22, 6, 8)
    d('#e0a052', x + u, h - 21, 4, 6)
  }
  d(ink, x - 2, h - 18, 1, 2)
  d(ink, x + 2, h - 18, 1, 2)
}
