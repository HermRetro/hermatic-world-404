import { shoe, grip, ropeEnd } from '../../../art/joinery.js'
import { ink, plum, rose, peach } from '../../../art/brush.js'

// Boards, ropes, ladders and thorns in the hand the old trails were drawn in.
// A shelf is never left hanging in the air: it is bracketed to a wall, propped
// on posts or slung from the roof, whichever is nearest.
const R = Math.round
// Enough for a board halfway up a hall two rooms high.
const tallest = 24

function bracket(b, x, y, side, tone) {
  for (let i = 0; i < 9; i++) b.d(ink, x - side * i - 1, y + 14 - i, 3, 3)
  for (let i = 0; i < 9; i++) b.d(tone, x - side * i, y + 14 - i, 1, 2)
}

export function sling(b, x, from, to, tone = '#d48a59') {
  b.d('#452b3e', x - 1, from, 3, to - from)
  b.d(tone, x, from, 1, to - from)
  for (let y = to - 12; y > from + 6; y -= 23) b.d(peach, x - 1, y, 3, 1)
}

function post(b, x, from, to, face, light) {
  b.d(ink, x - 3, from, 6, to - from)
  b.d(face, x - 2, from, 4, to - from)
  b.d(light, x - 2, from, 1, to - from)
}

/**
 * Everything a room's text can ask for besides ground and water. `prop` is what boards stand on or lean on.
 * Boards of at most `arms` squares that touch a wall are held from there alone, by one long strut.
 */
export function fittings({
  plank = ['#c57351', '#9f514b', '#6d3945'],
  rim = peach,
  cord = '#d48a59',
  vine = null,
  thorns = ['#2b1b33', '#7a3a4c', '#ffb27e'],
  prop = ['#694459', rose],
  arms = 0,
} = {}) {
  // How many squares it is from this end of some boards to the wall at the other one, 0 if there is none.
  function toWall(s, k, side) {
    let long = 1
    while (long <= arms && s.is(-side * long, 0, k.ledge)) long++
    return long <= arms && !s.open(-side * long, 0) ? long : 0
  }

  // Whether boards that begin at a wall end in the open near by, on the side `way`.
  function strutted(s, k, way) {
    let long = 1
    while (long <= arms && s.is(way * long, 0, k.ledge)) long++
    return long <= arms && s.open(way * long, 0)
  }

  function boards(b, s, k) {
    const { x, y } = s
    const l = x - 8
    b.d(ink, l, y - 1, 16, 9)
    b.d(plank[2], l, y, 16, 7)
    b.d(plank[1], l, y, 16, 5)
    b.d(plank[0], l, y, 5 + R(s.chance() * 9), 4)
    b.d(rim, l, y, 16, 1)
    b.d(ink, l + 3 + R(s.chance() * 10), y + 1, 1, 6)
    if (s.chance() < 0.5) b.d(ink, l + 13, y + 3, 1, 1)
    for (const side of [-1, 1]) {
      if (s.is(side, 0, k.ledge)) continue
      const end = x + side * 7
      if (!s.open(side, 0)) {
        // The strut from the far end is enough.
        if (strutted(s, k, -side)) continue
        bracket(b, end, y + 6, side, prop[1])
        continue
      }
      b.d(ink, x + side * 8, y, 1, 7)
      shoe(b.d, x, y, side, rim)
      const long = toWall(s, k, side)
      if (long) {
        const wall = x + side * 8 - side * long * 16
        const from = x + side * 2
        b.line(ink, wall, y + 6 + long * 7, from, y + 8, 4)
        b.line(prop[1], wall, y + 6 + long * 7, from, y + 7, 2)
        continue
      }
      let above = 1
      while (above < tallest && s.open(0, -above) && !s.is(0, -above, k.ledge)) above++
      let below = 1
      while (below < tallest && s.open(0, below)) below++
      const stand = x + side * 4
      // Other boards over it hold a rope as well as a roof does.
      const shelf = s.is(0, -above, k.ledge)
      const roof = shelf || s.is(0, -above, k.solid)
      const floor = s.is(0, below, k.solid)
      // Rope is cheap and wood is heavy: a post has to be much the shorter way. Under the open sky with
      // nothing below either, the land has to paint what carries them.
      if (roof && (above <= below + 3 || below > 9 || !floor)) {
        const from = y - (above - 1) * 16 - (shelf ? 8 : 4)
        b.d(ink, stand - 1, from, 3, y - from)
        b.d(prop[0], stand, from, 1, y - from)
        for (const v of [from, y - 4]) {
          b.d(ink, stand - 3, v, 7, 4)
          b.d(prop[1], stand - 2, v + 1, 5, 2)
        }
      } else if (floor) {
        // Natural ground is never quite where its squares are, so a post goes down into it. What is built is flat.
        const deep = s.matter(0, below).soft ? 5 : 0
        post(b, stand, y + 6, y + below * 16 + deep, prop[0], prop[1])
      }
    }
    b.d(rim, l, y, 16, 1)
  }

  function rope(b, s, k) {
    const { x, y } = s
    if (vine) return vine(b, s, k)
    b.d('#452b3e', x - 2, y, 4, 16)
    b.d(cord, x - 1, y, 2, 16)
    const end = !s.is(0, 1, k.climb)
    if (end && s.open(0, 1)) ropeEnd(b.d, x, y + 16)
    else if (s.row % 2 || end) grip(b.d, x, y + 4)
    if (!s.open(0, -1)) {
      b.d(ink, x - 5, y - 2, 10, 6)
      b.d(plum, x - 4, y - 1, 8, 4)
      b.d(peach, x - 2, y - 1, 4, 2)
    }
  }

  function ladder(b, s, k) {
    const { x, y } = s
    for (const u of [-7, 5]) {
      b.d(ink, x + u - 1, y - 1, 4, 18)
      b.d('#694459', x + u, y - 1, 2, 18)
      b.d(rose, x + u, y - 1, 1, 18)
      if (!s.is(0, -1, k.climb)) {
        b.d(ink, x + u - 2, y - 5, 6, 6)
        b.d(peach, x + u - 1, y - 4, 4, 3)
      }
    }
    for (const v of [2, 10]) {
      b.d(ink, x - 6, y + v - 1, 12, 5)
      b.d('#9f514b', x - 5, y + v, 10, 3)
      b.d(peach, x - 5, y + v, 10, 1)
    }
  }

  // Brambles grow out of whatever they touch, in every direction it lies.
  function bramble(b, s) {
    const { x, y } = s
    const [bark, stem, tip] = thorns
    const roots = [
      [0, 1, 0, 8],
      [0, -1, 0, -8],
      [-1, 0, -8, 0],
      [1, 0, 8, 0],
    ].filter(([dc, dr]) => !s.open(dc, dr))
    const [, , ax, ay] = roots[0] ?? [0, 1, 0, 8]
    for (let n = 0; n < 5; n++) {
      const u = (s.chance() - 0.5) * 14
      const start = ax ? [x + ax, y + 8 + u] : [x + u, y + 8 + ay]
      const out = 7 + s.chance() * 8
      const bend = (s.chance() - 0.5) * 9
      const end = ax
        ? [start[0] - Math.sign(ax) * out, start[1] + bend]
        : [start[0] + bend, start[1] - Math.sign(ay) * out]
      b.line(bark, start[0] - 1, start[1] - 1, end[0] - 1, end[1] - 1, 3)
      b.line(stem, start[0], start[1], end[0], end[1], 1)
      const mid = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
      b.d(tip, mid[0] + (n % 2 ? 2 : -2), mid[1], 1, 1)
      b.d(tip, end[0], end[1], 1, 1)
      b.d(tip, end[0], end[1] - Math.sign(ay || 1), 1, 1)
    }
  }

  function pass(b, s, k) {
    const { flags } = s
    if (flags & k.thorn) bramble(b, s)
    if (flags & k.climb && flags & k.ledge) ladder(b, s, k)
    else if (flags & k.climb) rope(b, s, k)
    else if (flags & k.ledge) boards(b, s, k)
  }
  pass.along = tallest
  pass.across = 2
  return pass
}

