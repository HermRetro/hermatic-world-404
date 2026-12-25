// What holds things here, and what frames an opening: brass, dark wood and iron.
const ink = '#17101c'
const brass = { deep: '#5c344a', dark: '#85494a', face: '#b8754a', light: '#ed965b', rim: '#ffe3a0' }
const steel = { dark: '#2f2a3c', face: '#605878', light: '#a9a2c0' }

/** A chain of a clock: flat links, one seen from the front and one from the side. */
export function chain(b, s, k) {
  const { x, y } = s
  for (let v = 0; v < 16; v += 8) {
    b.d(ink, x - 3, y + v, 6, 5)
    b.d(brass.dark, x - 2, y + v, 4, 4)
    b.d(brass.light, x - 2, y + v, 1, 4)
    b.d(ink, x, y + v + 1, 1, 2)
    b.d(ink, x - 1, y + v + 4, 3, 4)
    b.d(brass.face, x, y + v + 4, 1, 4)
  }
  if (!s.open(0, -1)) {
    b.d(ink, x - 7, y - 3, 14, 7)
    b.d(steel.face, x - 6, y - 2, 12, 4)
    b.d(steel.light, x - 6, y - 2, 12, 1)
  }
  if (!s.is(0, 1, k.climb) && s.open(0, 1)) {
    b.d(ink, x - 4, y + 13, 8, 8)
    b.d(brass.face, x - 3, y + 14, 6, 6)
    b.d(brass.rim, x - 3, y + 14, 5, 1)
  }
}

const within = (land, s, areas) =>
  areas.some(([a, b, c, d]) => {
    const [col, row] = [s.col - land.col0, s.row - land.row0]
    return col >= a && col <= c && row >= b && row <= d
  })

/**
 * Where a wall ends and the open begins there is a post with a foot and a head, or a beam, so that nothing ends
 * in a cut. `but` are places that have a frame of their own.
 */
export function jambs({ but = [] } = {}) {
  function pass(b, s, k, { land }) {
    if (s.flags & (k.solid | k.air) || within(land, s, but)) return
    for (const down of [-1, 1]) {
      if (!s.is(0, down, k.air)) continue
      const y = down < 0 ? s.y - 3 : s.y + 12
      b.d(ink, s.x - 8, y - 1, 16, 8)
      b.d('#4e2d3c', s.x - 8, y, 16, 6)
      b.d(brass.face, s.x - 8, y + (down < 0 ? 4 : 0), 16, 1)
    }
    for (const side of [-1, 1]) {
      if (!s.is(side, 0, k.air)) continue
      const x = s.x + side * 8 - 6
      const [roof, floor] = [!s.open(0, -1), !s.open(0, 1)]
      const from = s.y - (roof ? 6 : 0)
      const long = 16 + (roof ? 6 : 0) + (floor ? 6 : 0)
      b.d(ink, x - 1, from, 14, long)
      b.d('#4e2d3c', x, from, 12, long)
      b.d('#8a4a43', x, from, 4, long)
      b.d('#dd9a62', x, from, 1, long)
      b.d(brass.face, x + 7, from, 1, long)
      for (const [there, y] of [
        [roof, s.y - 2],
        [floor, s.y + 8],
      ]) {
        if (!there) continue
        b.d(ink, x - 5, y, 22, 9)
        b.d(brass.face, x - 4, y + 1, 20, 7)
        b.d(brass.light, x - 4, y + 1, 20, 3)
        b.d(brass.rim, x - 4, y + 1, 20, 1)
      }
    }
  }
  pass.along = 1
  pass.across = 1
  return pass
}

/** Ice under the roofs of the cold rooms, long and thin, and frost where the wall meets it. */
export function ice(b, s) {
  if (s.stuff !== 4 || s.chance() > 0.7) return
  for (let n = 0; n < 3; n++) {
    const u = s.chance() * 15
    const long = 5 + s.chance() ** 2 * 34
    const from = s.roof(u) - 2
    for (let j = 0; j < long; j++) {
      const wide = Math.round(3 * (1 - j / long))
      b.d('#2f7f97', s.x - 8 + u - wide, from + j, 2 * wide + 1)
      b.d(j < long * 0.5 ? '#a9d3d8' : '#e4f1ea', s.x - 8 + u - wide, from + j, 1)
    }
  }
}

/** Springs that have come loose hang from the natural roofs, and small wheels lie at the feet of the walls. */
export function loose(b, s) {
  if (s.stuff === 4 || s.chance() > 0.12) return
  const x = s.x + s.chance() * 8 - 4
  const from = s.roof(8) - 2
  const long = 14 + s.chance() * 26
  for (let j = 0; j < long; j++) {
    const u = Math.round(4 * Math.sin(j * 0.9) * (0.5 + j / long / 2))
    b.d('#2a1c22', x + u - 1, from + j, 3, 2)
    b.d(Math.cos(j * 0.9) > 0 ? '#a8744a' : '#5c4234', x + u, from + j, 2, 1)
  }
}

export function dropped(b, s) {
  if (s.stuff === 4) {
    if (s.chance() < 0.35)
      b.d('#ffffff', s.x - 6 + s.chance() * 8, s.floor(8) - 1, 3 + s.chance() * 5, 1)
    return
  }
  if (s.chance() > 0.1) return
  const r = 3 + Math.floor(s.chance() * 3)
  const [x, y] = [s.x + s.chance() * 8 - 4, s.floor(8) - r + 1]
  for (let n = 0; n < 8; n++) {
    const a = (n * Math.PI) / 4 + 0.3
    b.d('#8a6440', x + (r + 1) * Math.cos(a) - 1, y + (r + 1) * Math.sin(a) - 1, 2, 2)
  }
  b.disk('#5c4234', x, y, r)
  b.disk('#a8744a', x - 1, y - 1, r - 2)
  b.d(ink, x, y, 1, 1)
}
