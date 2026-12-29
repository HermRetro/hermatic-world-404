import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'
import { brass } from '../pieces/metal.js'
import { named } from './house.js'

// Single socks on a line, one pair in a frame, and beside it a frame for a second pair with one sock in it. The other
// comes down with the laundry. A mangle has been waiting for this with a tune.
const R = Math.round
const tones = ['#c57351', '#cfeadb', '#8b5a7d', '#5fb7a2', '#e8c59a', '#a45658', '#6f8894']

function sock({ d }, x, y, tone, dir = 1, stripes = null) {
  d(ink, x - 3, y, 7, 11)
  d(ink, x - 3 - (dir < 0 ? 3 : 0), y + 7, 10, 5)
  d(tone, x - 2, y, 5, 10)
  d(tone, x - 2 - (dir < 0 ? 3 : 0), y + 8, 8, 3)
  d('#fff3bb', x - 2, y, 5, 1)
  if (stripes) for (const v of [3, 6]) d(stripes, x - 2, y + v, 5, 1)
}
const striped = (b, x, y, dir) => sock(b, x, y, '#c4545c', dir, '#fff3bb')

const washing = {
  touchedBy:{bobbin:true},
  layer: -2,
  reach: 20,
  start(it) {
    it.at = -99
    it.from = 0
  },
  prompt: (it,w) => w.hero.x<it.x-30 ? null : 'Tug',
  first: () => -8,
  use(it, w, h) {
    it.at = w.time
    it.from = h.x
    w.noise('cloth', h.x, it.y - 60)
    return 'operate'
  },
  paint(it, b, w, t) {
    const [left, right, y] = [R(it.x - it.w / 2), R(it.x + it.w / 2), R(it.y)]
    const { d } = b
    // A post at the right end; the left end is nailed to the wardrobe.
    d(ink, right - 3, y - it.h, 6, it.h)
    d('#9f514b', right - 2, y - it.h + 1, 4, it.h - 1)
    d('#ed965b', right - 2, y - it.h + 1, 1, it.h - 1)
    d(ink, right - 5, y - 3, 10, 3)
    const n = 11
    for (let i = 0; i < it.w; i += 2) {
      const u = i / it.w
      d('#c5b6b1', left + i, R(y - it.h + 4 + 26 * u * (1 - u)), 2, 1)
    }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.6) / n
      const x = left + u * it.w
      const age = w.time - it.at - Math.abs(x - it.from) / 260
      const swing = w.reduced ? 0 : age > 0 && age < 2 ? Math.sin(age * 12) * 3 * (1 - age / 2) : 0
      const v = R(y - it.h + 4 + 26 * u * (1 - u))
      const lean = R(swing + (w.reduced ? 0 : Math.sin(t * 0.9 + i) * 0.7))
      d('#ed965b', R(x) - 1, v - 2, 2, 4)
      sock(b, R(x) + lean, v + 1, tones[(i * 3) % 7], i % 3 ? 1 : -1, i % 4 === 1 ? '#fff3bb' : null)
    }
  },
}
/** From the wardrobe to a post of its own; its square is on the floor under its middle. */
export const sockLine = (more = {}) => ({ kind: washing, w: 128, h: 72, id: 'sock-line', ...more })

const frame = still(40, 34, ({ d }, w, h) => {
  d(ink, 0, 0, w, h)
  d('#ed965b', 1, 1, w - 2, h - 2)
  d('#a85c50', 2, 2, w - 4, h - 4)
  d(ink, 4, 4, w - 8, h - 8)
  d('#fff3bb', 5, 5, w - 10, h - 10)
  d('#e8c59a', 5, h - 8, w - 10, 3)
  d('#c5b6b1', w / 2, -4, 1, 4)
})
const pairs = {
  layer: -3,
  reach: 16,
  start: (it) => (it.at = -99),
  prompt: (it, w) => (w.kept(it) ? 'Look' : null),
  wants: (it, w, one) => (one.name === 'striped-sock' && !w.kept(it) ? 'Hang' : null),
  use(it, w) {
    if (w.kept(it)) {
      it.at = w.time
      return 'operate'
    }
    const one = w.carried
    w.carried = null
    w.remove(one)
    w.keep(it)
    w.set(it.land, 'socks', true, true)
    w.noise('cloth', it.x, it.y - 30)
    return 'operate'
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const side of [-1, 1]) {
      const u = x + side * 24
      frame(b.ctx, u, y - 18)
      const lean = side > 0 && w.time - it.at < 1 && !w.reduced ? R(Math.sin(t * 14)) : 0
      if (side < 0) for (const v of [-7, 7]) sock(b, u + v, y - 44, '#5fb7a2', 1, '#2f7f7a')
      else {
        striped(b, u - 7 + lean, y - 44, 1)
        if (w.kept(it)) striped(b, u + 7 + lean, y - 44, 1)
        else for (const v of [0, 3, 6, 9]) b.d('#c5a98a', u + 5, y - 44 + v, 1, 2)
      }
    }
  },
}
/** One pair, and room for a second. */
export const framedPairs = (more = {}) => ({ kind: pairs, id: 'framed-pairs', w: 90, h: 56, ...more })

