// The land raised in a world of its own, and short questions about its squares.
import { lands as places } from '../../../src/lands/places.js'
import { size, colOf, rowOf, leftOf, topOf } from '../../../src/lands/kit/tiles.js'
import { holds as wets } from '../../../src/lands/kit/world/water.js'
import { solid, ledge, water, climb, thorn } from '../../../src/lands/kit/tiles.js'
import { passages } from '../agreed.mjs'
import { plansOf } from '../read.mjs'
import { poseOf } from '../poses.mjs'
import { outside } from '../world.mjs'

/** The land raised beside its neighbours and the old road, and short questions about its squares. */
export function survey(def, others, tell) {
  const w = outside()
  const { begin } = w
  let land
  let last = null
  w.begin = (it) => begin((last = it))
  try {
    land = w.raise(def)
  } catch (error) {
    const text = 'cannot be raised: ' + error.message
    if (last?.land.id !== def.id) tell.room('raise', true, null, 0, 0, text)
    else tell.thing('raise', true, last, text + ' (at the thing ' + last.name + ')')
    return null
  }
  w.begin = begin
  if (!land.sheet) return null
  for (const { def: other } of others) {
    if (!other.rooms || !touches(land, plansOf(other))) continue
    // A broken neighbour is reported when it is checked itself.
    try {
      w.raise(other)
    } catch {}
  }
  const { cols, rows, bits, lean, owner } = land.sheet
  const { col0, row0 } = land
  const inside = (c, r) => c >= 0 && c < cols && r >= 0 && r < rows
  // Where something falls or rides on through what lies between two lands, the way counts as open.
  const ways = passages.filter(({ lands }) => lands.includes(def.id) && lands.includes(null))
  const goesOn = (px, py) =>
    ways.some(({ lands: [first], x, floor, y, from, to }) => {
      const back = first === null ? size : 0
      if (x === undefined) return py === y - back && px >= from && px < to
      return px === x - back && py < floor && py >= floor - 4 * size
    })
  const beyond = (c, r) => (goesOn(leftOf(c), topOf(r)) ? 0 : w.plane.bitsAt(c, r))
  const at = (c, r) => (inside(c, r) ? bits[r * cols + c] : beyond(col0 + c, row0 + r))
  const firm = (c, r) => (at(c, r) & solid) > 0 || (inside(c, r) && lean[r * cols + c] !== 0)
  const open = (c, r) => !firm(c, r)
  // What is solid now may be open on another page: the old one, through the handheld, or one that comes later.
  const further = [...land.pages.values()].filter((page) => page.name !== 'now')
  const passable = (c, r) =>
    open(c, r) ||
    (inside(c, r) &&
      further.some(({ bits, lean }) => !(bits[r * cols + c] & solid) && !lean[r * cols + c]))
  const is = (c, r, bit) => (at(c, r) & bit) > 0
  const bolted = squaresOf(land)
  // How everything is at the beginning. What has no kind is reported by its name, not here.
  const poses = new Map(land.things.filter((it) => it.kind).map((it) => [it, poseOf(w, it)]))
  const pools = [...poses.values()].flatMap((pose) => pose.pools)
  const flooded = (c, r) => pools.some((pool) => wets(pool, leftOf(col0 + c) + 8, topOf(row0 + r) + 8))
  return {
    w,
    land,
    cols,
    rows,
    owner,
    inside,
    at,
    firm,
    open,
    passable,
    is,
    poses,
    /** Water that belongs to a thing and may rise and fall. */
    flooded,
    // Room for her head, and something under her feet.
    stands: (c, r) =>
      open(c, r) && open(c, r - 1) && !is(c, r, thorn) && (firm(c, r + 1) || is(c, r + 1, ledge)),
    holds: (c, r) => inside(c, r) && (is(c, r, water | climb) || flooded(c, r)),
    // Doors and gates sit firmly in the wall around them.
    fixed: (c, r) => bolted.has(c + ',' + r),
    near: (c, r, reach = 2) =>
      land.things.filter(
        (it) =>
          Math.abs(colOf(it.homeX) - col0 - c) <= reach + it.w / size / 2 &&
          Math.abs(rowOf(it.homeY - 1) - row0 - r) <= reach + it.h / size,
      ),
    roomOf: (c, r) => (inside(c, r) ? owner[r * cols + c] : -1),
  }
}

// The squares that doors, gates and hatches fill while they are shut.
function squaresOf(land) {
  const list = new Set()
  for (const it of land.things) {
    if (!it.kind?.box || it.kind.grab || it.kind.carry || it.path) continue
    const c1 = colOf(it.homeX + it.w / 2 - 1)
    for (let c = colOf(it.homeX - it.w / 2); c <= c1; c++)
      for (let y = it.homeY - 1; y > it.homeY - it.h; y -= size)
        list.add(c - land.col0 + ',' + (rowOf(y) - land.row0))
  }
  return list
}

const touches = (land, plans) =>
  plans.some(
    (p) =>
      leftOf(p.col) <= land.right &&
      leftOf(p.col + p.cols) >= land.left &&
      topOf(p.row) <= land.bottom &&
      topOf(p.row + p.rows) >= land.top,
  )

/** Something in it that she could use, stand on, push or hold on to. */
export const helpful = ({ kind = {} }) => !!(kind.use || kind.box || kind.push || kind.hold)

/** Cuts a row of squares into runs that belong together. */
export function runs(length, key) {
  const list = []
  for (let n = 0; n < length; n++) {
    const k = key(n)
    if (k === null || k === false) continue
    const last = list.at(-1)
    if (last && last.end === n && last.key === k) last.end++
    else list.push({ key: k, start: n, end: n + 1 })
  }
  return list
}

/** The land in places.js that a square belongs to, counted in the land that is checked. */
export const placeAt = (land, c, r) => {
  const x = leftOf(land.col0 + c) + 8
  const y = topOf(land.row0 + r) + 8
  return places.find((one) => x >= one.left && x < one.right && y >= one.top && y < one.bottom)
}

/** Squares that hang together, as lists of [column, row]. `linked(from, to)` may keep two apart. */
export function clumps({ cols, rows, inside }, isPart, linked = () => true) {
  const seen = new Uint8Array(cols * rows)
  const list = []
  for (let first = 0; first < seen.length; first++) {
    const start = [first % cols, Math.floor(first / cols)]
    if (seen[first] || !isPart(...start)) continue
    seen[first] = 1
    const clump = [start]
    for (const spot of clump)
      for (const next of around(...spot)) {
        const i = next[1] * cols + next[0]
        if (!inside(...next) || seen[i] || !isPart(...next) || !linked(spot, next)) continue
        seen[i] = 1
        clump.push(next)
      }
    list.push(clump)
  }
  return list
}
export const around = (c, r) => [
  [c - 1, r],
  [c + 1, r],
  [c, r - 1],
  [c, r + 1],
]
