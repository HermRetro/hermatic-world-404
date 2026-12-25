import { colOf, rowOf } from '../place.js'
import { taken } from './sunken.js'
import { gravel, ink, mix, paper, plaster, spines, water, weed, wetDeep, wood } from './tones.js'

// What is painted into the ground of both sides, square by square. A pass draws only what lies near its square.
const R = Math.round
export const iron = ['#3a3048', '#6a5660', '#b98a63']

/** Rods from the roof: every shelf that has nothing under it hangs from something. `[page, col, top, bottom]` */
export function rods(list) {
  const held = new Map()
  for (const [page, col, top, bottom] of list)
    for (let r = top; r <= bottom; r++) held.set([page, col, r].join(), r === bottom)
  function pass(b, s, k, { page }) {
    if (s.flags & k.solid) return
    const last = held.get([page ?? 'now', colOf(s.x), rowOf(s.y)].join())
    if (last === undefined) return
    const x = s.x - 2
    b.d(ink, x - 1, s.y, 5, 16)
    b.d(iron[0], x, s.y, 3, 16)
    b.d(iron[1], x, s.y, 1, 16)
    if (rowOf(s.y) % 3 === 0) b.d(iron[2], x - 1, s.y + 6, 5, 2)
    if (last) {
      b.d(ink, x - 5, s.y + 10, 13, 6)
      b.d(iron[2], x - 4, s.y + 11, 11, 1)
      b.d(iron[1], x - 4, s.y + 12, 11, 4)
    }
    if (!s.open(0, -1)) {
      b.d(ink, x - 5, s.y, 13, 6)
      b.d(iron[1], x - 4, s.y, 11, 4)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** Legs under tables that are only a top on the map. `[page, col, top, bottom]`, the floor is below `bottom`. */
export function legs(list) {
  const held = new Set()
  for (const [page, col, top, bottom] of list)
    for (let r = top; r <= bottom; r++) held.add([page, col, r].join())
  function pass(b, s, k, { page }) {
    if (s.flags & k.solid || !held.has([page ?? 'now', colOf(s.x), rowOf(s.y)].join())) return
    b.d(ink, s.x - 4, s.y - 1, 8, 18)
    b.d('#5d3a40', s.x - 3, s.y - 1, 6, 18)
    b.d(wood.light, s.x - 3, s.y - 1, 2, 18)
    if (!s.open(0, 1)) {
      b.d(ink, s.x - 6, s.y + 11, 12, 6)
      b.d(wood.light, s.x - 5, s.y + 12, 10, 1)
      b.d('#5d3a40', s.x - 5, s.y + 13, 10, 3)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** Iron lattice on the wall behind a cage, so that one sees how far it reaches. */
export function lattice(c0, r0, c1, r1) {
  function pass(b, s, k, { page }) {
    const [c, r] = [colOf(s.x), rowOf(s.y)]
    if ((page ?? 'now') !== 'now' || s.flags & k.solid || c < c0 || c > c1 || r < r0 || r > r1) return
    const [x, y] = [s.x - 8, s.y]
    for (let n = 0; n < 16; n++) {
      b.d(iron[0], x + n, y + n, 2, 1)
      b.d(iron[1], x + 15 - n, y + n, 1, 1)
    }
    b.d(iron[2], x + 7, y + 7, 2, 2)
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** Tall windows: `[c0, r0, c1, r1]`, the upper corners are rounded off on the map. */
export function windows(list) {
  function pass(b, s, k, { page }) {
    if ((page ?? 'now') !== 'now') return
    const [c, r] = [colOf(s.x), rowOf(s.y)]
    const one = list.find(([a, u, e, v]) => c >= a - 1 && c <= e + 1 && r >= u - 1 && r <= v + 1)
    if (!one) return
    const [c0, r0, c1, r1] = one
    const [x, y] = [s.x - 8, s.y]
    const inside = c >= c0 && c <= c1 && r >= r0 && r <= r1
    const corner = r === r0 && (c === c0 || c === c1)
    if (inside && !corner) {
      // Lead between the panes: thin, so that the depth behind stays one picture.
      if ((c - c0) % 2 === 1 && c < c1) b.d('#1a1530', x + 15, y, 2, 16)
      if ((r - r0) % 5 === 4) {
        b.d('#1a1530', x, y + 13, 16, 3)
        b.d('#6a5660', x, y + 13, 16, 1)
      }
      return
    }
    const face = (u, v, w, h) => {
      b.d(ink, x + u - 1, y + v - 1, w + 2, h + 2)
      b.d(wood.face, x + u, y + v, w, h)
    }
    if (corner) {
      // The spring of the arch: a corner of wood that the view goes round.
      for (let n = 0; n < 16; n++) {
        const w = R(16 - Math.sqrt(Math.max(0, 256 - (16 - n) * (16 - n))))
        const from = c === c0 ? 0 : 16 - w
        b.d(n < 2 ? wood.shade : wood.face, x + from, y + n, w, 1)
        b.d(wood.gold, x + (c === c0 ? w - 1 : 16 - w), y + n, 1, 1)
      }
      return
    }
    if (c === c0 - 1 && r >= r0 && r <= r1) {
      face(10, 0, 6, 16)
      b.d(wood.light, x + 10, y, 2, 16)
      b.d(wood.gold, x + 15, y, 1, 16)
    }
    if (c === c1 + 1 && r >= r0 && r <= r1) {
      face(0, 0, 6, 16)
      b.d(wood.gold, x, y, 1, 16)
      b.d(wood.shade, x + 4, y, 2, 16)
    }
    if (r === r0 - 1 && c > c0 && c < c1) {
      face(0, 10, 16, 6)
      b.d(wood.light, x, y + 10, 16, 2)
      b.d(wood.gold, x, y + 15, 16, 1)
    }
    if (r === r1 + 1 && c >= c0 - 1 && c <= c1 + 1 && s.open(0, 0)) {
      // A sill with a drop of the sea on it.
      b.d(ink, x, y, 16, 8)
      b.d(wood.light, x, y + 1, 16, 5)
      b.d(wood.rim, x, y, 16, 1)
      if (s.chance() < 0.3) b.d(water[5], x + 5, y - 1, 5, 2)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

const far = (s, c, r) => {
  for (let i = -c; i <= c; i++) for (let j = -r; j <= r; j++) if (s.open(i, j)) return false
  return true
}

/** What has been pressed between the leaves of the rock. */
export function pressedIn(b, s, k, { page }) {
  if (s.stuff !== 1 || !(s.flags & k.solid) || s.chance() > 0.03 || !far(s, 2, 2)) return
  if (taken(s.x, s.y + 8)) return
  const wet = page === 'wet'
  const { x, y } = s
  const dark = wet ? '#0c1530' : '#140f28'
  const n = s.chance()
  if (n < 0.5) {
    // A book, shut, lying in its layer.
    const long = 18 + R(s.chance() * 16)
    const tone = mix(spines[Math.floor(s.chance() * spines.length)], wet ? wetDeep : '#1a1530', 0.68)
    b.d(dark, x - long / 2 - 1, y + 3, long + 2, 9)
    b.d(tone, x - long / 2, y + 4, long, 2)
    b.d(wet ? '#33495e' : '#57454c', x - long / 2 + 2, y + 6, long - 2, 3)
    b.d(tone, x - long / 2, y + 9, long, 2)
    b.d(tone, x - long / 2, y + 4, 3, 7)
  } else if (n < 0.75) {
    // Spectacles.
    const tone = wet ? '#24455c' : '#523c48'
    for (const u of [-6, 6]) {
      b.disk(tone, x + u, y + 7, 5)
      b.disk(dark, x + u, y + 7, 4)
    }
    b.d(tone, x - 1, y + 6, 3, 1)
    b.d(tone, x + 11, y + 5, 6, 1)
  } else {
    // A key.
    const tone = wet ? '#24455c' : '#5a4349'
    b.disk(tone, x - 6, y + 7, 4)
    b.disk(dark, x - 6, y + 7, 2)
    b.d(tone, x - 2, y + 7, 13, 2)
    b.d(tone, x + 7, y + 9, 2, 3)
    b.d(tone, x + 10, y + 9, 1, 3)
  }
}
pressedIn.along = 2
pressedIn.across = 2

/** On dry floors: a leaf that fell, a book somebody put down. */
function dryFloor(b, s) {
  if (s.chance() > 0.2) return
  const y = s.floor(8)
  const n = s.chance()
  if (n < 0.6) {
    b.d(paper.shade, s.x - 5, y - 1, 9, 1)
    b.d(paper.light, s.x - 4, y - 2, 7, 1)
  } else {
    const tone = spines[Math.floor(s.chance() * spines.length)]
    b.d(ink, s.x - 7, y - 5, 14, 5)
    b.d(tone, s.x - 6, y - 4, 12, 3)
    b.d(paper.face, s.x - 5, y - 3, 11, 1)
  }
}

/** Threads and ribbons under dry roofs, in place of roots. */
function dryRoof(b, s) {
  if (s.chance() > 0.24 || !s.open(0, 3)) return
  const y = s.roof(8) - 2
  const long = 8 + R(s.chance() * 26)
  if (s.chance() < 0.6) {
    b.d('#8a6a62', s.x, y, 1, long)
    b.d(paper.face, s.x - 1, y + long, 3, 2)
  } else {
    const tone = spines[Math.floor(s.chance() * 3)]
    b.d(ink, s.x - 3, y, 6, long + 1)
    b.d(tone, s.x - 2, y, 4, long)
    b.d(mix(tone, paper.light, 0.4), s.x - 2, y, 1, long)
    b.d(ink, s.x - 1, y + long - 2, 2, 3)
  }
}

/** Plants from a shop, each with its strip of lead, and pebbles that rolled away. */
function wetFloor(b, s) {
  const n = s.chance()
  const y = s.floor(8)
  if (n > 0.86 && s.open(0, -4)) {
    const many = 3 + Math.floor(s.chance() * 3)
    for (let i = 0; i < many; i++) {
      const long = 18 + s.chance() * 40
      const lean = (s.chance() - 0.5) * 10
      const from = s.x - many * 2 + i * 4
      for (let v = 0; v < long; v += 2) {
        const u = R(lean * (v / long) ** 1.6 + 2 * Math.sin(v * 0.18 + i * 2))
        b.d(weed[0], from + u - 1, y - v - 2, 4, 3)
        b.d(v > long * 0.6 ? weed[2] : weed[1], from + u, y - v - 2, 2, 2)
      }
    }
    b.d(ink, s.x - 9, y - 4, 18, 5)
    b.d(plaster[1], s.x - 8, y - 3, 16, 3)
    b.d(plaster[2], s.x - 8, y - 3, 16, 1)
  } else if (n < 0.2) {
    const tone = gravel[1 + Math.floor(s.chance() * 3)]
    b.d(ink, s.x - 3, y - 4, 7, 4)
    b.d(tone, s.x - 2, y - 3, 5, 3)
    b.d(gravel[4], s.x - 1, y - 3, 2, 1)
  }
}
function wetRoof(b, s) {
  if (s.chance() > 0.16 || !s.open(0, 4)) return
  const y = s.roof(8) - 2
  const long = 14 + s.chance() * 34
  for (let v = 0; v < long; v += 2) {
    const u = R(2.4 * Math.sin(v * 0.14 + s.x))
    b.d(weed[0], s.x + u - 1, y + v, 4, 3)
    b.d(weed[1], s.x + u, y + v, 2, 2)
    if (v % 8 === 4) b.d(weed[2], s.x + u + (v % 16 ? 2 : -3), y + v, 3, 2)
  }
}

// The castle is dry inside, and nothing has been planted there.
const dryIn = (s) => rowOf(s.y) >= 27 && rowOf(s.y) <= 38 && colOf(s.x) >= 173 && colOf(s.x) <= 190

/** What lies on floors and hangs from roofs, on either side. */
export function lying(b, s, k, { page }) {
  if (!(s.flags & k.solid)) return
  const wet = page === 'wet'
  if (wet && dryIn(s)) return
  const soft = s.stuff === 1 || s.stuff === 4 || s.stuff === 5
  if (soft && s.open(0, 1)) (wet ? wetRoof : dryRoof)(b, s)
  if (soft && s.open(0, -1) && !s.is(0, -1, k.ledge)) (wet ? wetFloor : dryFloor)(b, s)
}
lying.along = 5
lying.across = 2

/** Lit windows and other marks in the plaster. `[col, row, wide, high]` in squares, may be halves. */
export function plasterwork(list) {
  function pass(b, s, k, { page }) {
    if (page !== 'wet') return
    const one = list.find(([c, r]) => c === colOf(s.x) && r === rowOf(s.y))
    if (!one) return
    const [, , wide, high, kind] = one
    const [x, y] = [s.x - 8, s.y]
    const [w, h] = [wide * 16, high * 16]
    if (kind === 'slit') {
      b.d('#2c3450', x + 6, y, 4, h)
      b.d(plaster[3], x + 10, y, 1, h)
      return
    }
    if (kind === 'crack') {
      let u = x + w / 2
      for (let v = 0; v < h; v += 2) {
        u += s.chance() < 0.5 ? -2 : 2
        b.d(plaster[0], u, y + v, 2, 2)
      }
      return
    }
    if (kind === 'bars') {
      // Two bars of a window without a pane: they carry what is above, and she swims past before them.
      for (const u of [1, w - 7]) {
        b.d(ink, x + u - 1, y, 8, h)
        b.d(plaster[1], x + u, y, 6, h)
        b.d(plaster[2], x + u, y, 2, h)
        b.d(plaster[0], x + u + 5, y, 1, h)
        for (let v = 10; v < h; v += 28) b.d(plaster[0], x + u, y + v, 6, 1)
      }
      return
    }
    if (kind === 'column') {
      // A column that stands further back, in the shade of what it carries.
      b.d('#26385a', x - 2, y, w + 4, 6)
      b.d('#4f6076', x - 1, y + 1, w + 2, 2)
      b.d('#26385a', x - 3, y + h - 9, w + 6, 9)
      b.d('#4f6076', x - 2, y + h - 8, w + 4, 2)
      for (let u = 0; u < w; u++)
        b.d(u < 2 ? '#4f6076' : u % 5 === 4 ? '#26385a' : '#354866', x + u, y + 6, 1, h - 15)
      return
    }
    // A blind arch, and light behind it if somebody is at home.
    b.d(plaster[0], x, y + 4, w, h - 4)
    b.d(plaster[0], x + 2, y + 1, w - 4, 4)
    b.d(kind === 'lit' ? '#ffcc87' : '#2c3450', x + 1, y + 5, w - 2, h - 6)
    if (kind === 'lit') b.d('#fff3bb', x + 2, y + 6, w - 5, 3)
    b.d(plaster[0], x + w / 2 - 1, y + 4, 2, h - 4)
    b.d(plaster[3], x - 1, y + h, w + 2, 1)
  }
  pass.along = 14
  pass.across = 3
  return pass
}

/** The brass mouth through which books come back, let into the wall. It opens to the right. */
export function chute(col, row) {
  function pass(b, s) {
    if (colOf(s.x) !== col || rowOf(s.y) !== row) return
    const [x, y] = [s.x - 8, s.y]
    const brass = ['#7d4a45', '#a8714f', '#d6a066', '#ffcc87']
    b.d(ink, x - 22, y - 3, 52, 38)
    b.d(brass[0], x - 21, y - 2, 50, 36)
    b.d(brass[1], x - 21, y - 2, 50, 3)
    b.d(brass[2], x - 21, y - 2, 50, 1)
    for (const [u, v] of [
      [-18, 2],
      [-18, 28],
      [2, 2],
    ])
      b.d(brass[2], x + u, y + v, 2, 2)
    // Its throat, dark, and the lip the books slide over.
    b.d(ink, x + 6, y + 4, 24, 27)
    for (let n = 0; n < 20; n++) b.d(brass[2], x + 6 + n * 1.5, y + 29 + n * 0.35, 2, 3)
    b.d(brass[3], x + 5, y + 4, 1, 25)
    for (const [n, tone] of [spines[1], spines[3], spines[0]].entries()) {
      b.d(ink, x + 11 + n * 3, y + 24 - n * 6, 19, 6)
      b.d(tone, x + 12 + n * 3, y + 25 - n * 6, 17, 4)
      b.d(paper.face, x + 14 + n * 3, y + 26 - n * 6, 15, 2)
    }
  }
  pass.along = 3
  pass.across = 3
  return pass
}
