import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'
import { eighth, tunes } from '../../kit/tunes.js'
import { prompts } from '../../words.js'
import { brass, dim, iron, slab, wood } from '../furniture/piece.js'

// Places that answer whoever has got there: the ear of the stone head, the orchestrion under the stage, the horse in
// the attic, the matchbox in the niche, the last leaf, and what the lamp shop does once it is open.

const R = Math.round
const S = Math.sin

// ---- the ear

const songs = [tunes.evergreen, tunes.lullaby]
const slower = 2.4
const ear = {
  start(it) {
    it.sat = 0
    it.beat = -1
  },
  step(it, w, dt) {
    const h = w.hero
    const on = h.sit > 0.6 && Math.abs(h.x - it.x) < 48 && Math.abs(h.y - it.y) < 20
    it.sat = on ? it.sat + dt : 0
    if (!on) return void (it.beat = -1)
    // What she has on her ears comes through the stone, and the stone takes its time.
    const song = songs[Math.floor(it.sat / 24) % songs.length]
    const beat = Math.floor(it.sat / (eighth * slower)) % (song.eighths + 4)
    if (beat !== it.beat) {
      it.beat = beat
      const note = song.notes[beat]
      if (note !== undefined)
        w.play(it, note, { name: 'through-stone', sound: 'music-box', up: 26, range: 60 })
    }
    if (it.sat < 5) return
    if (done(w, it, { x: it.x, y: it.y - 20 })) {
      // The whole head breathes once, and there is dust on its lids.
      const lid = it.land.things.find((one) => one.name === 'eyelid') ?? it
      w.noise('great-breath', it.x, it.y)
      w.puff({ x: lid.x, y: lid.y - 40, count: 14, spread: 40, vy: 10, gravity: 20, life: 2, colors: ['#a9a0bd', '#857a9f'] }) // prettier-ignore
    }
  },
}
/** Whoever sits in the ear hears her own music, much slower. */
export const innerEar = (options) => ({ kind: ear, w: 60, h: 30, ...options })

// ---- the orchestrion

