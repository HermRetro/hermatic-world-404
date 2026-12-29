import { emit } from '../../../lighting/lights.js'
import { ink, violet, peach, cream } from '../../../art/brush.js'
import { rings } from '../../kit/parts/instruments/index.js'
import { note } from '../../kit/parts/notes/note.js'
import { done } from '../../kit/parts/finds/done.js'
import { still } from '../../kit/paint/decor.js'
import { lamp } from '../blocks/thorns.js'
import { papers, prints } from '../texts.js'
import { at, eased, near } from './watch.js'

// The caves under the ridge: 21 a wall that hums, 24 a crack with a mirror in it, 35 somebody who talks in his sleep.
const R = Math.round

// ---- 21

const wall = { x: 4096, y: at(4096) }
/** A child's drawing: a cave with its mouth wide open, and rings of song that come out of it. */
const drawing = (pen, w, h) => {
  const [x, y] = [w / 2, h - 8]
  for (let n = 0; n < 12; n++) {
    const [a, b] = [(n / 12) * Math.PI, ((n + 1) / 12) * Math.PI]
    for (const r of [22, 13])
      pen.line(x - r * Math.cos(a), y - r * Math.sin(a), x - r * Math.cos(b), y - r * Math.sin(b))
  }
  for (const r of [30, 38])
    for (let n = 2; n < 8; n++) {
      const [a, b] = [(n / 10) * Math.PI, ((n + 0.6) / 10) * Math.PI]
      pen.line(x - r * Math.cos(a), y - r * Math.sin(a), x - r * Math.cos(b), y - r * Math.sin(b))
    }
  pen.line(x - 34, y, x + 34, y)
}
const niche = {
  layer: -2,
  start: (it, w) => (it.open = w.on(it.land, 'inner-open') ? 1 : 0),
  step(it, w, dt) {
    it.open = eased(it.open, !!w.on(it.land, 'inner-open'), dt, 1)
    if (it.open === 1) done(w, it, { y: it.y - 18 })
  },
  paint(it, b, w) {
    if (!it.open) return
    const [x, y] = [R(it.x), R(it.y) + 2]
    const high = R(32 * (w.reduced ? 1 : it.open))
    for (let v = 0; v < high; v++) {
      const half = R(13 * Math.sqrt(1 - Math.max(0, (v - 20) / 13) ** 2)) - (v % 5 === 0 ? 1 : 0)
      b.d(ink, x - half - 1, y - v, 2 * half + 3)
      b.d('#241b45', x - half, y - v, 2 * half + 1)
      if (v % 6 === 0) b.d('#4b3a7c', x - half, y - v, 3)
    }
    emit(b.ctx, x, y - 16, 40, '#a98ae0', 0.6 * it.open)
  },
}

// ---- 24

const lampAt = lamp.x
const mirror = { x: 5532, y: at(5532) }
const glass = still(24, 34, (b) => {
  const { d } = b
  for (let v = 0; v < 34; v++) {
    const half = R(9 * Math.sin((v / 33) * Math.PI)) + (v % 4 === 0 ? 1 : 0)
    d(ink, 12 - half - 1, v, 2 * half + 3)
    d('#4c7691', 12 - half, v, 2 * half + 1)
    d('#97d4e0', 12 - half, v, Math.max(1, half - 2))
  }
  d(ink, 14, 6, 1, 12)
  d(ink, 13, 17, 1, 9)
})
const lampOf = (it) => it.land.things.find(({ name }) => name === lamp.id)
const crack = {
  reach: 11,
  sign: { x: 0, y: -48 },
  start: (it) => Object.assign(it, { lit: 0, blink: null }),
  // The lamp itself says how it is turned away from the east; this is for whoever wants it back.
  touchedBy:{bobbin:true,lens:true},
  prompt: (it, w) => (w.found.has('road/thorns') && lampOf(it).west ? prints.turn : null),
  use(it, w) {
    Object.assign(lampOf(it), { west: false, turned: 0 })
    w.noise('scrape', it.x, it.y - 40)
    return 'operate'
  },
  step(it, w, dt) {
    it.lit = eased(it.lit, w.found.has('road/thorns') && !lampOf(it).west, dt, 0.7)
    if (it.lit < 1) return void (it.blink = null)
    // In the glass stands the ridge, as large as a thumb. It takes a while to notice that it is being looked at.
    if (it.blink === null && near(w.hero, mirror.x, mirror.y, 46)) it.blink = w.time + 1.4
    if (it.blink !== null && w.time > it.blink + 0.5) done(w, it, { x: mirror.x, y: mirror.y - 22 })
  },
  atop(it, b, w) {
    const { ctx, d } = b
    const [x, y] = [mirror.x, mirror.y - 8]
    if (!it.lit) {
      // From the wrong side only a thin line of light betrays it.
      for (let v = 0; v < 20; v++) if (v % 5) d('#6fa0b4', x + (v % 7 === 0 ? 1 : 0), y - 8 - v)
      return
    }
    ctx.save()
    ctx.globalAlpha = 0.16 * it.lit
    for (let u = 0; u < x - lampAt; u++)
      d(peach, lampAt + u, at(lampAt) - 38 - R(u * 0.12), 1, 8 + R(u * 0.5))
    ctx.globalAlpha = it.lit
    glass(ctx, x, y)
    for (let u = -7; u < 8; u++) d('#2a3a5c', x + u, y - 14 - R(5 * Math.sin((u + 9) * 0.32)), 1, 8)
    const since = it.blink === null ? -1 : w.time - it.blink
    const open = since > 0 && since % 5 < 0.9 && !(since > 0.35 && since < 0.5)
    if (open) {
      d(cream, x - 4, y - 16, 3, 2)
      d(cream, x + 2, y - 16, 3, 2)
      d(ink, x - 3, y - 16, 1, 2)
      d(ink, x + 3, y - 16, 1, 2)
    }
    ctx.restore()
    emit(ctx, x, y - 16, 46, peach, 0.8 * it.lit)
  },
}

