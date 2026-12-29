import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { ring } from '../../kit/ring.js'
import { done } from '../../kit/parts/finds/done.js'
import { snail, wood } from '../look/colours.js'
import { seat, sitsOn } from './sit.js'
import { touchable, fresh } from './touchable.js'

// Inside the hill. What one walks through down there is warm and gives way a little, a slow wave goes along its
// roof, and somebody notices who is in it.
const size = 16
const ink = '#0e1226'
const R = Math.round
const S = Math.sin

/** How deep the roof hangs at a place, in the world. */
export function roofAt(land, x) {
  const { cols, bits } = land.pages.get('now')
  const col = Math.floor((x - land.left) / size)
  let row = 34
  while (row > 28 && !(bits[row * cols + col] & 1)) row--
  return land.top + (row + 1) * size
}
const [from, to] = [46, 126]
const inside = (land, h) => {
  const col = (h.x - land.left) / size
  return h.y > land.top + 31 * size && col > 45 && col < 140
}

// ---- knocking

// So far apart three knocks may be, and so slowly somebody knocks back.
const [soon, late] = [0.35, 2.1]
const slowly = 1.15
const every = 20
/** The wave in the roof stops for a breath now and then, and a ring goes out from there: it listens. */
const knocking = {
  always: true,
  // The same interval as touching the roof with her head. A ringing
  // tine can take the place of any one of the three knocks.
  touchedBy: {
    fork(it, w, h) {
      knock(it, w, h)
    },
  },
  toolPoint(it, w) {
    const h = w.hero
    if (
      !inside(it.land, h) ||
      h.old ||
      h.x < it.land.left + from * size ||
      h.x > it.land.left + to * size
    )
      return
    const y = roofAt(it.land, h.x)
    if (h.y < y + 30) return
    return { x: h.x, y: y + 2 }
  },
  layer: 1,
  start: (it) => Object.assign(it, { knocks: [], owed: [], vy: 0, dents: [], listens: 0, at: 0 }),
  step(it, w) {
    const { land } = it
    const h = w.hero
    if (it.owed.length && w.time >= it.owed[0]) {
      it.owed.shift()
      w.call('thud-above', it.at, roofAt(land, it.at), it, 320)
      ring(w, land, it.at, roofAt(land, it.at) - 4, { from: 6, to: 60, lasts: 1.5 })
      it.dents.push({ x: it.at, since: w.time, back: true })
      if (!it.owed.length) {
        land.state.nod = w.time
        done(w, it, { x: it.at, y: roofAt(land, it.at) })
      }
    }
    it.dents = it.dents.filter((one) => w.time - one.since < 3)
    if (!inside(land, h) || h.old) return void (it.knocks.length = 0)
    const u = w.time % every
    if (u < it.listens) {
      const x = h.x + (Math.floor(w.time / every) % 2 ? 90 : -90)
      ring(w, land, x, roofAt(land, x) + 2, { from: 4, to: 30, lasts: 1.2 })
      w.noise('muffled', x, roofAt(land, x), { volume: 0.7 })
    }
    it.listens = u
    // Her head has met the roof: what went up stands still at once.
    const hit = it.vy < -45 && h.vy > -12 && !h.ride && !h.climbing
    it.vy = h.ground ? 0 : h.vy
    if (hit) knock(it, w, h)
  },
  paint(it, b, w) {
    for (const { x, since, back } of it.dents) {
      const u = (w.time - since) / 3
      const deep = R((back ? 5 : 3) * (1 - u) * (w.reduced ? 0.6 : 1))
      if (deep < 1) continue
      const y = roofAt(it.land, x)
      // It gives way upwards, or comes down to her.
      for (let v = 0; v < 13; v++) {
        const down = R(deep * Math.cos(((v - 6) / 13) * Math.PI))
        b.d(back ? snail[3] : ink, R(x) - 13 + v * 2, back ? y : y - down, 2, down + 1)
        if (back) b.d(snail[4], R(x) - 13 + v * 2, y + down, 2, 1)
      }
    }
  },
}
function knock(it, w, h) {
  const { land } = it
  const x = R(h.x)
  w.call('muffled', x, roofAt(land, x), it, 160)
  it.dents.push({ x, since: w.time, back: false })
  const gap = w.time - (it.knocks.at(-1) ?? -9)
  if (gap < soon || it.owed.length) return
  if (gap > late) it.knocks.length = 0
  it.knocks.push(w.time)
  if (it.knocks.length < 3) return
  it.knocks.length = 0
  it.at = x + h.dir * 26
  it.owed = [1.4, 1.4 + slowly, 1.4 + 2 * slowly].map((u) => w.time + u)
}

// ---- small lights in the roof