const cabinet = {
  always: true,
  layer: -1,
  start(it) {
    it.at = 0
    it.beat = -1
    it.moths = 0
  },
  step(it, w, dt) {
    const plays = w.on(it.land, it.plays)
    it.moths += Math.max(-dt * 6, Math.min(dt * 3, (plays ? 26 : 0) - it.moths))
    if (!plays) return void ((it.beat = -1), (it.at = 0))
    it.at += dt
    // Every tune she has, one after the other, and between them it draws breath.
    const known = Object.keys(tunes).filter((name) => w.found.has('tape:' + name))
    const list = [...known, 'errand']
    let beat = Math.floor(it.at / eighth)
    const total = list.reduce((sum, name) => sum + tunes[name].eighths * 2 + 4, 0)
    beat %= total
    if (beat === it.beat) return
    it.beat = beat
    for (const name of list) {
      const { eighths, notes } = tunes[name]
      if (beat < eighths * 2) {
        const note = notes[beat % eighths]
        if (note !== undefined)
          w.play(it, note, { name: 'orchestrion', sound: 'organ', up: 44, range: 200 })
        break
      }
      beat -= eighths * 2 + 4
      if (beat < 0) break
    }
    if (it.at > 6) done(w, it, { x: it.x, y: it.y - 40 })
  },
  light: (it, w) => (w.on(it.land, it.plays) ? { x: it.x, y: it.y - 34, radius: 70 } : null),
  paint(it, b, w, t) {
    const { d, disk, ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    const plays = w.on(it.land, it.plays)
    const now = w.reduced || !plays ? 0 : t
    slab(b, x - 40, y - 30, 80, 30, wood)
    slab(b, x - 34, y - 46, 68, 17, dim)
    d(ink, x - 30, y - 43, 60, 12)
    // Pipes, a drum with its stick, and a small conductor of tin.
    for (let n = 0; n < 11; n++) {
      const tall = 8 + Math.abs(5 - n) * 2
      const open = plays && (n * 3 + it.beat) % 5 === 0 ? 1 : 0
      d(n % 2 ? brass[3] : brass[2], x - 28 + n * 4, y - 32 - Math.min(10, tall), 3, Math.min(10, tall))
      d(open ? cream : ink, x - 27 + n * 4, y - 35, 1, 2)
    }
    disk(ink, x + 22, y - 37, 5)
    disk('#e9dcc6', x + 22, y - 37, 4)
    const hit = plays && it.beat % 2 ? 2 : 0
    b.line(brass[4], x + 30, y - 44 + hit, x + 24, y - 38 + hit, 1)
    const wave = R(3 * S(now * 7))
    d(ink, x - 3, y - 58, 7, 12)
    d('#8a4a5b', x - 2, y - 53, 5, 7)
    disk('#ffcc87', x, y - 55, 2)
    b.line(ink, x + 2, y - 51, x + 7, y - 55 + wave, 1)
    for (const u of [-34, -14, 6, 26]) {
      d(wood[1], x + u, y - 25, 9, 18)
      d(wood[4], x + u, y - 25, 9)
    }
    if (plays) emit(ctx, x, y - 38, 74, 0xffb070, 0.9)
    // The house is full again. They have come through the grille and sit in rows.
    const n = Math.floor(it.moths)
    for (let i = 0; i < n; i++) {
      const [u, v] = [(i % 9) * 11 - 44 + (Math.floor(i / 9) % 2) * 5, Math.floor(i / 9) * 8]
      const beats = !w.reduced && (R(t * 5) + i * 3) % 11 < 2
      d('#cfc5d2', x + u - (beats ? 1 : 2), y - 76 - v, beats ? 3 : 5, 2)
      d(ink, x + u, y - 77 - v, 1, 4)
    }
  },
}
/** Under the stage: plays whatever she has on tape while `plays` is on, for a full house of moths. */
export const orchestrion = (options) => ({ kind: cabinet, w: 80, h: 60, era: 'now', ...options })

// ---- the horse of stamps

const horse = {
  passing: true,
  layer: 0,
  reach: 8,
  start: (it) => (it.hit = -99),
  prompt: (it, w) => (w.hero.ground ? prompts.push : null),
  wants: () => null,
  use(it, w) {
    it.hit = w.time
    w.noise('creak', it.x, it.y)
    w.noise('hooves', it.x, it.y - 10)
    done(w, it)
    return 'operate'
  },
  paint(it, b, w) {
    const { d, ctx } = b
    const age = w.time - it.hit
    const a = w.reduced || age > 4 ? 0 : 0.16 * S(age * 6) * (1 - age / 4)
    ctx.save()
    ctx.translate(R(it.x), R(it.y))
    const lift = (u) => R(u * a)
    // A rocker is a line of short pieces, so that it stays whole pixels while it rocks.
    for (let u = -20; u < 21; u += 2) d(ink, u, -3 - R((u * u) / 110) + lift(u), 2, 3)
    for (const u of [-11, 9]) {
      d(ink, u - 1, -16 + lift(u), 5, 14)
      d(wood[2], u, -16 + lift(u), 3, 13)
    }
    d(ink, -15, -27 + lift(-8), 30, 12)
    d(wood[3], -14, -26 + lift(-8), 28, 10)
    d(wood[4], -14, -26 + lift(-8), 28)
    d(ink, 10, -42 + lift(14), 9, 17)
    d(wood[3], 11, -41 + lift(14), 7, 16)
    d(ink, 15, -41 + lift(16), 11, 8)
    d(wood[3], 16, -40 + lift(16), 9, 6)
    d(ink, 19, -39 + lift(16), 2, 2)
    for (let v = 0; v < 14; v += 3) d('#f4e3d2', 7, -41 + v + lift(12), 5, 2)
    for (let v = 0; v < 12; v += 3) d('#f4e3d2', -19 - (v >> 2), -26 + v + lift(-16), 5, 2)
    // The saddle: stamps from everywhere, edge to edge.
    const tones = ['#d9655a', '#4a9392', '#efa855', '#a285be', '#8d9fb0']
    d(ink, -8, -30 + lift(0), 16, 14)
    for (let n = 0; n < 9; n++) {
      const [u, v] = [-7 + (n % 3) * 5, -29 + Math.floor(n / 3) * 4]
      d(cream, u, v + lift(0), 4, 4)
      d(tones[(n * 2) % 5], u + 1, v + 1 + lift(0), 2, 2)
    }
    ctx.restore()
  },
}
/** A rocking horse with a saddle of stamps. */
export const stampHorse = (options) => ({ kind: horse, w: 40, h: 40, era: 'now', ...options })

/** Whatever came back from everywhere, in bundles up to the roof. */
export const returned = (b, w, h) => {
  const { d } = b
  for (let row = 0; row < 5; row++)
    for (let n = 0; n < 5 - (row >> 1); n++) {
      const [x, y] = [2 + n * 14 + (row % 2) * 5, h - 9 - row * 9]
      if (x + 13 > w) continue
      d(ink, x - 1, y - 1, 14, 10)
      d(['#f3e0bb', '#cfc5d2', '#e0bf90'][(n + row) % 3], x, y, 12, 8)
      for (let v = 2; v < 8; v += 2) d('#a9a0bd', x, y + v, 12)
      d('#b8645f', x + 5, y, 2, 8)
    }
}

// ---- the matchbox

const box = {
  layer: 1,
  reach: 10,
  start: (it) => (it.open = 0),
  prompt: (it, w) => (it.open || w.found.has('tape:errand') ? null : prompts.open),
  use(it, w) {
    it.open = 1
    w.keep(it)
    w.found.add('tape:errand')
    w.noise('slide', it.x, it.y)
    w.noise('cartridge', it.x, it.y - 6)
    w.puff({ x: it.x, y: it.y - 6, count: 8, vy: -26, gravity: 40, colors: ['#ffb0c4', cream] })
    return 'found'
  },
  paint(it, { d, disk }, w) {
    // Only while she has none, and afterwards the empty box.
    if (!w.kept(it) && w.found.has('tape:errand')) return
    const [x, y] = [R(it.x), R(it.y)]
    const out = w.kept(it) ? 6 : 0
    d(ink, x - 10 - out, y - 7, 20, 7)
    d('#cfa982', x - 9 - out, y - 6, 18, 5)
    d(ink, x - 9, y - 8, 20, 8)
    d('#d9655a', x - 8, y - 7, 18, 6)
    d('#efa855', x - 5, y - 6, 12, 4)
    disk('#6d3945', x + 1, y - 4, 1)
    d(iron[2], x - 8, y - 2, 18)
    if (!out) d(peach, x + 5, y - 9, 3)
  },
}
/** The spare of the postman's tape, in a matchbox where it is dry. */
export const matchbox = (options) => ({ kind: box, w: 20, h: 9, era: 'now', ...options })

// ---- the leaf under the bell jar

const leaf = {
  layer: 1,
  start(it, w) {
    it.taken = w.kept(it) ? -9 : null
  },
  touch(it, w) {
    if (it.taken !== null || !w.meets(it) || !w.hero.ground) return
    it.taken = w.time
    w.keep(it)
    w.noise('leaf', it.x, it.y - 6)
    w.event = 'found'
  },
  paint(it, b) {
    if (it.taken === null) dryLeaf(b, R(it.x), R(it.y) - 1)
  },
  near(it, b, w) {
    const age = w.time - (it.taken ?? -9)
    if (age < 1.4) dryLeaf(b, R(w.hero.x), R(w.hero.y) - 40 - R(Math.min(1, age * 4) * 6))
  },
}
function dryLeaf({ d }, x, y) {
  for (let v = 0; v < 9; v++) {
    const half = [1, 3, 4, 5, 5, 4, 3, 2, 1][v]
    d(ink, x - half - 1, y - 11 + v, 2 * half + 3)
    d(v % 3 ? '#c57351' : '#e0a052', x - half, y - 11 + v, 2 * half + 1)
  }
  d('#6d3945', x, y - 12, 1, 13)
}
/** One dry leaf, from the first tree of the road. `when` nothing lies over it any more. */
export const lastLeaf = (options) => ({ kind: leaf, w: 12, h: 13, era: 'now', ...options })

// ---- the shop is open

const lamps = {
  layer: -1,
  start: (it, w) => lamps.count(it, w),
  /** One more for every visit since the counter has its pane again. */
  count(it, w) {
    const { kept } = it.land
    const now = w.visits(it.land.id)
    if (!w.meets(it)) return void (it.n = 0)
    if (!kept.shop) kept.shop = Math.max(1, now)
    it.n = Math.min(it.places.length, now - kept.shop + 1)
  },
  step: (it, w) => lamps.count(it, w),
  paint(it, b, w, t) {
    const { d, disk, ctx } = b
    for (const [n, [u, v]] of it.places.slice(0, it.n).entries()) {
      const [x, y] = [R(it.x + u), R(it.y - v)]
      const [face, light] = [['#ffcc87', 0xffb070], ['#ff9a7a', 0xff9a7a], ['#8fe3d0', 0x8fe3d0], ['#c9a0ff', 0xc9a0ff]][n % 4] // prettier-ignore
      d(ink, x - 5, y - 3, 11, 3)
      disk(ink, x, y - 10, 7)
      disk(face, x, y - 10, 6)
      disk(cream, x, y - 9, 3)
      const flicker = w.reduced ? 1 : 0.92 + 0.08 * S(t * 3 + n * 2)
      emit(ctx, x, y - 10, 40, light, 0.6 * flicker)
    }
  },
}
/** Lamps that burn on the shelves, one more at every visit. `places` are `[x, up]` from here. */
export const moreLamps = (options) => ({
  kind: lamps,
  w: 100,
  h: 100,
  free: true,
  era: 'now',
  n: 0,
  ...options,
})