// ---- 35

const views = [
  ['#2a3568', '#5fb7c6', '#ffcc87'],
  ['#3a5a4c', '#8db36e', '#fff3bb'],
  ['#5a3a68', '#d08a80', '#ffe2a0'],
  ['#234a5e', '#99e3ca', '#ff9f6e'],
]
const heap = {
  layer: 3,
  start: (it) => Object.assign(it, { at: null, n: -1 }),
  hear(it, w, { name }) {
    if (name !== 'tune:homeward' || (it.at !== null && w.time - it.at < 6)) return
    it.at = w.time + 1.6
    it.n = (it.n + 1) % views.length
  },
  step(it, w) {
    if (it.at !== null && w.time - it.at > 1.5) done(w, it, { y: it.y - 30 })
  },
  // One turns over in its sleep, and for a moment there is a whole country in it.
  atop(it, b, w) {
    if (it.at === null) return
    const age = w.time - it.at
    if (age < 0 || age > 5) return
    const u = Math.min(1, age * 1.4, (5 - age) * 1.4)
    const half = R(7 + 13 * (w.reduced ? 1 : u))
    const [x, y] = [R(it.x), R(it.y) - 34]
    const [sky, land, light] = views[it.n]
    const { d, ctx } = b
    d(ink, x - half - 1, y - half - 1, 2 * half + 2, 2 * half + 2)
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - half, y - half, 2 * half, 2 * half)
    ctx.clip()
    d(sky, x - half, y - half, 2 * half, 2 * half)
    for (let v = -half; v < half; v++) {
      const hill = R(5 * Math.sin((v + it.n * 9) * 0.16) + 3 * Math.sin(v * 0.37))
      d(land, x + v, y + 6 + hill, 1, 2 * half)
    }
    for (let n = 0; n < 5; n++) d(cream, x - 15 + ((n * 13) % 31), y - 17 + ((n * 7) % 12))
    d(ink, x + 2, y - 2, 8, 9)
    d(light, x + 5, y + 1, 2, 3)
    ctx.restore()
    d(violet, x - half, y - half, 2 * half, 1)
    emit(ctx, x, y, 60, land, 0.7 * u)
  },
}

export const caveFinds = [
  rings({ id: 'inner-ring', of: 'wall', reach: 10, sets: 'inner-open', keep: true, x: wall.x, y: wall.y }),
  { kind: niche, id: 'inner', ...wall, w: 28, h: 34 },
  note({
    id: 'road/cave',
    title: papers.cave.title,
    leaves: { shows: papers.cave.shows, art: drawing, tall: 52 },
    look: 'child',
    when: 'inner-open',
    x: wall.x + 24,
    y: at(wall.x + 24),
  }),
  { kind: crack, id: 'crack', x: lampAt, y: at(lampAt), w: 16, h: 44 },
  { kind: heap, id: 'heap-dreams', x: 4850, y: at(4850), w: 40, h: 60 },
]
