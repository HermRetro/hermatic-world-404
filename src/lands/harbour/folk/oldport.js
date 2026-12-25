import { sided } from '../../kit/parts/creatures/art.js'
import { sheep } from '../../kit/parts/creatures/sheep.js'
import { folk } from '../../kit/parts/folk/folk.js'
import { sewn, sleeveOf } from '../../kit/parts/folk/clothes.js'
import { head } from '../../kit/parts/folk/figure.js'
import { person } from '../../kit/parts/folk/person.js'
import { still } from '../../kit/paint/decor.js'
import { tones } from '../../kit/paint/oldpage.js'
import { at } from '../../kit/place.js'
import { size } from '../../kit/tiles.js'

// The small port that stood here when the sea came up to where the clouds lie now. Nobody in it can see her, and
// everybody has something to do until the ship comes.
const R = Math.round
const S = Math.sin
const [dark, dim, pale, light] = tones
const then = (col, row, look, more) => at(col, row, person({ era: 'then', look, ...more }))
const build = (id, col, row, w, h, paint, live) => {
  const draw = still(w, h, paint)
  const kind = {
    layer: -2,
    paint(it, b, world, t) {
      draw(b.ctx, it.x, it.y)
      live?.(b, R(it.x), R(it.y), world.reduced ? 0 : t, world)
    },
  }
  return at(col, row, { id, kind, era: 'then', w, h })
}

// ---- the sea in the bay, at row 62; out in the gulf it lies with its boats (secrets/old.js)

const sea = {
  layer: -4,
  // Where rock stands there is no water. Looked up once, on the old page itself.
  spans(it, w) {
    if (it.known) return it.known
    it.known = []
    const [cols, rows] = [it.w / size, it.h / size]
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    for (let row = 0; row < rows; row++)
      for (let from = 0, col = 0; col <= cols; col++) {
        const X = left + col * size + 8
        const Y = top + row * size
        if (col < cols && !w.plane.filled(X, Y + 9, Y + 10)) continue
        if (col > from) it.known.push([left + from * size, Y, (col - from) * size, row])
        from = col + 1
      }
    return it.known
  },
  paint(it, b, w, t) {
    if (!w.hero.old) return
    for (const [x, y, wide, row] of sea.spans(it, w)) {
      b.d(row < 4 ? dim : dark, x, row ? y : y + 5, wide, row ? size : size - 5)
      if (row === 0) {
        b.d(light, x, y + 5, wide, 1)
        for (let u = 0; u < wide; u += 12) {
          const drift = w.reduced ? 0 : R(3 * S(t * 0.9 + (x + u) * 0.07))
          if (u + drift + 7 < wide && u + drift >= 0) b.d(pale, x + u + drift, y + 8, 7, 1)
        }
      } else if (row < 7)
        for (let u = (row * 23) % 40; u < wide - 14; u += 52) {
          const drift = w.reduced ? 0 : R(4 * S(t * 0.5 + u + row))
          b.d(row < 4 ? pale : dim, x + Math.max(0, u + drift), y + 6, Math.max(3, 13 - row * 2), 1)
        }
    }
  },
}
const water = (id, col, long, deep) => ({
  ...at(col, 61 + deep, { id, kind: sea, era: 'then', free: true, w: long * size, h: deep * size })[0],
})

// ---- Arrivals: a queue for the ferry, and a man with a megaphone who is sure of nothing else

const announcer = person({
  id: 'announcer',
  era: 'then',
  look: 'station',
  act: 'idle',
  works: false,
  face: -1,
})
const loud = {
  ...announcer,
  kind: {
    ...announcer.kind,
    paint(it, b, w, t) {
      // He turns it to whoever comes by, though he cannot know that anybody does.
      it.dir = Math.sign(w.hero.x - it.x) || -1
      announcer.kind.paint(it, b, w, t)
      const d = sided(b, R(it.x), R(it.y), it.dir)
      for (let n = 0; n < 13; n++) {
        const half = 2 + R(n * 0.45)
        d(dark, 8 + n, -26 - half, 1, 2 * half + 1)
        if (n) d(n > 10 ? light : pale, 8 + n, -25 - half, 1, 2 * half - 1)
      }
      if (w.reduced || t % 5 > 2.4) return
      const k = (t % 0.8) / 0.8
      for (const v of [-1, 0, 1]) d(dark, 24 + R(k * 7), -26 + v * 6, 4, 1)
    },
  },
}
const queue = [
  at(62, 55, loud),
  then(58, 55, 'widow', { id: 'ferry-1', works: false, face: 1, dx: 6 }),
  then(57, 55, 'gentleman', {
    id: 'ferry-2',
    works: false,
    face: 1,
    act: 'work',
    job: 'reads',
    holds: 'newspaper',
  }),
  then(55, 55, 'pigtails', { id: 'ferry-3', works: false, face: 1, dx: 6 }),
  then(54, 55, 'sailor', { id: 'ferry-4', act: 'carry', holds: 'case', face: 1 }),
  then(49, 55, 'lady', { id: 'ferry-5', act: 'wave', face: 1 }),
].flat()