const many = 34
/** They sit in the folds of the roof and shine a little, and go in when somebody is quick. */
const lights = {
  layer: 1,
  start: (it) => Object.assign(it, { shy: 0 }),
  hear: (it, w, { name }) => void (/thud|crack|muffled/.test(name) && (it.shy = 1)),
  step(it, w, dt) {
    const h = w.hero
    const wild = Math.abs(h.vx) > 80 && inside(it.land, h)
    it.shy += ((wild ? 1 : 0) - it.shy) * Math.min(1, dt * (wild ? 5 : 0.5))
  },
  paint(it, b, w, t) {
    const { land } = it
    for (let n = 0; n < many; n++) {
      const x = land.left + (from + (to - from) * ((n + speck(n, 5) * 0.8) / many)) * size
      if (Math.abs(x - w.hero.x) > 420) continue
      const near = Math.abs(x - w.hero.x) < 130 ? it.shy : it.shy * 0.3
      const own = speck(n, 2)
      const breath = w.reduced ? 0.7 : 0.55 + 0.45 * S(t * (0.6 + own) + n * 2)
      const strong = breath * (1 - near)
      if (strong < 0.2) continue
      const walk = w.reduced ? 0 : R(S(t * 0.21 + n) * 5)
      const [u, y] = [R(x) + walk, roofAt(land, x + walk) + (n % 3) * 2 + 1]
      b.d(strong > 0.5 ? snail[5] : '#6faeb0', u, y, 2, 1)
      if (strong > 0.6) emit(b.ctx, u + 1, y, 12, undefined, 0.3 * strong)
    }
  },
}

// ---- the hearts, which can be felt with a hand

/** At these two places the wall is thin. A hand on it is answered from within, a little slower than one's own. */
const beat = 1.15
const flank = {
  w: 26,
  h: 34,
  kind: touchable({
    rest: 2.4,
    reach: 4,
    layer: -2,
    answer: () => {},
    step(it, w, dt) {
      const age = w.time - it.since
      if (age > 4 * beat) return
      const now = Math.floor(age / beat)
      if (Math.floor((age - dt) / beat) === now) return
      w.noise('muffled', it.x, it.y - 24, { volume: 0.9 })
      ring(w, it.land, it.x, it.y - 24, { from: 5, to: 24 + 8 * now, lasts: 1, color: snail[3] })
    },
    paint(it, b, w) {
      const u = fresh(it, w, 1.4)
      if (!u) return
      // Four fingers and a thumb, for as long as the wall remembers.
      const [x, y] = [R(it.x), R(it.y) - 24]
      b.ctx.globalAlpha = 0.6 * u
      for (const [i, tall] of [3, 5, 5, 4].entries()) b.d(snail[4], x - 4 + i * 2, y - tall, 1, tall)
      b.d(snail[4], x - 4, y, 7, 4)
      b.d(snail[4], x + 4, y - 1, 2, 2)
      b.ctx.globalAlpha = 1
    },
  }),
}

// ---- the chair in the dry niche

const chairArt = still(30, 46, ({ d }, w, h) => {
  const x = 6
  d(ink, x + 13, h - 40, 5, 40)
  d(wood[3], x + 14, h - 39, 3, 39)
  for (const v of [38, 32]) {
    d(ink, x + 9, h - v - 1, 8, 4)
    d(wood[4], x + 10, h - v, 6, 2)
  }
  d(ink, x - 1, h - 18, 18, 5)
  d(wood[4], x, h - 17, 16, 3)
  d(ink, x, h - 14, 4, 14)
  d(wood[3], x + 1, h - 14, 2, 14)
})
/** It stands with its face to the wall. Whoever sits down in it hears why. */
const chair = {
  id: 'niche-chair',
  w: 20,
  h: 22,
  kind: seat({
    layer: -1,
    face: -1,
    at: (it) => [it.x - 2, it.y - 13],
    during(it, w) {
      const u = w.time % 1.6
      const n = u < 0.42 ? 0 : 1
      if (it.beat === n) return
      it.beat = n
      if (!sitsOn(it, w)) return
      w.noise('muffled', it.x - 30, it.y - 30, { volume: n ? 0.6 : 0.9 })
      ring(w, it.land, it.x - 40, it.y - 28, { from: 4, to: n ? 20 : 34, lasts: 0.8, color: snail[3] })
    },
    paint: (it, b) => chairArt(b.ctx, R(it.x), R(it.y) + 1),
  }),
}

export const softLife = [
  at(88, 32, { kind: knocking, id: 'hello', free: true, w: 1300, h: 60, sets: 'hello' }),
  at(86, 33, { kind: lights, id: 'roof-lights', free: true, w: 1400, h: 60 }),
  at(74, 34, { ...flank, id: 'flank-74' }),
  at(109, 37, { ...flank, id: 'flank-109' }),
  at(89, 35, chair),
]
