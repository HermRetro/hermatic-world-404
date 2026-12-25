// What plan.mjs draws of the things in a land: how large each is, what of it is solid, bends, hangs or is wet,
// where it goes, and which signals lead from one to another.
import { size } from '../../src/lands/kit/tiles.js'
import { poseOf } from './poses.mjs'
import { plansOf } from './read.mjs'
import { wiresOf } from './specs.mjs'
import { body } from './world.mjs'

const night = '#11172f'
const mint = '#86ffdc'
const gold = '#ffd36b'
const block = '#ffa36b'
const water = '#2f86a6'
const rope = '#7fd6a0'
const lines = [mint, gold, '#ff9ecb', '#8fc7ff', '#c9a4ff', block, '#b6e86a', '#f0f0f0']

const letterOf = (it) => /\/([a-zA-Z0-9])(\/|$)/.exec(it.name)?.[1]

function labelOf(it, small) {
  const lettered = it.room && !it.square
  const plan = lettered && plansOf({ ...it.land.def, rooms: [it.room] })[0]
  const sign = plan ? plan.map[it.row - plan.row]?.[it.col - plan.col] : letterOf(it)
  const pages = it.page ? '(' + [it.page].flat().join(' ') + ')' : it.era ? '(' + it.era + ')' : ''
  return [sign, small || /[,/]/.test(it.name) ? '' : it.name, small ? '' : pages]
    .filter(Boolean)
    .join(' ')
}

/** What of the things she can stand on, climb or swim in, under their frames. */
function shape(p, view, it, { boxes, floor, rope: line, pools }) {
  const { scale: s, px, py } = view
  for (const pool of pools) {
    if (pool.ball) {
      const { x, y, r } = pool.ball
      for (let v = -r; v < r; v += size / s) {
        const half = Math.sqrt(r * r - v * v)
        p.d(water, px(x - half), py(y + v), (2 * half * s) / size, 1, 0.7)
      }
    } else {
      const [x, y] = [px(pool.left), py(pool.top)]
      p.d(water, x, y, px(pool.right) - x, py(pool.bottom) - y, 0.7)
      if (pool.under !== undefined) p.d(mint, x, py(pool.under) - 1, px(pool.right) - x, 1)
    }
  }
  for (const b of boxes) {
    const [x, y] = [px(b.left), py(b.top)]
    const high = b.ledge ? Math.max(2, s / 4) : Math.max(2, py(b.bottom) - y)
    p.d(block, x, y, Math.max(2, px(b.right) - x), high, 0.55)
  }
  if (floor)
    for (const [n, y] of floor.heights.entries())
      if (y !== null) p.d(floor.about.side === 'under' ? mint : block, px(floor.left + n), py(y), 1, 2)
  if (line) p.d(rope, px(line[0]) - 1, py(line[1]), 2, py(line[2]) - py(line[1]))
}

/** The line of a ride or a lift, with a mark at every place it stops. */
function route(p, { px, py }, it) {
  if (it.line?.xs) {
    const { xs, ys } = it.line
    for (let n = 1; n < xs.length; n++)
      if (Math.floor(n / 3) % 2) p.line(gold, px(xs[n - 1]), py(ys[n - 1]), px(xs[n]), py(ys[n]), 2)
    for (const { x, y } of [...it.ends, ...(it.halts ?? [])])
      p.frame(gold, px(x) - 3, py(y) - 6, 7, 7, 2)
  } else if (Array.isArray(it.points?.[0]) && it.kind.box) {
    const at = ([x, y]) => [px(it.homeX + x), py(it.homeY - it.h + y)]
    for (let n = 1; n < it.points.length; n++)
      p.line(gold, ...at(it.points[n - 1]), ...at(it.points[n]), 1, 3)
  }
}

const steps = 600

/** Where a thing with a path is in the next ten seconds, a dot for each eighth of one. */
function track(p, { px, py }, w, it) {
  const her = body(it.x, it.y)
  // Carried by nothing: only there so that the things around her are awake.
  her.ride = { land: it.land.id, step: () => null }
  w.hero = her
  for (let n = 0; n < steps; n++) {
    ;[her.x, her.y] = [it.x, it.y]
    w.step(her, {}, 1 / 60)
    if (n % 8 === 0) p.d(gold, px(it.x) - 1, py(it.y - it.h / 2) - 1, 2, 2)
  }
}

/** Everything in a land that was just raised in `w`. */
export function things(p, view, w, land) {
  const { scale: s, px, py } = view
  const own = land.things.filter((it) => !it.fresh)
  for (const it of own) shape(p, view, it, poseOf(w, it))
  for (const it of own) {
    route(p, view, it)
    if (it.window) {
      const [c, r, wide, high] = it.window
      p.frame('#8b7f97', view.x(c), view.y(r), wide * s, high * s)
    }
    const [x, y] = [px(it.x), py(it.y)]
    const [w, h] = [(it.w / size) * s, (it.h / size) * s]
    const color = it.kind.use ? gold : it.kind.box ? block : '#d8d2ff'
    p.frame(color, x - w / 2, y - h, Math.max(3, w), Math.max(3, h))
    p.text(labelOf(it, s < 6), x - 2, y - h - 9, { color, on: night })
  }
  wires(p, view, own)
  // Last, because from here on they are somewhere else.
  for (const it of own) if (it.path && !it.aboard) track(p, view, w, it)
}

// From everything that sets a signal to everything that waits for it.
function wires(p, view, own) {
  const names = new Map()
  const note = (name, side, it) => {
    if (!names.has(name)) names.set(name, { sets: [], waits: [] })
    names.get(name)[side].push([view.px(it.x), view.py(it.y - it.h / 2)])
  }
  for (const it of own) {
    const { sets, waits } = wiresOf(it)
    for (const name of sets) note(name, 'sets', it)
    for (const name of waits) note(name, 'waits', it)
  }
  for (const [n, [name, { sets, waits }]] of [...names].entries()) {
    const color = lines[n % lines.length]
    for (const from of sets)
      for (const to of waits) {
        p.line(color, ...from, ...to, 1, 3)
        p.text(name, (from[0] + to[0]) / 2 - name.length * 3, (from[1] + to[1]) / 2 - 3, {
          color,
          on: night,
        })
      }
  }
}
