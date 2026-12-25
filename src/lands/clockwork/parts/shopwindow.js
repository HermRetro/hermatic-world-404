import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { behind } from '../look/soldiers.js'
import { prints } from '../texts.js'

// The window of the shop. Behind its blind there is a town in the snow, as large as a table, with its lamps lit and
// a train that goes round, and on a bench sits somebody of tin who looks up. Its sill is a shelf like any other.
const R = Math.round
const ink = '#17101c'
const [dark, face, light, rim] = ['#5c344a', '#a8624a', '#d98a52', '#ffe3a0']
const [wide, tall] = [84, 76]

const town = still(wide, tall, ({ d, disk }) => {
  const sky = ['#1f2a4a', '#2a3860', '#3d4c78', '#57638c']
  for (let v = 0; v < tall; v++) d(sky[Math.min(3, Math.floor(v / 13))], 0, v, wide, 1)
  for (let n = 0; n < 16; n++) d('#cfd6e0', speck(n, 1, 8) * wide, speck(n, 2, 8) * 30, 1, 1)
  // Two hills, a row of houses, and before them the street.
  disk('#6f86a8', 16, 62, 26, 18)
  disk('#8fa5c0', 66, 62, 30, 22)
  for (let n = 0; n < 9; n++) {
    const [x, h] = [2 + n * 9, 11 + Math.floor(speck(n, 5, 8) * 9)]
    const y = 52
    d(ink, x - 1, y - h - 1, 9, h + 2)
    d(['#7c443f', '#3c5072', '#8a4a43', '#5d4336'][n % 4], x, y - h, 7, h)
    for (let v = 0; v < 4; v++) d('#e4f1ea', x + 3 - v, y - h - 4 + v, 1 + 2 * v, 1)
    d('#ffcc87', x + 1, y - h + 3, 2, 3)
    if (n % 3) d('#ffcc87', x + 4, y - h + 6, 2, 3)
  }
  d('#dfeaf0', 0, 52, wide, 24)
  d('#a9bdd0', 0, 52, wide, 1)
  d('#a9bdd0', 0, 66, wide, 1)
  // The rails run along the front.
  d('#605878', 0, 63, wide, 1)
  for (let u = 1; u < wide; u += 4) d('#7c443f', u, 64, 2, 1)
  for (const u of [12, 60]) {
    d(ink, u, 42, 1, 14)
    d('#fff3bb', u - 1, 40, 3, 3)
  }
  // A bench.
  d(ink, 34, 70, 15, 1)
  d('#a8624a', 34, 69, 15, 1)
  d(ink, 35, 71, 1, 3)
  d(ink, 47, 71, 1, 3)
})
const frame = still(wide + 16, tall + 14, ({ d }, w, h) => {
  d(ink, 0, 0, w, 9)
  d(ink, 0, 0, 9, h)
  d(ink, w - 9, 0, 9, h)
  d(face, 1, 1, w - 2, 6)
  d(rim, 1, 1, w - 2, 1)
  d(dark, 1, 5, w - 2, 2)
  for (const u of [1, w - 7]) {
    d(face, u, 1, 6, h - 1)
    d(light, u, 1, 2, h - 1)
  }
})
const sill = still(wide + 20, 8, ({ d }, w) => {
  d(ink, 0, 0, w, 8)
  d(light, 1, 0, w - 2, 4)
  d(rim, 1, 0, w - 2, 1)
  d(dark, 1, 4, w - 2, 2)
  for (const u of [10, w - 16]) d(ink, u, 5, 6, 3)
})
const cloth = ['#2f5049', '#2f6d63', '#3b8274']

const backs = prints.soldierNumbers.map((one, n, all) => behind(one, n === all.length - 1))

