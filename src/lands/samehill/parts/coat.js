import { still } from '../../kit/paint/decor.js'
import { entrust, holderOf, load } from '../../kit/parts/loads/load.js'
import { seat } from './bench-art.js'
import { at } from '../../kit/place.js'
import { getUp, sitOn } from './bench.js'
import { east, sight, west } from '../fold.js'

// The coat without colours, and the wide hat with it. Rolled up it is a bundle that fits through the crawl on
// her head. Laid over the bench in the last hill it is somebody's: hers.
const patience = 12
const R = Math.round
const [ink, dark, grey, pale, white] = ['#0b0c12', '#16171f', '#3c3f4c', '#8b8f9c', '#f4f6f4']
const thing = (land, name) => land.things.find((one) => one.name === name)

const hat = ({ d }, x, y) => {
  d(white, x - 8, y - 7, 16, 8)
  d(dark, x - 7, y - 6, 14, 6)
  d(white, x - 14, y, 28, 4)
  d(dark, x - 13, y + 1, 26, 2)
}

/** On its peg: long, empty, and shaped like somebody. */
const hanging = still(34, 56, (b, w, h) => {
  const x = w / 2
  for (let v = 0; v < 40; v++) {
    const half = R(5 + 4 * Math.min(1, v / 7) + 3 * (v / 40) ** 2)
    b.d(white, x - half - 1, 14 + v, 2 * half + 2, v > 38 ? 1 : 2)
    b.d(dark, x - half, 14 + v, 2 * half, 1)
  }
  for (let v = 0; v < 36; v++) if (v % 7 !== 6) b.d(ink, x, 18 + v, 1, 1)
  for (const [u, v, long] of [
    [-6, 30, 20],
    [4, 26, 24],
    [7, 36, 14],
  ])
    b.d(grey, x + u, v, 1, long)
  for (const u of [-3, 2]) for (const v of [24, 33]) b.d(white, x + u, v, 1, 1)
  // The sleeves have nobody in them.
  for (const s of [-1, 1]) {
    b.d(white, s < 0 ? x - 12 : x + 7, 20, 5, 22)
    b.d(dark, s < 0 ? x - 11 : x + 8, 20, 3, 21)
  }
  hat(b, x, 9)
})

/** Thrown over the back of the bench, one sleeve down to the seat, and the hat on the corner beside it. */
const laid = still(64, 50, (b, w, h) => {
  const x = w / 2 + 1
  const top = h - 28
  // It hangs in folds, and its hem as the folds do.
  const hem = (u) => 17 + R(1.6 * Math.sin(u * 0.9)) - (Math.abs(u) > 10 ? 2 : 0)
  const shoulder = (u) => Math.max(0, Math.abs(u) - 8)
  for (let u = -12; u <= 12; u++) b.d(white, x + u, top + shoulder(u) - 1, 1, hem(u) - shoulder(u) + 2)
  b.d(white, x - 13, top + 5, 1, 10)
  b.d(white, x + 13, top + 5, 1, 10)
  for (let u = -12; u <= 12; u++) b.d(dark, x + u, top + shoulder(u), 1, hem(u) - shoulder(u))
  // The collar, turned down over the rail.
  b.d(pale, x - 6, top + 2, 12, 1)
  b.d(ink, x - 5, top + 3, 10, 2)
  for (const [u, v, long] of [
    [-9, 7, 8],
    [-4, 8, 8],
    [1, 7, 9],
  ])
    b.d(grey, x + u, top + v, 1, long)
  // The empty sleeve, with its cuff on the seat.
  for (let v = 0; v < 17; v++) {
    const u = 5 + R(2 * Math.sin(v * 0.13))
    b.d(white, x + u, top + 5 + v, 6, 1)
    b.d(v > 14 ? pale : dark, x + u + 1, top + 5 + v, 4, 1)
  }
  hat(b, x + 21, top - 4)
})

const bundle = ({ d }, w, h) => {
  d(white, 1, 2, w - 2, h - 2)
  d(dark, 2, 3, w - 4, h - 4)
  d(white, 0, 4, 1, h - 6)
  d(white, w - 1, 4, 1, h - 6)
  d(grey, 4, 5, w - 9, 1)
  d(grey, 3, 7, w - 6, 1)
  d(pale, 6, 3, 2, h - 4)
  // The brim of the hat round all of it.
  d(white, 0, 0, w, 3)
  d(dark, 1, 1, w - 2, 1)
}

