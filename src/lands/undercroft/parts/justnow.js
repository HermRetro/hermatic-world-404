import { cream, ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { holes } from './world16.js'
import { prompts } from '../../words.js'
import { brass, wood } from '../furniture/piece.js'

// What gives away that somebody is always just out of the door: the kitchen of Number 9, the plates of the long
// table, and what comes through the holes of the case when it is quiet.

const R = Math.round
const S = Math.sin

// ---- the kitchen

const rocks = 9
const laid = {
  cup({ d }, x, y, stirs) {
    d(ink, x - 5, y - 8, 11, 8)
    d('#a9626a', x - 4, y - 7, 9, 6)
    d('#c98a5b', x - 3, y - 7, 7, 2)
    d(ink, x + 6, y - 6, 2, 4)
    // The spoon still goes round.
    d(brass[4], x + R(2 * S(stirs * 4)), y - 14, 1, 7)
  },
  lace({ d }, x, y) {
    for (let u = -7; u < 7; u++) d('#b8645f', x + u, y - 2 - R(1.4 * S(u * 0.9)), 1, 1)
    d(brass[3], x + 7, y - 2, 2, 1)
  },
  page({ d }, x, y) {
    // Face down.
    d(ink, x - 7, y - 3, 14, 3)
    d(cream, x - 6, y - 3, 12, 2)
    d('#cfc5d2', x - 6, y - 2, 12)
    d(cream, x + 4, y - 5, 3, 2)
  },
}
const order = Object.keys(laid)
const sounds = { cup: 'spoon', lace: 'cloth', page: 'paper' }

const kitchen = {
  passing: true,
  layer: -1,
  reach: 4,
  first: () => -4,
  start(it) {
    it.at = -99
    it.stirred = -99
  },
  prompt: (it, w) => (w.hero.ground ? prompts.look : null),
  wants: () => null,
  use(it, w) {
    it.stirred = w.time
    w.noise(sounds[kitchen.what(it, w)], it.x, it.y - 20)
    return 'operate'
  },
  what: (it, w) => order[w.visits(it.land.id) % order.length],
  step(it, w) {
    const h = w.hero
    const inside = Math.abs(h.x - it.x) < 90 && h.y <= it.y + 4 && h.y > it.y - 80
    if (inside && !it.inside) {
      it.at = w.time
      w.noise('creak', it.x + 16, it.y)
    }
    it.inside = inside
  },
  paint(it, b, w) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 15, y - 20, 24, 4)
    d(wood[3], x - 14, y - 19, 22, 2)
    for (const u of [-13, 4]) d(ink, x + u, y - 16, 3, 16)
    const stirs = w.reduced || w.time - Math.max(it.stirred, it.at) > 6 ? 0.4 : w.time
    laid[kitchen.what(it, w)](b, x - 3, y - 20, stirs)
    // The chair: whoever sat in it got up a moment ago.
    const age = w.time - it.at
    const a = w.reduced || age > rocks ? 0 : 2.4 * S(age * 5) * (1 - age / rocks)
    const lean = R(a)
    for (let u = -7; u < 8; u += 2) d(ink, x + 21 + u, y - 2 - R((u * u) / 26 + (u * a) / 9), 2, 2)
    line(ink, x + 16, y - 4, x + 15 + lean, y - 13, 2)
    line(ink, x + 26, y - 4, x + 26 + lean, y - 27, 2)
    d(ink, x + 14 + lean, y - 14, 14, 3)
    d('#8a4a5b', x + 15 + lean, y - 14, 11, 2)
    for (const v of [25, 20]) d(wood[2], x + 23 + lean, y - v, 4, 2)
  },
}
/** A small table with whatever was put down a moment ago, another thing at each visit, and a chair that still rocks. */
export const justNow = (options) => ({ kind: kitchen, w: 30, h: 22, era: 'now', ...options })

// ---- the plates

const plates = {
  start: (it) => (it.last = it.lands = 0),
  step(it, w) {
    const h = w.hero
    const on = h.ground && !h.old && Math.abs(h.y - it.y) < 3 && Math.abs(h.x - it.x) < it.w / 2
    // They do not mind being walked past, but they mention it.
    if (on && (!it.on || Math.abs(h.x - it.last) > 34)) {
      it.last = h.x
      w.noise('porcelain', h.x, h.y, { volume: it.on ? 0.25 : 0.55, pitch: 0.9 + 0.2 * S(h.x) })
    }
    it.on = on
  },
}
/** A board with plates on it that she can walk on. */
export const rattles = (options) => ({ kind: plates, h: 4, free: true, era: 'now', ...options })

// ---- the holes

const quiet = 3
const each = 1.1
// Nothing but the first sound of each land.
const voices = {
  samehill: 'handbell',
  thumbnail: 'snap',
  overflow: 'water',
  burrows: 'drip',
  marsh: 'frog',
  canopy: 'leaf',
  underside: 'bubble',
  waterworks: 'valve-creak',
  road: 'rustle',
  blank: 'hush',
  seam: 'glass-note',
  undercroft: 'knock',
  clockwork: 'tick',
  harbour: 'behind:gull',
  mines: 'clank',
  edge: 'wind',
  deadair: 'static',
  still: 'wings',
  unfinished: 'wood',
  sleeper: 'whistle',
}
const all = holes.flatMap((line, r) => line.map((land, c) => ({ land, u: (2 * c - 3) * 16, up: (10 - 2 * r) * 16 + 12 }))) // prettier-ignore
const speaking = all.filter(({ land }) => voices[land])
const breath = {
  layer: 1,
  start: (it) => (it.sat = it.heard = 0),
  step(it, w, dt) {
    const h = w.hero
    const sits = h.sit > 0.6 && Math.abs(h.x - it.x) < it.w / 2 && Math.abs(h.y - it.y) < 12
    if (!sits) return void (it.sat = it.heard = 0)
    it.sat += dt
    const n = Math.floor((it.sat - quiet) / each)
    if (n < it.heard || n >= speaking.length) return
    it.heard = n + 1
    const { land, u, up } = speaking[n]
    w.noise(voices[land], it.x + u, it.y - up, { volume: 0.3 })
  },
  paint(it, { ctx }) {
    if (!it.heard) return
    const { u, up } = speaking[it.heard - 1]
    const k = Math.sin(Math.min(1, (it.sat - quiet) / each - it.heard + 1) * Math.PI)
    if (k > 0) emit(ctx, it.x + u, it.y - up, 24, 0xffcc87, 0.8 * k)
  },
}
/** Whoever sits before the case hears what is at the other end of its holes, one after the other, very softly. */
export const breathing = (options) => ({
  kind: breath,
  w: 130,
  h: 10,
  free: true,
  era: 'now',
  ...options,
})
