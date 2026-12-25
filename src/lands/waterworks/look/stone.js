import { ink } from '../../../art/brush.js'
import { chain } from '../../kit/parts/rides/art.js'
import { colAt, lime, px, py, rowAt } from './places.js'

// The great pieces that are built: pillars, ribs under the roof, frames of windows, the stair's treads.
const R = Math.round
const dry = { edge: '#0f1a2d', dark: '#26384f', body: '#30465e', light: '#3f5a71', rim: '#587689' }
const wet = { edge: '#0b1a2a', dark: '#163a48', body: '#1c4955', light: '#286069', rim: '#3d8080' }
const tones = (y) => (y > lime.nave ? wet : dry)

// Pillars stand behind her every sixteen squares. The middle one carries the organ.
const pillars = new Set([102, 119, 134])
const piers = new Set([94, 105])
const [head, foot] = [25, 60]

function ringed(b, x, y, half, tall, c) {
  b.d(c.edge, x - half - 1, y - 1, 2 * half + 2, tall + 2)
  b.d(c.body, x - half, y, 2 * half, tall)
  b.d(c.rim, x - half, y, 2 * half, 1)
  b.d(c.dark, x + R(half * 0.4), y + 1, R(half * 0.6), tall - 1)
}

/** One square of a pillar whose shaft is twice `half` wide, with its rings, head and foot. */
function shaft(b, s, x, half, { first, last, c }) {
  const row = rowAt(s.y)
  const { y } = s
  b.d(c.edge, x - half - 1, y, 2 * half + 2, 16)
  b.d(c.body, x - half, y, 2 * half, 16)
  b.d(c.light, x - half + 2, y, 6, 16)
  b.d(c.rim, x - half, y, 1, 16)
  b.d(c.dark, x + half - 11, y, 11, 16)
  // Fluted, and below the line full of barnacles.
  for (const u of [-6, 0, 6]) b.d(c.dark, x + u, y, 1, 16)
  if (c === wet)
    for (let n = 0; n < 3; n++)
      if (s.chance() < 0.4)
        b.d(wet.rim, x - half + 4 + s.chance() * (2 * half - 8), y + s.chance() * 14, 2, 2)
  if (row % 8 === 5) ringed(b, x, y + 4, half + 3, 6, c)
  if (first) for (let n = 0; n < 5; n++) ringed(b, x, y + n * 5, 2 * half + 2 - n * 4, 5, c)
  if (last) for (let n = 0; n < 3; n++) ringed(b, x, y + 3 + n * 5, half + 3 + n * 4, 5, c)
}

/** The pillars of the Nave, and the squat ones that carry its floor over the Crypt. */
export function columns() {
  function pass(b, s, k) {
    if (s.flags & k.solid) return
    const [col, row] = [colAt(s.x), rowAt(s.y)]
    if (piers.has(col) && row > 62 && row < 74) {
      const first = !s.open(0, -1)
      shaft(b, s, px(col + 1), 20, { first, last: row === 73, c: wet })
    }
    if (!(s.flags & k.air) || !pillars.has(col) || row < 20 || row >= foot) return
    const first = !s.open(0, -1) || row === head
    shaft(b, s, px(col + 1), 16, { first, last: row === foot - 1, c: tones(s.y + 8) })
  }
  pass.along = 2
  pass.across = 3
  return pass
}

/** The white line at the height where the Nave stood for years, on the pillars as well. */
export function limed() {
  function pass(b, s, k) {
    if (s.flags & k.solid || rowAt(s.y) !== 45 || !pillars.has(colAt(s.x))) return
    const x = px(colAt(s.x) + 1)
    b.d('#c9d9cc', x - 17, lime.nave - 2, 34, 4)
    b.d('#f3f7e2', x - 17, lime.nave - 2, 34, 1)
    b.d('#93b3ab', x - 13, lime.nave + 2, 9, 2)
    b.d('#93b3ab', x + 4, lime.nave + 2, 7, 3)
  }
  pass.along = 1
  pass.across = 2
  return pass
}

