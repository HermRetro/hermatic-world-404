import { speck } from '../../kit/paint/raster.js'

// What lies in the chalk. The sea left shells and fish in it, and among them, just as old, the things of a
// house: nobody has ever asked how a kettle got there.
const R = Math.round
const S = Math.sin

function ammonite(put, size) {
  for (let v = -size; v <= size; v++)
    for (let u = -size; u <= size; u++) {
      const r = Math.hypot(u, v)
      const turn = Math.atan2(v, u) / (2 * Math.PI)
      const ring = (r / size) * 3 - turn
      const part = ring - Math.floor(ring)
      if (r > size || ring < 0.4 || ring > 2.9) continue
      if (part < 0.16) put(1, u, v)
      else if (R((turn + 1) * (12 + 5 * Math.floor(ring))) % 2 && part < 0.86) put(0, u, v)
    }
}

function fish(put, size) {
  const long = R(size * 1.4)
  for (let u = -long; u <= long; u++) {
    const part = (u + long) / (2 * long)
    if (part > 0.76) {
      const fan = R((part - 0.74) * size * 1.9)
      for (let v = -fan; v <= fan; v += 2) put(0, u, v)
      continue
    }
    const high = R(size * 0.42 * S(Math.min(1, part * 1.25 + 0.08) * Math.PI) ** 0.7)
    put(0, u, 0)
    if (part < 0.2) for (let v = -high; v <= high; v++) put(part < 0.13 && v === -2 ? 1 : 0, u, v)
    else if (u % 3 === 0) for (let v = -high; v <= high; v++) put(0, u + (Math.abs(v) >> 2), v)
  }
}

function fern(put, size) {
  for (let v = 0; v < size * 2; v++) {
    const u = R(4 * S(v * 0.09))
    put(0, u, size - v)
    if (v % 4 !== 1) continue
    const long = R(size * 0.62 * (1 - v / (size * 2.2)))
    for (let n = 1; n < long; n++) {
      put(0, u + n, size - v - (n >> 1))
      put(0, u - n, size - v - (n >> 1))
    }
  }
}

function urchin(put, size) {
  const r = R(size * 0.55)
  for (let v = -r; v <= r; v++)
    for (let u = -r; u <= r; u++) {
      const far = Math.hypot(u, v * 1.15)
      if (far > r) continue
      const ray = Math.abs(((Math.atan2(v, u) * 5) / (2 * Math.PI) + 10.25) % 1) - 0.5
      if (far > r - 1) put(1, u, v)
      else if (Math.abs(ray) * far < 1.1 && (u + v) % 2) put(0, u, v)
    }
}

// Things of a house, one sign for each two pixels: `x` pale, `o` dark.
const household = [
  // A chair.
  [
    'x.......',
    'x.......',
    'xxx.....',
    'x.......',
    'xxx.....',
    'x.......',
    'xxxxxxxx',
    'xooooooo',
    'x......x',
    'x......x',
    'x......x',
  ],
  // A kettle.
  [
    '...xxxx...',
    '..x....x..',
    '....xx....',
    '..xxxxxx.x',
    '.xxxxxxxxx',
    '.xxxxxxxx.',
    '.xxxxxxxx.',
    '.oxxxxxxo.',
    '..oooooo..',
  ],
  // A key.
  ['.xxxx........', 'xx..xx.......', 'x....xxxxxxxx', 'xx..xxoooxoxo', '.xxxx....x.x.', '..oo.....x.x.'],
  // A cup.
  ['xxxxxxx..', 'xxxxxxxxx', 'xxxxxxx.x', 'xxxxxxxxx', '.xxxxxo..', '..ooo....', 'xxxxxxxxx'],
  // A clock with two bells.
  [
    '.xx...xx.',
    'xxx...xxx',
    '..xxxxx..',
    '.xx...xx.',
    'xx..x..xx',
    'xx..x..xx',
    'xx..xxxxx',
    'xx.....xx',
    '.xx...xx.',
    '..xxxxx..',
    '.xo...ox.',
  ],
  // An umbrella.
  [
    '.....x.....',
    '...xxxxx...',
    '.xxxxxxxxx.',
    'xxxxxxxxxxx',
    'x.ox.x.xo.x',
    '.....x.....',
    '.....x.....',
    '.....x.....',
    '.....x.x...',
    '.....xxx...',
  ],
  // A fork.
  [
    'x.x.x......',
    'x.x.x......',
    'xxxxx......',
    '.xxx.......',
    '..x........',
    '..x........',
    '..x........',
    '..x........',
    '..x........',
    '.xxx.......',
    '.oxo.......',
  ],
  // A shoe.
  ['xxxx......', 'xxxx......', 'xxxxx.....', 'xxxxxxxx..', 'xxxxxxxxxx', 'oooooooooo', 'xx....xxxx'],
  // Headphones.
  [
    '..xxxxxx..',
    '.xx....xx.',
    'xx......xx',
    'x........x',
    'xx......xx',
    'xxx....xxx',
    'xxx....xxx',
    'xox....xox',
    '.x......x.',
  ],
]
const old = [ammonite, fish, fern, urchin, ammonite]

// One find to a field of this many squares, or none.
const [wide, high] = [11, 8]

/**
 * Finds inside the ground, or with `wall` in what is behind the open. `pale` and `dark` are their two tones,
 * `often` the share of the fields that have one, `free(col, row)` says where nothing lies.
 */
export function buried({ pale, dark, often = 0.7, wall = false, free = (_) => false }) {
  const tones = [pale, dark]
  function pass(b, s, k) {
    const [i, j] = [Math.floor(s.col / wide), Math.floor(s.row / high)]
    const chance = (n) => speck(i, j, 90 + n + (wall ? 20 : 0))
    if (chance(0) > often) return
    if (
      s.col !== i * wide + 2 + Math.floor(7 * chance(1)) ||
      s.row !== j * high + 2 + Math.floor(4 * chance(2))
    )
      return
    const fits = (c, r) =>
      wall ? !(s.flags & k.air) && s.open(c, r) && !s.is(c, r, k.air) : !s.open(c, r)
    for (let c = -2; c <= 2; c++) for (let r = -2; r <= 2; r++) if (!fits(c, r)) return
    if (free(s)) return
    // Nothing lies as it stood: some are turned over, all are a little out of the row.
    const [x, y] = [s.x, s.y + 8]
    const flip = chance(3) < 0.5 ? -1 : 1
    const over = chance(4) < 0.3 ? -1 : 1
    if (chance(5) < 0.46) {
      const draw = old[Math.floor(old.length * chance(6))]
      return draw((n, u, v) => b.d(tones[n], x + u * flip, y + v), 13 + R(7 * chance(7)))
    }
    const rows = household[Math.floor(household.length * chance(6))]
    const [half, tall] = [rows[0].length, rows.length]
    for (const [v, row] of rows.entries())
      for (let u = 0; u < row.length; u++) {
        if (row[u] === '.' || speck(x + u, y + v, 8) < 0.05) continue
        b.d(
          tones[row[u] === 'x' ? 0 : 1],
          x + flip * (2 * u - half) - (flip < 0 ? 2 : 0),
          y + over * (2 * v - tall),
          2,
          2,
        )
      }
  }
  return Object.assign(pass, { along: 2, across: 3 })
}
