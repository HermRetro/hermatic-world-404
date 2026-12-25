import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { bare, signAt } from '../look/inside.js'
import { materials } from '../look/ground.js'
import { left, top, xOf, yOf } from '../squares.js'

// Where the maps of the land end a tree does not. A hem goes on with whatever lies along the edge for a stride or
// two and gives it an outline: rounded bark with the evening on it, leaves in clumps, roots under what is held up in
// the air. Only a picture: it lies where nobody can stand.
const R = Math.round
const stuffOf = { '@': 5, '+': 6 }
const shades = ['#1f1935', '#291f3b', '#322540']
const hex = (tone) =>
  '#' + [tone, tone >> 8, tone >> 16].map((one) => (one & 255).toString(16).padStart(2, '0')).join('')

/** How far bark, leaves or needles reach past the edge at a place, in pixels. */
function reach(stuff, along, grow) {
  if (stuff !== 5)
    return grow * (0.45 + 0.9 * drift(along * 0.021, 4, 71)) + 5 * drift(along * 0.13, 5, 72)
  // Clumps of leaves, large ones and small ones.
  const bump = (wide, seed) => {
    const u = (((along / wide + speck(seed, 73)) % 1) + 1) % 1
    return Math.sqrt(1 - (2 * u - 1) ** 2)
  }
  return grow * (0.45 + 0.5 * drift(along * 0.024, 4, 71)) + 9 * bump(34, 1) + 4 * bump(15, 2)
}

/** Whether the maps have something to say about a place. */
const mapped = (x, y) => {
  const [c, r] = [(x - left) >> 4, (y - top) >> 4]
  // Between the limbs of the lowest row there is as much air as below them.
  const under = c >= 120 && r === 59 && signAt(c, r) === ':'
  return c >= 0 && r >= 0 && c < 200 && r < 80 && !bare(c, r) && !under
}
// The hem lies over the last pixels of the land, so that no light comes through between them.
const lap = [[2, 0], [-2, 0], [0, 2], [0, -2]] // prettier-ignore

/** What hangs from below: roots, each thinner the longer it is, with moss on them. */
function roots(b, x, y, seed) {
  const long = 14 + R(speck(seed, 74) ** 2 * 54)
  const lean = speck(seed, 75) - 0.5
  for (let v = -8; v < long; v++) {
    const u = x + lean * v * 0.7 + 3 * Math.sin(v * 0.09 + seed)
    const wide = Math.max(1, R(5 * (1 - v / long)))
    b.d(ink, u - 1, y + v, wide + 2)
    b.d('#4c2843', u, y + v, wide)
    if (wide > 2) b.d('#7d4348', u, y + v, 1)
  }
}

/**
 * The hem of one straight piece of the edge, `[column, row, columns, rows]` of what lies behind it, cut into windows
 * of a screen or less. `grow` says how far it reaches at most, `under` that it lies
 * below, `hung` that roots hang from it, and `bore` where a way goes through it: from which column to which where it
 * begins, and how far it leans for every pixel down.
 */