const loose = (x, y) =>
  load({ id: 'striped-sock', name: 'striped-sock', x, y, w: 12, h: 12, weight: 0.1, paint: (b) => striped(b, 5, 0, 1) }) // prettier-ignore

// Eight bars: a waltz for wet things, as steps of the scale.
const tune = [0, 4, 4, 2, 5, 5, 1, 4, 4, 0, 2, 2, 0, 4, 4, 5, 7, 7, 4, 1, 2, 0]
const beat = 0.34
const body = still(56, 62, ({ d, disk }, w, h) => {
  for (const x of [4, w - 11]) {
    d(ink, x, 10, 8, h - 10)
    d(brass.body, x + 1, 11, 6, h - 11)
    d(brass.rim, x + 1, 11, 1, h - 11)
    d(ink, x - 3, h - 4, 14, 4)
  }
  d(ink, 6, 6, w - 12, 6)
  d(brass.light, 7, 7, w - 14, 4)
  disk(ink, w / 2, 5, 6)
  disk('#c4545c', w / 2, 5, 5)
  // Two rollers of wood, and a tray under them.
  for (const y of [17, 29]) {
    d(ink, 10, y, w - 20, 11)
    d('#e8c59a', 11, y + 1, w - 22, 9)
    d('#fff3bb', 11, y + 1, w - 22, 2)
    d('#a8703f', 11, y + 8, w - 22, 2)
  }
  d(ink, 1, 43, w - 2, 6)
  d('#2f6f70', 2, 44, w - 4, 4)
  d('#5fb7a2', 2, 44, w - 4, 1)
})
const roller = {
  touchedBy:{key:true,bobbin:true},
  layer: -1,
  always: true,
  start(it) {
    it.at = -99
    it.sings = null
    it.played = 0
  },
  prompt: (it, w) => (it.sings === null && w.time - it.at > 1.2 ? 'Crank' : null),
  use(it, w) {
    it.at = w.time
    w.noise('creak', it.x, it.y - 40)
    return 'operate'
  },
  step(it, w) {
    const { land } = it
    // What was stuck in the chute has come down on the towels, a single sock among it.
    if (w.on(land, 'chute') && !w.on(land, 'socks') && !named(land, 'striped-sock'))
      w.add(land, loose(it.x + it.heap, it.y - 16 * 3))
    if (!w.on(land, 'socks') || w.kept(it)) return
    if (it.sings === null) {
      it.sings = w.time + 0.8
      it.played = 0
    }
    const n = Math.floor((w.time - it.sings) / beat)
    if (n < it.played) return
    if (it.played < tune.length)
      w.noise('music-box', it.x, it.y - 40, { note: tune[it.played++], range: 700 })
    else if (n > tune.length + 1) {
      it.sings = null
      w.keep(it)
      w.noise('stamp', it.x, it.y - 20)
      w.puff({ x: it.x, y: it.y - 18, count: 9, spread: 40, vy: -50, life: 0.8, colors: ['#fff3bb', '#ffb0a0'] }) // prettier-ignore
    }
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    body(b.ctx, x, y)
    const busy = it.sings !== null && w.time > it.sings
    const age = w.time - it.at
    const turn = w.reduced ? 0.4 : busy ? w.time * 5 : age < 1.2 ? age * 7 : 0
    for (const v of [39, 27]) b.d('#a8703f', x - 16 + R(((turn * 5 + v) % 30) + 0), y - v, 2, 7)
    const [u, v] = [Math.cos(turn) * 10, Math.sin(turn) * 10]
    b.line(ink, x + 24, y - 40, x + 24 + u, y - 40 + v, 4)
    b.line('#ed965b', x + 24, y - 40, x + 24 + u, y - 40 + v, 2)
    b.disk('#c4545c', x + 24 + u, y - 40 + v, 2)
    if (!w.kept(it)) return
    // A flower, quite flat.
    const { d } = b
    d('#5fb7a2', x - 4, y - 17, 14, 1)
    d('#5fb7a2', x + 1, y - 19, 4, 1)
    for (const [i, j] of [[-10, -18], [-6, -18], [-8, -20], [-8, -16]]) d('#ffb0a0', x + i, y + j, 3, 2) // prettier-ignore
    d('#ffcc87', x - 8, y - 18, 2, 2)
  },
}
/** The mangle. `heap` is how many pixels beside it the towels have their top. */
export const mangle = (more = {}) => ({ kind: roller, id: 'mangle', w: 56, h: 62, ...more })
