import { drift, speck, tint } from '../../kit/paint/raster.js'
import { col, mod, row } from './place.js'

// What lies between the sheets of the pile, deep enough that nobody takes it for a way: older drawings, a clip,
// a pencil somebody missed. And places where the pile itself has not been filled in yet.
const { abs, floor, hypot, max, min, sin } = Math
const inks = (...all) => all.map((one) => tint(one))

const old = inks('#1a2a55', '#223765', '#33558c', '#426ba3')
const [face, ruled, line, rim] = old
const shadow = tint('#0c1128')
const [lead, wood, tip] = inks('#2e2340', '#4a2c44', '#6d3945')
const metal = tint('#6a4250')

const [wide, tall] = [150, 88]
const near = (a, b) => abs(a - b) < 0.75

// Each begun once, in pixels from the middle of its sheet.
const begun = [
  // A house, still without a door.
  (u, v) =>
    (abs(u) < 17 && near(v, 16)) ||
    (near(abs(u), 16.5) && v > -4 && v < 16) ||
    (v < -3 && near(v, abs(u) * 0.8 - 18)) ||
    (abs(u + 6) < 4 && abs(v - 5) < 4 && (abs(u + 6) > 3 || abs(v - 5) > 3)),
  // Steps that lead up to the edge of the paper.
  (u, v) => {
    const n = floor((u + 27) / 9)
    if (n < 0 || n > 5) return false
    return near(v, 14 - n * 6) || (near(mod(u + 27, 9), 0.5) && v <= 20 - n * 6 && v >= 14 - n * 6)
  },
  // Round and round.
  (u, v) => {
    const far = hypot(u, v)
    return near(far, 8) || near(far, 15) || (near(far, 21) && mod(floor(u + v), 7) < 4)
  },
  // A fish, or a leaf.
  (u, v) =>
    (abs(u) < 22 && near(abs(v), 9 * Math.cos(u / 14.2))) ||
    (u >= 22 && u < 31 && near(abs(v), (u - 22) * 0.9)) ||
    hypot(u + 12, v + 2) < 1.6,
  // A bridge.
  (u, v) =>
    (abs(u) < 32 && near(v, -6 + (u * u) / 170)) ||
    (abs(u) < 32 && v > -6 + (u * u) / 170 && v < 14 && near(mod(u, 13), 1)) ||
    (abs(u) < 34 && near(v, 14)),
]

// Middle and half size of what is only drawn so far, in columns and rows.
const blank = [
  [72, 11.5, 8, 4.4],
  [27, 14, 7, 3.6],
  [152, 50, 9, 5.2],
  [187, 44.5, 8, 6.5],
  [171, 54, 10, 3.4],
  [80, 41.5, 7, 3.2],
  [31, 38.5, 9, 4.6],
  [120, 40.4, 6, 3],
].map(([c, r, w, h]) => [col(c), row(r), w * 16, h * 16])

// Under the ramp only corners of a sheet would show.
const bare = [...blank, [col(142), row(50), 60, 40]]

/** What is filed at a place, or null. `inside` is how many pixels of paper there are around it. */
export function filed(x, y, inside) {
  if (inside < 27) return null
  const j = floor(y / tall)
  const push = mod(j, 2) * 70
  const i = floor((x + push) / wide)
  const what = speck(i, j, 91)
  if (what > 0.74) return null
  const [cx, cy] = [(i + 0.5) * wide - push, (j + 0.5) * tall]
  if (bare.some(([a, b, rx, ry]) => hypot((cx - a) / (rx + 50), (cy - b) / (ry + 30)) < 1)) return null
  const u0 = x + push - (i + 0.5) * wide - (speck(i, j, 92) - 0.5) * 34
  const lean = (speck(i, j, 93) - 0.5) * 0.36
  const v0 = y - (j + 0.5) * tall - (speck(i, j, 94) - 0.5) * 14
  const [u, v] = [floor(u0 + v0 * lean), floor(v0 - u0 * lean)]
  if (what > 0.62) return stub(u, v)
  if (what > 0.52) return clip(u, v)
  const [w, h] = [36 + floor(speck(i, j, 95) * 10), 25 + floor(speck(i, j, 96) * 5)]
  // It is seen where the sheets over it have been torn away.
  if (abs(u) > w || abs(v) > h) return abs(u - 3) <= w && abs(v - 3) <= h ? shadow : null
  if (drift(x * 0.06, y * 0.08, 97) < 0.2 + 0.5 * max(0, abs(u) / w - 0.72)) return null
  // One corner has been folded over.
  const corner = w - u + (h + v)
  if (corner < 15) return corner > 13 ? rim : null
  if (v === -h || u === -w) return rim
  if (begun[mod(i + 2 * j, begun.length)](u, v)) return line
  return mod(u, 12) === 0 || mod(v, 12) === 0 ? ruled : face
}

function stub(u, v) {
  if (abs(v) > 5 || abs(u) > 34) return abs(v - 2) <= 5 && abs(u - 2) <= 34 ? shadow : null
  if (u > 22 && abs(v) > (34 - u) * 0.45) return null
  if (u > 29) return lead
  if (u > 22) return tip
  if (u < -28) return metal
  return v < -2 ? tip : v > 2 ? lead : wood
}

function clip(u, v) {
  // Bent once and once more.
  const loop = (long, r) => near(hypot(max(0, abs(u) - long), v), r)
  return (loop(15, 8) && u < 18) || (loop(11, 5) && u > -13) ? metal : null
}

const paper = inks('#152550', '#172a5a')
const plan = inks('#24457a', '#2f5c98', '#477fbd')

/** Ground whose colour has not been put in yet: hatched, with the line it is meant to have, or null. */
export function unfilled(x, y, inside) {
  if (inside < 15) return null
  let best = 0
  for (const [cx, cy, rx, ry] of blank) {
    if (abs(x - cx) > rx + 40 || abs(y - cy) > ry) continue
    // Sheet by sheet the colour gives out.
    const n = floor((y + 2 * sin(x * 0.031)) / 5)
    const u = x - cx + (speck(n, 7, 87) - 0.5) * 66 + (drift(n * 0.3, 4, 88) - 0.5) * 60
    best = max(best, 1 - hypot(u / rx, (y - cy) / ry))
  }
  if (!best) return null
  // The line the ground will have some day, a hand further in.
  if (inside > 21 && inside < 23) return mod(x + y, 16) < 10 ? plan[2] : paper[0]
  if (mod(x, 96) === 0 || mod(y - 4, 96) === 0) return mod(x + y, 9) < 6 ? plan[0] : paper[1]
  const strong = min(1, best * 2.2) * (0.5 + drift(x * 0.02, y * 0.03, 89))
  if (mod(x + y, 9) === 0 && strong > 0.3) return strong > 0.8 ? plan[1] : plan[0]
  return inside < 30 ? paper[1] : paper[0]
}