const kind = {
  layer: -2,
  start(it, w) {
    it.open = w.on(it.land, 'blind') ? 1 : 0
    it.looks = 0
  },
  step(it, w, dt) {
    if (!w.on(it.land, 'blind')) return
    if (it.open < 1) {
      const last = Math.floor(it.open * 6)
      it.open = Math.min(1, it.open + dt / 2.4)
      if (Math.floor(it.open * 6) !== last) w.noise('ratchet', it.x, it.y - 60, { volume: 0.6 })
    }
    const near = Math.abs(w.hero.x - it.x) < 90 && Math.abs(w.hero.y - it.y) < 90
    it.looks = near ? it.looks + dt : 0
  },
  light: (it) => (it.open > 0.3 ? { x: it.x, y: it.y - 40, radius: 90 } : null),
  // Its sill carries whoever comes from above.
  ledge: true,
  box: (it) => ({ left: it.x - wide / 2 - 8, right: it.x + wide / 2 + 8, top: it.y, bottom: it.y + 6 }),
  paint(it, b, w, t) {
    const { ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    const [left, top] = [x - wide / 2, y - tall]
    if (it.open) {
      town(ctx, x, y)
      train(b, left, y, w, t)
      girl(b, left + 41, y - 7, it.looks > 0.6)
      emit(ctx, x, y - 30, 100, 0xbfd0ff, 0.7)
      for (const u of [12, 60]) emit(ctx, left + u, top + 41, 26, 0xffcc87, 0.9)
    }
    // The blind: cloth on a roll, with a bar and a tassel. What shines through its edge is not from here.
    const down = R(tall * (1 - it.open))
    if (down > 0) {
      for (let v = 0; v < down; v += 1)
        b.d(cloth[(v + tall - down) % 12 < 2 ? 0 : 1], left, top + v, wide, 1)
      for (let u = 6; u < wide; u += 14) b.d(cloth[2], left + u, top, 1, down)
      b.d(ink, left, top + down - 3, wide, 4)
      b.d(light, left, top + down - 2, wide, 2)
      b.d('#9f514b', x - 1, top + down + 1, 3, 5)
      if (it.open === 0) b.d('#8fa5c0', left, y - 1, wide, 1)
    }
    frame(ctx, x, y + 6)
    sill(ctx, x, y + 8)
    const men = it.land.things.find((one) => one.name === it.of)
    if (men?.stands) backs.forEach((one, n) => one(ctx, left + 7 + n * 10, y))
  },
}

// Three carriages and an engine, out of one side and in at the other, half a minute round.
function train(b, left, y, w, t) {
  const u = R((w.reduced ? 14 : t % 24) * 7) - 40
  for (let n = 0; n < 4; n++) {
    const x = u + n * 11
    const [from, to] = [Math.max(0, x), Math.min(wide, x + 9)]
    if (to <= from) continue
    b.d(ink, left + from, y - 21, to - from, 8)
    b.d(n === 3 ? '#9f514b' : '#2f6d63', left + from, y - 20, to - from, 5)
    if (n < 3 && x + 5 < to && x > 0) b.d('#ffcc87', left + x + 2, y - 19, 4, 2)
    if (n === 3 && x + 7 < to && x > 0) b.d(ink, left + x + 5, y - 24, 3, 4)
  }
}

// As small as a thumb. She has a lamp, and headphones.
function girl(b, x, y, looks) {
  b.d('#17171c', x - 2, y - 6, 5, 6)
  b.d('#ffffff', x - 1, y - 4, 3, 1)
  b.disk('#17171c', x, y - 9, 4)
  const v = y - 10 + (looks ? -1 : 1)
  b.d('#ffffff', x - 2, v, 5, 3)
  b.d('#17171c', x - 1, v + 1, 1, 1)
  b.d('#17171c', x + 1, v + 1, 1, 1)
  b.d('#ffffff', x - 4, y - 11, 1, 4)
  b.d('#ffffff', x + 4, y - 11, 1, 4)
  b.d('#ffcc87', x + 6, y - 2, 2, 2)
  emit(b.ctx, x + 7, y - 2, 14, 0xffb35c, 1)
}

/** Its foot is the top of its sill. `of` is the name of the box whose men sleep here afterwards. */
export const shopWindow = (options) => ({ kind, w: wide + 16, h: tall, free: true, ...options })

// The cord by which the train at the floor pulls the blind: up, along and to its roll.
const cordKind = {
  layer: -3,
  start(it) {
    it.gone = 0
  },
  step(it, w, dt) {
    const pane = it.land.things.find((one) => one.name === it.to)
    if (pane && pane.open > 0 && pane.open < 1) it.gone += dt * 30
  },
  paint(it, b) {
    const [x, y0, y1, x1] = [R(it.x), R(it.y), R(it.y - it.up), R(it.x - it.over)]
    b.d(ink, x - 1, y1, 3, y0 - y1)
    b.d(ink, x1, y1 - 1, x - x1, 3)
    b.d('#a45658', x, y1, 1, y0 - y1)
    b.d('#a45658', x1, y1, x - x1, 1)
    // Beads run on it, so that one sees it go.
    const off = R(it.gone) % 16
    for (let v = y0 - off; v > y1; v -= 16) b.d('#ffcc87', x - 1, v, 3, 2)
    for (let u = x - off; u > x1; u -= 16) b.d('#ffcc87', u, y1 - 1, 2, 3)
    for (const [u, v] of [
      [x, y1],
      [x1, y1],
    ]) {
      // prettier-ignore
      b.disk(ink, u, v, 5)
      b.disk('#a8624a', u, v, 4)
      b.disk('#ffcc87', u - 1, v - 1, 1)
    }
  },
}
/** `up` and `over` in pixels, `to` the name of the window. */
export const blindCord = (options) => ({ kind: cordKind, w: 8, h: 40, free: true, ...options })