// She is so tall, and what hangs from a roof stays over her head. In a passage too low for that it is only short.
const her = 38
const shortest = 6
/** How long something may be that hangs into the open below a square, `most` rows at the farthest. */
function hanging(s, most) {
  let rows = 1
  while (rows <= most && s.open(0, rows + 1)) rows++
  return rows > most ? Infinity : Math.max(shortest, rows * 16 - her)
}
const below = 5

/** Roots, stalactites, tufts and small growth on natural floors and roofs. */
export function growth({
  floor = null,
  roof = null,
  spike = ['#191930', '#414568'],
  spikes = 0.55,
  roots = 0.3,
  stones = 0.24,
} = {}) {
  function pass(b, s, k, scene) {
    if (!(s.flags & k.solid)) return
    const material = s.matter()
    if (stones && s.chance() < stones && deepIn(s) && material.stones) {
      b.rock(s.x + s.chance() * 8 - 4, s.y + 12, 5 + s.chance() * 8, 5 + s.chance() * 7, material.stones)
    }
    if (!material.soft) return
    if (
      s.open(0, 1) &&
      !s.is(0, 1, k.climb | k.ledge | k.water) &&
      !s.is(-1, 1, k.climb) &&
      !s.is(1, 1, k.climb)
    ) {
      const room = hanging(s, below)
      if (s.chance() < spikes) {
        for (let n = 0; n < 2; n++) {
          const u = s.chance() * 15
          const long = Math.min(room, 6 + s.chance() * 19)
          const start = s.roof(u) - 2
          for (let j = 0; j < long; j++) {
            const w = R(5 * (1 - j / long) ** 1.3)
            b.d(spike[0], s.x - 8 + u - w, start + j, 2 * w + 1)
            b.d(spike[1], s.x - 8 + u - w, start + j, w)
          }
        }
      }
      if (s.chance() < roots) {
        const u = s.chance() * 14
        b.hanging(s.x - 8 + u, s.roof(u) - 1, Math.min(room, 12 + s.chance() * 34))
      }
      roof?.(b, s, k, scene)
    }
    // Keep the last foothold and the floor at the foot of a ladder legible.
    if (
      s.open(0, -1) &&
      !s.is(0, -1, k.water | k.thorn | k.climb | k.ledge) &&
      !s.is(0, -2, k.climb) &&
      !s.open(-1, 0) &&
      !s.open(1, 0)
    )
      floor?.(b, s, k, scene)
  }
  pass.along = below
  pass.across = 3
  return pass
}

const deepIn = (s) => {
  for (const [x, y] of [
    [0, -1],
    [0, 1],
    [-1, 0],
    [1, 0],
    [-1, -1],
    [1, -1],
  ])
    if (s.open(x, y)) return false
  return true
}
