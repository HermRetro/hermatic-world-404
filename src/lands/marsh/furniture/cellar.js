import { ink } from '../../../art/brush.js'
import { decor, still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { write } from '../../kit/text/write.js'
import { prompts } from '../../words.js'
import { at } from '../../kit/place.js'
import { edgeOf } from '../parts/spot.js'
import { leftOf } from '../../kit/tiles.js'
import { prints } from '../texts.js'
import { boards, faded, iron, lying, standing } from './wood.js'

// Where the rain is kept. Every drip from the vault has a vessel of its own under it, nineteen in all, and every
// vessel a note. A gutter hangs over them on two chains: whoever tips it sends the water along the whole row.
const R = Math.round
const S = Math.sin
const water = ['#1d3d4a', '#3a6a70', '#a9cfc4']
const glass = ['#4b6f7a', '#8fc7b4', '#dff2d2']

// What stands there: how wide, how high, its outline from the top down, and what it is made of.
const looks = {
  tumbler: { rows: [4, 4, 4, 4, 4, 4, 3, 3, 3], tones: glass, clear: true },
  jar: { rows: [4, 3, 5, 6, 6, 6, 6, 6, 6, 6, 6, 5], tones: glass, clear: true },
  goblet: { rows: [5, 5, 5, 5, 4, 3, 1, 1, 1, 1, 2, 4], tones: glass, clear: true },
  bowl: { rows: [9, 9, 9, 8, 7, 5, 4], tones: [faded[1], faded[2], faded[4]] },
  basin: { rows: [14, 14, 13, 13, 12, 11, 9], tones: [iron[1], iron[2], iron[3]] },
  cup: { rows: [4, 4, 4, 4, 3, 3], tones: ['#8d7f78', '#c9b9a0', '#fff3d6'], ear: true },
  pot: { rows: [7, 8, 8, 8, 8, 8, 8, 7], tones: [iron[0], iron[1], iron[2]], ear: true },
  bottle: { rows: [2, 2, 2, 2, 3, 5, 6, 6, 6, 6, 6, 6, 6, 5], tones: ['#1f4a43', '#3f7a62', '#a9b27a'] },
  bucket: { rows: [8, 8, 8, 7, 7, 7, 7, 6, 6, 6], tones: [boards.dark, boards.body, boards.light] },
}
const shown = {}
const picture = (name) =>
  (shown[name] ??= still(36, 18, (b, w, h) => {
    const { rows, tones, clear, ear } = looks[name]
    const [x, top] = [w / 2, h - rows.length]
    for (const [v, half] of rows.entries()) {
      b.d(ink, x - half - 1, top + v, 2 * half + 2, 1)
      b.d(clear ? water[v < 3 ? 0 : 1] : tones[0], x - half, top + v, 2 * half, 1)
      if (!clear) b.d(tones[1], x - half, top + v, half * 1.2, 1)
      b.d(tones[clear ? 1 : 2], x - half, top + v, 1, 1)
      if (clear) b.d(tones[0], x + half - 1, top + v, 1, 1)
    }
    b.d(tones[2], x - rows[0], top, 2 * rows[0], 1)
    b.d(water[2], x - rows[0] + 2, top + 1, 2 * rows[0] - 4, 1)
    if (ear) {
      b.d(tones[1], x + rows[1] + 1, top + 2, 2, 1)
      b.d(tones[1], x + rows[1] + 2, top + 3, 1, 2)
      b.d(tones[1], x + rows[1] + 1, top + 5, 2, 1)
    }
    b.d(ink, x - rows.at(-1) - 1, h - 1, 2 * rows.at(-1) + 2, 1)
  }))

// From the west to the east: column, row of the floor it stands on, what it is, its note.
/** @type {[number, number, string, number][]} */
const row = [
  [288.2, 51, 'tumbler', 9],
  [290.4, 52, 'jar', 5],
  [291.6, 52, 'cup', 12],
  [292.6, 52, 'bottle', 2],
  [293.9, 53, 'basin', -5],
  [295.2, 53, 'tumbler', 7],
  [296.1, 53, 'goblet', 14],
  [297, 53, 'bowl', 0],
  [298, 53, 'jar', 4],
  [300.9, 53, 'tumbler', 11],
  [301.7, 53, 'pot', -3],
  [302.8, 53, 'goblet', 16],
  [303.6, 53, 'cup', 9],
  [304.4, 53, 'bottle', 5],
  [305.4, 53, 'bucket', -7],
  [306.4, 53, 'tumbler', 12],
  [307.3, 52, 'jar', 2],
  [308.4, 52, 'goblet', 7],
  [310.9, 51, 'bowl', -2],
]
const tipped = 0.17
const pours = row.length * tipped + 0.8
// The row of the vault over a column.
const vaultAt = (col) => (col < 291 ? 42 : col < 292 ? 42 : col < 309 ? 42 : col < 311 ? 43 : 44)
const falls = 0.62
const every = (n) => 3.2 + 5.1 * speck(n, 3, 57)

const glasses = {
  layer: -1,
  reach: 24,
  first: () => -8,
  start(it) {
    it.at = -99
    it.tilt = 0
    it.last = row.map(() => -9)
    it.vessels = row.map(([col, floor, name, note]) => ({
      x: leftOf(it.land.col0) + R(col * 16) + 8,
      y: edgeOf(it.land, floor),
      from: edgeOf(it.land, vaultAt(col)) + 3,
      name,
      note,
    }))
  },
  prompt: (it, w) => (w.time - it.at > pours ? prompts.push : null),
  use(it, w) {
    it.at = w.time
    w.noise('creak', it.x, it.y - 60)
    w.noise('chain', it.x, it.y - 90, { volume: 0.5 })
    return 'operate'
  },
  step(it, w) {
    if (Math.abs(w.hero.x - it.x) > 460 || Math.abs(w.hero.y - it.y) > 260) return
    const since = w.time - it.at
    for (const [n, one] of it.vessels.entries()) {
      const pouring = since < pours
      const lands = pouring
        ? since >= n * tipped + 0.35 && it.last[n] < it.at
        : Math.floor((w.time + n * 1.37) / every(n)) !==
          Math.floor((w.time - 1 / 120 + n * 1.37) / every(n))
      if (!lands) continue
      it.last[n] = w.time
      const how = { note: one.note, range: 330, volume: pouring ? 0.8 : 0.42 }
      w.noise('glass-tap', one.x, one.y - 8, how)
    }
  },
  paint(it, b, w, t) {
    const since = w.time - it.at
    const pouring = since < pours
    gutter(it, b, pouring && !w.reduced ? since / pours : 0)
    for (const [n, one] of it.vessels.entries()) {
      const { rows } = looks[one.name]
      const mouth = one.y - rows.length
      picture(one.name)(b.ctx, one.x, one.y)
      // The next drop, and the rings of the last one.
      const left = every(n) * (1 - (((w.time + n * 1.37) / every(n)) % 1))
      if (!pouring && !w.reduced && left < falls) {
        const u = 1 - left / falls
        const y = one.from + (mouth - one.from) * u * u
        b.d(water[2], one.x, y, 1, 2 + R(u * 3))
      }
      if (left > every(n) - 0.9 || left < 1.1) b.d(water[2], one.x, one.from, 1, left < 1.1 ? 3 : 1)
      const rang = w.time - it.last[n]
      if (rang < 0.5) {
        b.d(water[2], one.x - 1 - R(rang * 14), mouth - 2 - R(rang * 9), 1, 1)
        b.d(water[2], one.x + 1 + R(rang * 14), mouth - 2 - R(rang * 7), 1, 1)
        if (pouring) b.d('#fff3bb', one.x - rows[0], mouth, 2 * rows[0], 1)
      }
    }
    void t
  },
}

// Half a pipe of tin, eleven squares long, on two chains.
const long = 11 * 16
function gutter(it, b, u) {
  const y = it.y - 76
  const tip = R(9 * S(Math.min(1, u * 3) * Math.PI * 0.5) * (u > 0.85 ? (1 - u) / 0.15 : 1))
  for (const side of [-1, 1]) {
    const at = it.x + side * (long / 2 - 20)
    const down = y + R((side * tip * (long / 2 - 20)) / (long / 2))
    for (let v = edgeOf(it.land, 42) - 2; v < down; v += 4) b.d(v % 8 ? iron[3] : iron[2], at, v, 2, 3)
  }
  for (let n = 0; n < 11; n++) {
    const x = it.x - long / 2 + n * 16
    const v = y + R((tip * (n - 5)) / 5.5)
    b.d(ink, x, v - 1, 16, 9)
    b.d(iron[1], x, v, 16, 7)
    b.d(iron[2], x, v + 1, 16, 3)
    b.d(iron[3], x, v, 16, 1)
    if (n % 3 === 1) b.d(ink, x + 7, v, 2, 7)
    if (u > 0 && u < 0.9 && n / 11 < u * 2) b.d(water[2], x + 2, v - 1, 12, 1)
  }
  if (u > 0 && u < 0.9)
    for (let n = 0; n < 6; n++) {
      const fall = (u * 9 + n / 6) % 1
      b.d(water[n % 2 ? 1 : 2], it.x + long / 2 + n - 3, y + 8 + fall * 60, 1, 5)
    }
}

// ---- the maker of rain

// Scratched into the plaster by somebody who had only a nail: a small man on a very long pair of steps. He has
// left his can at the foot of them, and has just noticed.
const scratch = '#8fa3a0'
const plaster = decor({
  w: 88,
  h: 100,
  layer: -5,
  paint(b, w, h) {
    for (let v = 0; v < h - 2; v++) {
      const l = 5 + 4 * S(v * 0.13) + 3 * S(v * 0.41)
      const r = w - 6 + 4 * S(v * 0.17 + 2) + 2 * S(v * 0.5)
      b.d('#25313d', l, v, r - l, 1)
      if (v % 9 < 7) b.d('#2f3d48', l + 2, v, (r - l) * 0.7, 1)
    }
    const [x, foot, top] = [38, h - 5, 25]
    b.line(scratch, x - 16, foot, x - 2, top)
    b.line(scratch, x - 11, foot, x + 1, top)
    b.line(scratch, x + 17, foot, x + 2, top)
    for (let v = top + 6; v < foot; v += 7) {
      const u = (v - top) / (foot - top)
      b.d(scratch, x - 2 - 14 * u, v, 4 + 2 * u, 1)
    }
    // He leans over and holds out both empty hands.
    b.disk(scratch, x + 1, top - 15, 4, 4)
    b.disk('#25313d', x + 1, top - 15, 3, 3)
    b.d(scratch, x + 2, top - 16)
    b.d(scratch, x + 4, top - 15)
    b.d(scratch, x + 2, top - 13, 2, 1)
    b.d(scratch, x - 3, top - 20, 9, 1)
    b.line(scratch, x, top - 10, x - 1, top - 3)
    b.line(scratch, x - 1, top - 3, x - 3, top)
    b.line(scratch, x - 1, top - 3, x + 2, top)
    b.line(scratch, x, top - 8, x + 8, top - 9)
    b.line(scratch, x, top - 8, x + 7, top - 4)
    // A cloud with nothing in it.
    for (const [u, v, r] of [
      [56, 12, 5],
      [63, 9, 6],
      [70, 13, 4],
    ])
      b.disk(scratch, u, v, r, r * 0.7)
    for (const [u, v, r] of [
      [56, 12, 4],
      [63, 9, 5],
      [70, 13, 3],
    ])
      b.disk('#2f3d48', u, v, r, r * 0.6)
  },
})
const can = decor({
  w: 34,
  h: 22,
  layer: -4,
  paint(b, w, h) {
    const x = 20
    b.d(ink, x - 8, h - 17, 17, 17)
    b.d('#3a6a70', x - 7, h - 16, 15, 15)
    b.d('#66a6a2', x - 7, h - 16, 5, 15)
    b.d('#a9cfc4', x - 7, h - 16, 15, 1)
    b.line(ink, x - 8, h - 5, 4, h - 16, 4)
    b.line('#3a6a70', x - 8, h - 5, 4, h - 16, 2)
    b.d(ink, 0, h - 20, 7, 6)
    b.d('#66a6a2', 1, h - 19, 5, 4)
    b.d('#978677', x + 9, h - 14, 4, 1)
    b.d('#978677', x + 12, h - 14, 1, 9)
    b.d('#978677', x + 9, h - 6, 4, 1)
  },
})
const sorry = {
  layer: -4,
  paint: (it, b) =>
    write(b, prints.rainMaker, it.x, it.y - 8, { font: 'child', align: 'center', color: scratch }),
}

// A mop, a stool, and an umbrella somebody dries here, of all places.
const corner = decor({
  w: 40,
  h: 52,
  paint(b, w, h) {
    standing(b, 9, h - 50, 44, 2)
    for (let n = 0; n < 7; n++) b.line(n % 2 ? '#82948c' : '#b3bfa9', 10, h - 9, 4 + n * 2, h - 1)
    b.d(ink, 6, h - 11, 9, 4)
    b.d(iron[3], 7, h - 10, 7, 2)
    for (const x of [21, 33]) standing(b, x, h - 11, 11, 2)
    lying(b, 19, h - 14, 18, 3)
  },
})

export const cellar = [
  at(300, 52, {
    id: 'rain-glasses',
    kind: glasses,
    w: 40,
    h: 60,
  }),
  at(311, 49, { kind: plaster, w: 80, h: 96, dx: 4 }),
  at(312, 49, { kind: can, w: 30, h: 20 }),
  at(314, 49, { kind: sorry, w: 30, h: 12, dx: -2, dy: -22, free: true }),
  at(287, 49, { kind: corner, w: 36, h: 48, dx: 4 }),
]