// ---- the Lee: fish

const stall = build('fish-stall', 97, 55, 62, 64, (b, w, h) => {
  for (const u of [3, w - 7]) b.d(dark, u, h - 58, 4, 58)
  for (let v = 0; v < 13; v++) {
    b.d(dark, 1, h - 62 + v, w - 2, 1)
    if (v && v < 11) for (let u = 2; u < w - 3; u += 12) b.d(light, u, h - 62 + v, 6, 1)
  }
  b.d(dark, 2, h - 24, w - 4, 24)
  b.d(dim, 3, h - 23, w - 6, 22)
  b.d(light, 3, h - 23, w - 6, 3)
  for (let u = 14; u < w - 6; u += 11) b.d(dark, u, h - 19, 1, 18)
  // Four fish side by side, and one that looks up.
  for (let n = 0; n < 5; n++) {
    const x = 9 + n * 10
    b.d(dark, x - 4, h - 29, 9, 6)
    b.d(pale, x - 3, h - 28, 6, 4)
    b.d(dark, x + 4, h - 30, 3, 8)
    b.d(n === 3 ? dark : light, x - 2, h - 27, 1, 1)
  }
})
const lee = [
  stall,
  then(94, 55, 'burl', { id: 'fishmonger', act: 'wave', face: -1 }),
  then(90, 54, 'potted', { id: 'fish-buyer', works: false, face: 1, dx: 2 }),
].flat()

// ---- the Loft: the two of them, much younger, and one flag

const coat = { ada: [dim, pale, dark, light, pale], bram: [pale, light, dim, dark, light] }
const hair = { ada: { H: dark, h: dark }, bram: { H: pale, h: dim } }
const skin = { F: light, f: pale, h: pale }
const young = (who, cut) =>
  folk({
    parts: {
      body: sewn(cut, coat[who]),
      face: head({ skin, hair: hair[who] }),
      sleeve: sleeveOf(coat[who]),
      skin,
      // Both hands at the corners: 0 wide apart, 1 brought together.
      work: (n) => ({
        near: [6, n ? -4 : 1, 11, n ? -8 : -1],
        far: [0, n ? -2 : 3, 10, n ? -8 : 1],
        gaze: 0,
      }),
      lap: [coat[who][0], coat[who][2]],
    },
  })
const [left, right] = [young('bram', 'jacket'), young('ada', 'dress')]
const round = 9
const fold = {
  layer: 1,
  paint(it, b, w, t) {
    const now = w.reduced ? 0.5 : t % round
    // Apart, together, apart with half of it, together again; then somebody laughs and it all falls open.
    const near = Math.max(0, S(now * 1.4))
    const halves = now < 2.2 ? 0 : now < 6.6 ? 1 : 2
    const laughs = now > 7
    const gap = R(27 - 11 * (laughs ? 0 : near))
    const [x, y] = [R(it.x), R(it.y)]
    const hop = laughs && !w.reduced ? R(Math.abs(S(now * 9)) * 1.5) : 0
    const p = {
      act: 'work',
      n: near > 0.6 && !laughs ? 1 : 0,
      gaze: laughs ? 1 : 0,
      mouth: laughs ? 2 : 0,
    }
    left.show(b.ctx, x - gap, y - hop, { ...p, blink: laughs }, 1)
    right.show(b.ctx, x + gap, y - (laughs ? 1 - hop : 0), p, -1)
    const tall = laughs ? 15 : [16, 9, 5][halves]
    const half = Math.max(2, gap - 11)
    for (let u = -half; u <= half; u++) {
      const sag = R((laughs ? 9 : 3) * (1 - (u / half) ** 2))
      const Y = y - 27 + sag - (p.n ? 5 : 0)
      b.d(dark, x + u, Y - 1, 1, tall + 2)
      b.d(Math.abs(u) < 5 && !halves ? dim : light, x + u, Y, 1, tall)
      if (halves && tall > 6) b.d(pale, x + u, Y + tall - 2, 1, 1)
    }
  },
}
const loft = at(91, 36, { id: 'young-ones', kind: fold, era: 'then', w: 90, h: 50 })