export function hem(
  name,
  [c, r, cols, rows],
  { grow = 26, under = false, hung = false, bore = null } = {},
) {
  const box = { x0: xOf(c), y0: yOf(r), x1: xOf(c + cols), y1: yOf(r + rows) }
  const upright = rows > cols
  const room = hung ? 96 : 64
  const step = 20
  const pieces = []
  for (let n = 0; n * step < (upright ? rows : cols); n++) {
    const from = [upright ? c : c + n * step, upright ? r + n * step : r]
    const last = (n + 1) * step >= (upright ? rows : cols)
    const [x0, y0] = [
      xOf(from[0]) - (upright || !n ? room : 0),
      yOf(from[1]) - (upright && n ? 0 : room),
    ]
    const x1 = upright || last ? box.x1 + room : xOf(from[0] + step)
    const y1 = upright && !last ? yOf(from[1] + step) : box.y1 + room
    // A thing is in sight as long as its foot is.
    const foot = upright ? Math.min(r + rows, from[1] + step) - 1 : r + rows - 1
    pieces.push({ from: [from[0], foot], x0, y0, wide: x1 - x0, high: y1 - y0 })
  }

  /** How deep a place lies inside the outline; below 0 it is outside. */
  function depthOf(x, y, stuff) {
    const [dx, dy] = [Math.max(box.x0 - x, 0, x - box.x1 + 1), Math.max(box.y0 - y, 0, y - box.y1 + 1)]
    return reach(stuff, x + y, grow) - Math.hypot(dx, dy)
  }

  /** Which tone of the dark behind the way a place has, or none beside it. */
  function inBore(x, y) {
    if (!bore) return null
    const [from, to, lean] = bore
    const [u, v] = [x - (y - box.y1) * lean, xOf(to)]
    if (u < xOf(from) || u >= v) return null
    if (u < xOf(from) + 2) return '#a45658'
    return shades[Math.floor(3 * drift(x * 0.09, 4, 77))]
  }

  function paint(b, { x0, y0, wide, high }) {
    if (hung)
      for (let x = Math.max(x0, box.x0); x < Math.min(x0 + wide, box.x1); x += 11)
        if (speck(x, 76) < 0.6 && !inBore(x, box.y1 + grow))
          roots(b, x - x0, box.y1 - y0 + reach(1, x + box.y1, grow), x)
    for (let v = 0; v < high; v++) {
      let [last, from] = [toneAt(x0, y0 + v), 0]
      for (let u = 1; u <= wide; u++) {
        const tone = u < wide ? toneAt(x0 + u, y0 + v) : null
        if (tone === last && u < wide) continue
        if (last) b.d(last, from, v, u - from, 1)
        ;[last, from] = [tone, u]
      }
    }
  }

  function toneAt(x, y) {
    if ((under && y < box.y0) || lap.every(([u, v]) => mapped(x + u, y + v))) return null
    const [i, j] = [(x - left) >> 4, (y - top) >> 4]
    const [near, far] = [Math.max(c, Math.min(c + cols - 1, i)), Math.max(r, Math.min(r + rows - 1, j))]
    const stuff = stuffOf[signAt(near, far)] ?? 1
    const deep = depthOf(x, y, stuff)
    if (deep < 0) return null
    if (deep < 1) return ink
    const dark = y >= box.y1 - 4 && inBore(x, y)
    if (dark) return dark
    const d = Math.floor(deep - 1)
    const above = y < box.y0
    if (stuff !== 1) return hex(materials[stuff].tone(x, y, above ? d : 99, above ? 99 : d, 99))
    // The evening comes from the left and from above.
    if (above && d < 3) return d ? '#c57351' : '#ffcc87'
    if (x < box.x0 && d < 6) return ['#ffcc87', '#d48a59', '#d48a59', '#9f514b', '#9f514b', '#7d4348'][d]
    if (x >= box.x1 && d < 5) return ['#24182f', '#2f1d3a', '#2f1d3a', '#41234b', '#41234b'][d]
    return hex(materials[1].tone(x, y, 99, 99, d + 2))
  }

  return pieces.map((piece, n) => {
    const draw = still(piece.wide, piece.high, (b) => paint(b, piece))
    const kind = {
      // The rope of whoever goes through hangs before it.
      layer: bore ? -7 : -4,
      paint(it, b, w) {
        const middle = piece.x0 + piece.wide / 2
        // Where another land begins right below, it is its rock that goes on.
        const below = under && w.plane.landAt(middle, box.y1 + 8)
        if (!below || below === it.land) draw(b.ctx, middle, piece.y0 + piece.high)
      },
    }
    const [col, row] = piece.from
    return at(Math.min(199, col), Math.min(79, row), {
      kind,
      id: 'hem-' + name + '-' + n,
      free: true,
      w: 640,
      h: 320,
    })
  })
}

/** The outer edge of the whole land. The hoist, the old shaft and the ropeway keep their ways free. */
export const hems = [
  hem('first', [199, 9, 1, 50]),
  hem('last', [0, 7, 1, 72]),
  hem('lost', [119, 60, 1, 19]),
  // The crowns bulge, so they begin a little further in.
  hem('loft', [23, 0, 18, 1], { grow: 44 }),
  hem('dawn', [189, 0, 11, 9], { grow: 40 }),
  hem('needles', [0, 79, 47, 1], { under: true }),
  hem('root', [57, 79, 63, 1], { under: true }),
  hem('limb', [174, 59, 26, 1], { under: true, hung: true }),
  hem('foot', [130, 59, 18, 1], { under: true, hung: true }),
  // Row 59 is open under the hoist, so this one begins higher.
  hem('shaft', [161, 58, 13, 1], { under: true, hung: true, bore: [166.6, 172.3, -0.33] }),
  hem('stump', [157, 59, 3, 1], { under: true, hung: true }),
].flat()