const metal = { edge: '#2a1a28', body: '#7a4348', light: '#a85c50', rim: '#ed965b' }
/**
 * Where a wall gives way to the open depth it has a brass frame, so a view is always a window. The Nave
 * has none: it is all depth.
 */
export function frames() {
  function pass(b, s, k) {
    if (s.flags & k.solid || !(s.flags & k.air)) return
    const { x, y } = s
    const wall = (dc, dr) => s.open(dc, dr) && !s.is(dc, dr, k.air)
    for (const way of [-1, 1]) {
      if (wall(way, 0)) {
        const u = x + way * 8 - (way > 0 ? 5 : 0)
        b.d(metal.edge, u - 1, y - 1, 7, 18)
        b.d(metal.body, u, y - 1, 5, 18)
        b.d(metal.light, u, y - 1, 2, 18)
        if (rowAt(y) % 2) b.d(metal.rim, u + 1, y + 7, 2, 2)
      }
      if (wall(0, way)) {
        const v = way > 0 ? y + 11 : y
        b.d(metal.edge, x - 9, v - 1, 18, 7)
        b.d(metal.body, x - 9, v, 18, 5)
        b.d(metal.rim, x - 9, v, 18, 1)
      }
    }
    // Its upper corners are filled with a bent piece of brass.
    if (!s.is(0, -1, k.air))
      for (const way of [-1, 1])
        if (wall(way, 0) && wall(0, -1))
          for (let n = 0; n < 11; n++) {
            const long = Math.round(12 - Math.sqrt(144 - (12 - n) ** 2) + 1)
            b.d(metal.body, way < 0 ? x - 4 : x + 4 - long, y + 4 + n, long, 1)
            b.d(metal.rim, way < 0 ? x - 4 + long - 1 : x + 4 - long, y + 4 + n)
          }
    // A cross of thin bars through every window, but nothing across the Nave.
    if (rowAt(y) < 16 || colAt(x) > 161) {
      if (colAt(x) % 4 === 1) b.d(metal.edge, x + 7, y, 2, 16)
      if (rowAt(y) % 4 === 2) b.d(metal.edge, x - 8, y + 7, 16, 2)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** Slopes in the great stone are stairs: each square of them has four treads. */
export function treads() {
  function pass(b, s, k) {
    if (s.flags & k.solid || colAt(s.x) < 66 || colAt(s.x) > 81 || rowAt(s.y) < 37) return
    if (rowAt(s.y) !== colAt(s.x) - 66 + 37) return
    for (let n = 0; n < 4; n++) {
      const [x, y] = [s.x - 8 + n * 4, s.y + n * 4]
      b.d('#cfeadb', x, y, 5, 1)
      b.d('#79b8a8', x, y + 1, 5, 2)
      b.d('#4a8583', x, y + 3, 5, 4)
      b.d(ink, x + 4, y + 1, 1, 3)
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

const iron = { light: '#ed965b', face: '#a85c50', dark: '#6d3945', deep: '#3a2530' }
/** What hangs in the Nave hangs on chains: the platform, and the bowls of the lamps. */
export function chains() {
  // Column of the chain, first row of the roof over it, row it goes down to.
  const list = [
    [100, 19, 24],
    [102, 19, 24],
    [105, 19, 24],
    [107, 19, 24],
    [131, 26, 27],
    [138, 23, 27],
    [145, 24, 27],
  ]
  function pass(b, s) {
    const col = colAt(s.x)
    const row = rowAt(s.y)
    for (const [c, from, to] of list) {
      if (c !== col || from !== row) continue
      b.d(ink, s.x - 5, py(from) - 3, 10, 6)
      b.d(iron.face, s.x - 4, py(from) - 2, 8, 4)
      chain(b, s.x, py(from), py(to) + 3, 0, iron)
    }
  }
  pass.along = 6
  pass.across = 1
  return pass
}