// ---- Bell Rock: a light, somebody who keeps it, and a garden as large as a table

const garden = [
  build('old-light', 134, 55, 30, 70, (b, w, h) => {
    const x = w / 2
    for (let v = 0; v < 44; v++) {
      const half = 6 + R(v * 0.1)
      b.d(dark, x - half - 1, h - 44 + v, 2 * half + 2, 1)
      b.d(v % 18 < 9 ? light : dim, x - half, h - 44 + v, 2 * half, 1)
    }
    b.d(dark, x - 10, h - 47, 20, 4)
    b.d(dark, x - 7, h - 59, 14, 13)
    b.d(light, x - 6, h - 58, 12, 11)
    b.d(dark, x, h - 58, 1, 11)
    for (let v = 0; v < 7; v++) b.d(dark, x - 2 - v, h - 66 + v, 4 + 2 * v, 1)
  }),
  build('old-beds', 128, 55, 60, 22, (b, w, h) => {
    b.d(dark, 2, h - 6, w - 4, 6)
    b.d(dim, 3, h - 5, w - 6, 4)
    for (let n = 0; n < 8; n++) {
      const [x, tall] = [7 + n * 7, 7 + ((n * 5) % 7)]
      b.d(dark, x, h - 5 - tall, 1, tall)
      b.d(dark, x - 2, h - 8 - tall, 5, 5)
      b.d(n % 3 ? light : pale, x - 1, h - 7 - tall, 3, 3)
    }
  }),
  then(131, 55, 'gardener', { id: 'light-keeper', act: 'work', face: -1, dx: 4 }),
].flat()

// ---- the Scales: where the lid is now there is a tub of flowers

const tub = build('old-tub', 178, 39, 52, 34, (b, w, h) => {
  b.d(dark, 4, h - 15, w - 8, 15)
  for (let u = 5; u < w - 5; u += 7) b.d(pale, u, h - 14, 6, 13)
  b.d(dark, 4, h - 11, w - 8, 1)
  for (let n = 0; n < 9; n++) {
    const [x, tall] = [8 + n * 4.5, 5 + ((n * 7) % 9)]
    b.d(dark, x, h - 15 - tall, 1, tall)
    b.disk(dark, x, h - 17 - tall, 3)
    b.disk(n % 2 ? light : pale, x, h - 17 - tall, 2)
  }
})

// ---- where the masts are now: grass, sheep, and a bench with a telescope that points out to sea

const bench = build('old-bench', 214, 11, 70, 40, (b, w, h) => {
  for (const u of [8, 34]) b.d(dark, u, h - 11, 4, 11)
  b.d(dark, 4, h - 14, 38, 5)
  b.d(pale, 5, h - 13, 36, 2)
  b.d(dark, 4, h - 25, 38, 5)
  b.d(pale, 5, h - 24, 36, 2)
  for (const u of [-7, 0, 7]) b.line(dark, 55, h - 21, 55 + u, h - 1, 2)
  b.line(dark, 46, h - 19, 66, h - 27, 6)
  b.line(light, 47, h - 19, 65, h - 26, 3)
})
const meadow = [
  bench,
  ...[
    [247, 32],
    [253, 32],
    [259, 32],
    [223, 33],
    [231, 33],
  ].map(([col, row], n) => at(col, row, sheep({ id: 'old-sheep-' + n, era: 'then', range: 40 }))),
].flat()

export const oldPort = [
  water('old-bay', 65, 12, 12),
  queue,
  lee,
  loft,
  garden,
  tub,
  meadow,
].flat()
