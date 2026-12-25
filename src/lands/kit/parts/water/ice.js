import { half, shiftY, stature } from '../../body.js'
import { shove } from '../../boxes.js'
import { size } from '../../tiles.js'
import { ink } from '../../../../art/brush.js'
import { openings } from '../../paint/openings.js'
import { speck } from '../../paint/raster.js'

// Ice grows over the surface square by square, from both banks to the middle, and goes the other way.
// It holds from above only, so nobody is ever caught below it: whoever comes up under it is lifted out
// onto it, a little at a time.
const R = Math.round
const thick = 8
// It lies level with the bank, a little above the water it was.
const over = 3
const rising = 1.5
const frost = ['#e4f1ea', '#a9d3d8', '#68b3bf']

const topOfIce = (it) => R(it.level) - over

// The open squares along the surface, and how far each lies from its nearest bank.
function squares(it, w) {
  const known = new Set(it.sheet?.filter((one) => one.hard).map((one) => one.left))
  const y = R(it.level)
  it.sheet = []
  for (const pool of it.pools) {
    if (pool.top !== y) continue
    let run = []
    const close = () => {
      for (const [n, left] of run.entries())
        it.sheet.push({ left, rank: Math.min(n, run.length - 1 - n), hard: known.has(left) })
      run = []
    }
    for (let x = pool.left; x < pool.right; x += size) {
      const open = [3, 12].some((u) => !w.plane.filled(x + u, y - 1, y + 5))
      if (open) run.push(x)
      else close()
    }
    close()
  }
  it.widest = Math.max(0, ...it.sheet.map((one) => one.rank))
  it.sheetAt = y
}

// Neighbours that are frozen hold together as one.
function join(it) {
  const top = topOfIce(it)
  it.floes = []
  for (const { left, hard } of it.sheet) {
    if (!hard) continue
    const last = it.floes.at(-1)
    if (last?.right === left) last.right += size
    else it.floes.push({ left, right: left + size, top, bottom: top + thick, ledge: true })
  }
}

const above = (list, left, right) => list.some((one) => one.left < right && one.left + size > left)

// Moves whoever is in the way up a little. Answers which squares still have somebody in them.
function raise(it, w, wanted) {
  const top = topOfIce(it)
  const busy = []
  const h = w.hero
  const deep = h.y - top
  if (!h.ride && !h.turned && deep > 0 && deep < stature + over && inside(it, h.x)) {
    if (above(wanted, h.x - half, h.x + half)) {
      shiftY(w, h, -Math.min(rising, deep))
      h.vy = 0
      if (h.y > top) busy.push([h.x - half, h.x + half])
      else splinter(w, h.x, top)
    }
  }
  for (const one of w.awake) {
    if (one === w.carried || !('wet' in one) || one.gone) continue
    const under = one.y - top
    if (under <= 0 || under >= one.h + over || !inside(it, one.x)) continue
    const [left, right] = [one.x - one.w / 2, one.x + one.w / 2]
    if (!above(wanted, left, right)) continue
    shove(w, one, 0, -Math.min(rising, under))
    one.vy = 0
    if (one.y > top) busy.push([left, right])
  }
  return busy
}
const inside = (it, x) => x >= it.frame.left && x < it.frame.right

const splinter = (w, x, y) =>
  w.puff({ x, y, vy: -46, spread: 30, wide: 9, count: 7, gravity: 300, life: 0.4, colors: frost })

/** Whether it is cold, and what that does to the surface. */
export function freeze(it, w, dt) {
  const cold = w.meets(it, it.ice)
  if (!cold && !it.cold) return
  if (it.sheetAt !== R(it.level)) {
    carry(it, w, R(it.level) - it.sheetAt)
    squares(it, w)
    join(it)
  }
  const before = it.cold
  it.cold = Math.max(0, Math.min(1, it.cold + (cold ? dt : -dt) / it.freezes))
  const reach = it.cold * (it.widest + 1)
  const wanted = it.sheet.filter((one) => reach > one.rank)
  const busy = wanted.length ? raise(it, w, wanted) : []
  let changed = false
  for (const one of it.sheet) {
    const hard =
      reach > one.rank &&
      (one.hard || !busy.some(([left, right]) => one.left < right && one.left + size > left))
    if (hard === one.hard) continue
    one.hard = hard
    changed = true
    if (!w.reduced && speck(one.left, 1) > 0.4) splinter(w, one.left + size / 2, topOfIce(it))
  }
  if (changed) join(it)
  // Both take as long as the ice does, and are heard when it begins to grow or to melt.
  if (cold ? !before : before === 1)
    w.noise(cold ? 'freeze' : 'thaw', w.hero.x, it.level, { duration: Math.min(3, it.freezes) })
}

// The surface went up or down with the ice on it.
function carry(it, w, dy) {
  if (!dy) return
  if (w.hero.ground === it) shiftY(w, w.hero, dy)
  for (const one of w.awake) {
    if (one.under !== it) continue
    shove(w, one, 0, dy)
    one.seatY = one.y - R(it.y)
  }
}

/** The ice as it is when the land is raised, without anybody near. */
export function frozen(it, w) {
  it.cold = w.meets(it, it.ice) ? 1 : 0
  it.sheet = null
  it.floes = []
  squares(it, w)
  for (const one of it.sheet) one.hard = !!it.cold
  join(it)
}

// White on top, blue where it is thick, cut into blocks that do not quite match.
export function paintIce(it, b, w) {
  for (const floe of it.floes)
    openings(w, floe, (left, top, right, bottom) => {
      const band = (color, x, y, wide, tall) => {
        const [from, to] = [Math.max(left, x), Math.min(right, x + wide)]
        if (from < to && floe.top + y >= top && floe.top + y + tall <= bottom)
          b.d(color, from, floe.top + y, to - from, tall)
      }
      band(ink, left, thick - 1, right - left, 1)
      for (let x = floe.left; x < floe.right; x += size) {
        if (x >= right || x + size <= left) continue
        const n = speck(x, 7)
        band(n > 0.5 ? '#68b3bf' : '#5aa3b4', x, 1, size, 6)
        band('#a9d3d8', x, 1, size, n > 0.3 ? 3 : 2)
        band('#e4f1ea', x, 0, size, 1)
        band('#e4f1ea', x + 2 + Math.round(n * 6), 2, 3 + Math.round(n * 3), 1)
        band('#2f7f97', x + size - 1, 2, 1, 5)
      }
    })
}