const peg = {
  id: 'peg',
  w: 10,
  h: 40,
  free: true,
  kind: {
    layer: -3,
    seat: (it) => [it.x, it.y],
    paint(it, b) {
      const [x, y] = [R(it.x), R(it.y) - 63]
      b.d(ink, x - 6, y - 2, 13, 5)
      b.d('#694459', x - 5, y - 1, 11, 3)
      b.d(ink, x - 1, y, 3, 6)
      b.d(pale, x, y, 1, 5)
    },
  },
}
/** The back of the bench, wherever the bench goes. */
const rail = {
  id: 'rail',
  x: 0,
  y: 0,
  kind: {
    always: true,
    seat({ land }) {
      const bench = thing(land, 'bench')
      return [bench.x, bench.y]
    },
  },
}

const on = (it) => holderOf(it)?.name
export const liesThere = (land) => on(thing(land, 'coat')) === 'rail'

const own = load({
  name: 'coat',
  w: 14,
  h: 10,
  weight: 0.4,
  paint: [bundle, () => {}],
  start: (it, w) => entrust(w, it, thing(it.land, 'peg')),
  step(it, w, dt) {
    it.pose = on(it) ? 1 : 0
    // Left behind outside the ring it is on its peg again before anybody misses it.
    const col = (it.x - it.land.left) / 16
    const outside = !on(it) && w.carried !== it && (col < west - 20 || col >= east + 20)
    it.unseen = outside && Math.abs(it.x - w.hero.x) > sight ? (it.unseen ?? 0) + dt : 0
    if (it.unseen > patience) entrust(w, it, thing(it.land, 'peg'))
  },
  live(it, b, w, t, x, y) {
    const place = on(it)
    if (place === 'peg') hanging(b.ctx, x, y - 9)
    if (place === 'rail' && !w.hero.wears) laid(b.ctx, x, y - 2)
  },
})

const kind = {
  ...own.kind,
  always: true,
  // Over the bench it is part of the bench, and E there sits down in it.
  prompt: (it, w) => (on(it) === 'rail' && w.hero.ride ? null : own.kind.prompt(it)),
  first: (it) => (on(it) === 'rail' ? -4 : 0),
  onBench(it, w, bench) {
    w.carried = null
    entrust(w, it, thing(it.land, 'rail') ?? bench)
    w.noise('cloth', bench.x, bench.y - 20)
    return 'operate'
  },
}

/** Whether somebody sits there in it, who could be anybody. */
export const worn = (land, w) => {
  const { hero } = w
  return hero.wears === 'coat' && hero.ride?.bench?.name === 'bench'
}

/**
 * She sits down in it. Left and Right only move her over, once; Up and a jump take it off again. `pours(w)` is
 * what E does meanwhile, `thirsty()` whether somebody waits for that.
 */
export function sitInIt(w, bench, { pours, thirsty }) {
  const h = w.hero
  sitOn(bench, w, h, { off: 0 })
  const { ride } = h
  h.wears = 'coat'
  h.dir = -1
  ride.prompt = () => (thirsty() ? 'Pour' : null)
  w.noise('cloth', bench.x, bench.y - 20)
  let free = false
  ride.step = (_, input, dt) => {
    h.x = R(bench.x + ride.off)
    h.y = bench.y - seat + 4
    h.vx = h.vy = 0
    h.lastFloor = h.y
    h.sit = (h.sit ?? 0) + dt
    h.dir = -1
    // The key she sat down with is still held for a moment.
    free ||= !input.left && !input.right && !input.up
    if (!free) return
    if (input.up || input.jump) return takeOff(w, bench, input)
    const way = input.right ? 1 : input.left ? -1 : 0
    if (way && !ride.moved) {
      ride.moved = true
      ride.off = way * 13
      w.call('creak', bench.x, bench.y - 10, bench, 200)
    }
    if (input.use) pours(w)
  }
}

export function takeOff(w, bench, input = {}) {
  const h = w.hero
  h.wears = null
  w.noise('cloth', bench.x, bench.y - 20)
  getUp(bench, h, input)
}

/** The peg, the coat on it, and the rail of the bench. */
export const coatAnd = [at(140, 27, peg), rail, at(140, 27, { ...own, kind, id: 'coat', free: true })]
