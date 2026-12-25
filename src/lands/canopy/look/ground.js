import { earth, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../squares.js'
import { depth } from './inside.js'

// Everything here is grown. Trunks have their grain upright and rings round old branches, limbs have it lying
// down with moss on top, the Hill is not made of earth at all if one looks closely, and leaves are leaves.
const inks = (...list) => list.map((one) => tint(one))

// The long limb below, from Big Aunt to the First Tree.
const limb = { left: xOf(106), top: yOf(54), bottom: yOf(60) }

/** A branch that broke off long ago: rings, a little squeezed, one in every second field of this size. */
const field = [112, 138]
function knot(x, y) {
  const [i, j] = [Math.floor(x / field[0]), Math.floor(y / field[1])]
  if (speck(i, j, 41) > 0.55) return 99
  const u = x - (i + 0.3 + 0.4 * speck(i, j, 42)) * field[0]
  const v = y - (j + 0.3 + 0.4 * speck(i, j, 43)) * field[1]
  return Math.hypot(u, v * 0.62) + 1.6 * Math.sin(Math.atan2(v, u) * 3 + i)
}

// Every trunk has a bark of its own, so that one knows from far away which tree one is at. `face` is where the air
// is near, `mid` further in, `deep`, `vein` and `groove` what nobody ever sees.
const kinds = {
  // The last tree and the first: as old as everything.
  old: {
    face: inks('#4c2843', '#5b3044', '#6d3945', '#7d4348'),
    mid: inks('#33203d', '#3b2442', '#432947'),
    deep: inks('#1f1733', '#2c1f3c', '#24182f'),
  },
  // Old Hollow stands in its own breath and has gone green from it.
  green: {
    face: inks('#383a44', '#48483f', '#5f5a45', '#7c6d4c'),
    mid: inks('#262a3c', '#2d323f', '#363b42'),
    deep: inks('#1b1d34', '#26293b', '#1f2136'),
  },
  // Big Aunt is red, and warm to the hand.
  red: {
    face: inks('#5d2a40', '#743843', '#8b4648', '#a4574d'),
    mid: inks('#40203f', '#4b2744', '#572f46'),
    deep: inks('#261633', '#35203d', '#2c1a36'),
  },
  // The Fork is pale, and marked across instead of upwards.
  pale: {
    face: inks('#6f5a70', '#8a7180', '#a98b8c', '#c8a898'),
    mid: inks('#4b3d5c', '#584765', '#66526d'),
    deep: inks('#2b2442', '#3a3050', '#322a49'),
  },
}
/** Which bark grows at a column of the land. */
export const barkAt = (c) =>
  c >= 43 && c < 63 ? 'green' : c >= 92 && c < 120 ? 'red' : c >= 130 && c < 150 ? 'pale' : 'old'

/** The scars of a pale trunk: lines across it, and where a branch was, a dark brow over a dark drop. */
function scar(x, y) {
  const [i, j] = [Math.floor(x / 58), Math.floor((y + 30 * (Math.floor(x / 58) % 2)) / 74)]
  if (speck(i, j, 56) < 0.3) {
    const u = x - (i + 0.35 + 0.3 * speck(i, j, 45)) * 58
    const v = y + 30 * (i % 2) - (j + 0.5) * 74
    if (Math.abs(u) < 15 && Math.abs(v + 9 - u * u * 0.05) < 1.6) return true
    if (u * u * 0.8 + v * v < 26) return true
  }
  const [m, n] = [Math.floor(x / 23 + 0.7 * speck(Math.floor(y / 7), 46)), Math.floor(y / 7)]
  if (speck(m, n, 47) > 0.2) return false
  const w = x - (m + 0.5) * 23 + 12 * speck(m, n, 48)
  return ((y % 7) + 7) % 7 < 2 && Math.abs(w) < 3 + 6 * speck(m, n, 49)
}

function bark() {
  const [cream, peach, rust, wood] = inks('#fff3bb', '#ffcc87', '#c57351', '#9f514b')
  const moss = inks('#dcd58c', '#a9b05c', '#6f8f56', '#44704f', '#2f5148')
  return {
    soft: true,
    deep: '#1f1733',
    stones: null,
    tone(x, y, up, down, across) {
      const lying = x > limb.left && y > limb.top && y < limb.bottom
      const lip = up + 1.6 * drift(x * 0.13, 3, 6) - (speck(x, 7) < 0.3 ? 1 : 0)
      if (lying && lip < 14) {
        if (up === 0 && speck(x, 2) < 0.2) return cream
        return moss[lip < 1.6 ? 0 : lip < 4 ? 1 : lip < 7 ? 2 : lip < 10.5 ? 3 : 4]
      }
      if (up < 1) return speck(x >> 2, 9) < 0.25 ? cream : peach
      if (up < 3) return rust
      if (up < 5) return wood
      const c = (x - xOf(0)) / 16
      // The root with the shelves in it belongs to nobody any more.
      const own = lying || (c > 90 && y >= limb.bottom) ? 'old' : barkAt(c)
      const {
        face,
        mid,
        deep: [deep, vein, groove],
      } = kinds[own]
      const [u, v] = lying ? [y * 1.5, x * 0.7] : [x, y]
      const ring = own === 'pale' ? 99 : knot(x, y)
      const bend = 6 * Math.sin(v * 0.019 + u * 0.004) + 2.4 * Math.sin(v * 0.057 + 1)
      const n = ring < 30 ? drift(ring * 0.3, 1, 15) : drift((u + bend) * 0.24, v * 0.017, 15)
      // A ride cuts ways the maps know nothing of; their edges get a rim of bare wood.
      const inside = depth(x, y)
      const cut = Math.min(down, across)
      if (cut < 2 && inside > 8) return cut ? wood : rust
      const edge = Math.min(inside, cut) + 7 * (n - 0.5)
      if (own === 'pale') {
        const mark = scar(x, y)
        // It peels: thin, and across.
        const peel = drift(x * 0.035 + 2 * speck(Math.floor(y / 9), 57), Math.floor(y / 3) * 0.21, 58)
        if (edge < 13)
          return mark
            ? mid[0]
            : face[Math.max(0, Math.min(3, Math.floor(5.4 - edge * 0.2 - peel * 2.6)))]
        const inward = edge + 22 * (peel - 0.5)
        if (inward < 40) return mark ? deep : mid[inward < 17 ? 2 : inward < 28 ? 1 : 0]
        return mark ? vein : deep
      }
      if (n < 0.2) return edge < 30 ? groove : deep
      if (edge < 9) return face[Math.min(3, Math.floor(n * 4.6))]
      if (edge < 24) return mid[Math.min(2, Math.floor(n * 3.4))]
      if (ring < 26) return Math.floor(ring / 3.4) % 2 ? vein : deep
      return n > 0.72 ? vein : deep
    },
  }
}

/** What the Hill lies on: rows, each over the next, and every one has a quill. */
export function scale(x, y) {
  const row = Math.floor(y / 15)
  const u = ((((x + (row % 2) * 13) % 26) + 26) % 26) - 13
  const v = y - row * 15
  const rim = 14 - u * u * 0.075
  if (Math.abs(v - rim) < 0.9) return '#47304c'
  if (v > rim) return '#271d38'
  return Math.abs(u) < 1 && v > 3 ? '#38284a' : '#2d2140'
}

/** The Hill. Grass on top; what it lies on is laid in rows, each over the next, and every one has a quill. */
function meadow() {
  const grass = earth({
    floor: ['#e4dc92', '#b9c46a', '#8fae62', '#4d7a56', '#2c4a45'],
    floorDepths: [2, 5, 10, 17, 25],
    roof: ['#8d5a5a', '#5a3b4d', '#3a2a44'],
    roofDepths: [2, 6, 13],
    side: ['#8fae62', '#4d7a56', '#2c4a45'],
    sideDepths: [2, 6, 12],
    deep: '#271d38',
    joint: '#4d7a56',
    every: 9,
    fleck: '#fff3bb',
    stones: null,
  })
  const deep = tint('#271d38')
  const scales = new Map(['#271d38', '#2d2140', '#47304c', '#38284a'].map((one) => [one, tint(one)]))
  return {
    ...grass,
    tone(x, y, up, down, across) {
      const own = grass.tone(x, y, up, down, across)
      if (own !== deep) return own
      return scales.get(scale(x, y))
    },
  }
}

/** A crown from inside and out: shelves of leaves that carry light on their upper edge. */
function leaves() {
  const lit = inks('#ffe59a', '#b9c46a', '#6fa05c', '#3a7a55', '#23564a', '#173a3b', '#122c35')
  return {
    soft: true,
    deep: '#122c35',
    stones: null,
    tone(x, y, up) {
      const row = Math.floor(y / 11)
      const shift = speck(row, 5, 51) * 24
      const n = Math.floor((x + shift) / 24)
      const u = x + shift - n * 24 - 12
      const v = y - row * 11
      const bow = 7 - Math.sqrt(Math.max(0, 144 - u * u)) * 0.55
      const edge = Math.min(up, depth(x, y)) + 5 * drift(x * 0.09, y * 0.09, 55)
      let tone = edge < 6 ? 2 : edge < 17 ? 3 : edge < 34 ? 4 : 5
      if (speck(n, row, 52) < 0.3) tone++
      if (v < bow) tone++
      else if (v < bow + 1.6 && speck(x >> 1, y, 53) < 0.7) tone -= edge < 30 ? 1 : 0
      if (up < 1 && speck(x >> 1, 3, 54) < 0.6) tone = 0
      else if (up < 3) tone = 1
      return lit[Math.max(0, Math.min(6, tone))]
    },
  }
}

/** What falls down in the end: soft, orange, and lying every way. */
function needles() {
  const heap = earth({
    floor: ['#ffcc87', '#e59a55', '#b5633f', '#7a3f45', '#55303f'],
    floorDepths: [2, 5, 11, 19, 27],
    roof: ['#7a3f45', '#55303f', '#3b2438'],
    side: ['#b5633f', '#7a3f45', '#3b2438'],
    deep: '#2f1d33',
    joint: '#e59a55',
    every: 7,
    stones: null,
  })
  const [deep, one, two] = inks('#2f1d33', '#46293a', '#5b3340')
  return {
    ...heap,
    tone(x, y, up, down, across) {
      const own = heap.tone(x, y, up, down, across)
      if (own !== deep) return own
      // Straws of a dozen pixels in small bundles, thinner the deeper they lie.
      const [i, j] = [Math.floor(x / 14), Math.floor(y / 9)]
      const lean = speck(i, j, 61) * 1.6 - 0.8
      const at = (y - j * 9 - 4.5 - (x - i * 14 - 7) * lean * 0.6) | 0
      if (at || speck(i, j, 62) > 0.62 - up * 0.004) return own
      return speck(i, j, 63) < 0.4 ? two : one
    },
  }
}

export const materials = {
  1: bark(),
  // The station and the houses.
  2: timber({
    face: '#703a48',
    light: '#a45658',
    rim: '#ffcc87',
    gap: '#2a1c33',
    dark: '#573046',
    nail: '#ffcc87',
    deep: '#1f1733',
  }),
  // Twigs, laid across each other for years. The branches themselves are painted in growth.js.
  3: timber({
    face: '#4c2f40',
    light: '#6d4147',
    rim: '#ffcc87',
    gap: '#2a1c33',
    dark: '#3b2438',
    nail: '#4c2f40',
    deep: '#1f1733',
    board: 5,
  }),
  4: meadow(),
  5: leaves(),
  6: needles(),
}
