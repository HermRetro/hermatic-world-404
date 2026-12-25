import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { done } from '../../kit/parts/finds/done.js'

// Four drawings that are one evening. A dotted line goes from ring to ring and turns warm where both ends are
// there. Once all four are, the kettle boils and somebody looks at the empty chair; and when she sits down on it,
// lights go on along the street, one window after the other, still only drawn.
const R = Math.round
const [pale, glowing] = ['#6fa4d8', '#ffcc87']
// How long she has to sit, and from one window to the next.
const settles = 0.9
const next = 0.42

const has = (it, w, name) => w.on(it.land, name)
const some = (it, name) => it.land.things.find((one) => one.name === name)

// Somebody looks up and says what there is to say now, although she has been here all the time. Never into the
// middle of what is being said already.
function remark(it, w, host) {
  if (!it.news || w.line || host.telling || host.gone) return
  it.news = false
  host.close = false
  host.greeted = -1
}

// On the floor before the chair she climbs onto it, and turns to the table.
function seated(it, w) {
  const { hero: h } = w
  if (!has(it, w, it.chair.name) || !(h.sit > 0.2)) return false
  const [x, y] = [it.x + it.chair.x, it.y - it.chair.high]
  // Whoever sits down behind it slides on: the ring that made it hangs there.
  if (h.x < x - 18 || h.x > x + 40 || h.y > it.y + 1 || h.y < y - 1) return false
  if (h.y > y) {
    h.y = y
    w.noise('creak', x, y, { soft: true })
  }
  h.x += Math.max(-1.5, Math.min(1.5, x - h.x))
  h.dir = -1
  return true
}

/** Which windows are lit: those nearest to the lamp first. */
const lit = (it, w) => (w.kept(it) ? Math.floor((w.time - it.since) / next) : 0)

const kind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.all = it.here = it.news = false
    it.sat = 0
    it.since = w.kept(it) ? -99 : 0
    it.shone = w.kept(it) ? it.windows.length : 0
    it.readyAt = -9
  },
  step(it, w, dt) {
    const host = some(it, it.host.name)
    // What the bottle has filled is for good, and somebody made for good gets up.
    w.set(it.land, 'stays', it.land.kept.good.includes(it.host.drawing))
    const here = has(it, w, it.host.drawing)
    if (here && !it.here && w.time > 0.1) {
      host.inked = w.time
      it.news = true
    }
    it.here = here
    const all = it.rings.every(({ name }) => has(it, w, name))
    if (all && !it.all) {
      it.readyAt = w.time
      w.noise('kettle', it.x + it.spout[0], it.y + it.spout[1])
      if (!w.kept(it)) it.news = true
    }
    it.all = all
    it.sat = seated(it, w) ? it.sat + dt : 0
    // Across the table one is heard: E is for the next words.
    host.reach = host.telling ? 110 : undefined
    if (all && it.sat > settles && !w.kept(it)) {
      it.since = w.time + 0.6
      done(w, it, { x: w.hero.x, y: w.hero.y - 16 })
      it.news = true
      // She has sat down: that need not be finished.
      if (w.line?.it === host) w.line.until = Math.min(w.line.until, w.time + 0.6)
    }
    remark(it, w, host)
    const now = Math.min(it.windows.length, lit(it, w))
    if (now > it.shone) w.noise('lamp', ...it.windows[now - 1].middle, { soft: true })
    it.shone = Math.max(it.shone, now)
  },
  light(it, w) {
    if (!has(it, w, it.lamp.name)) return null
    return { x: it.x + it.lamp.x, y: it.y + it.lamp.y, radius: w.kept(it) ? 120 : 90 }
  },
  paint(it, b, w, t) {
    for (const [n, { corner, size }] of it.windows.entries()) if (n < it.shone) window(b, corner, size)
    for (let n = 1; n < it.rings.length; n++) thread(it, b, w, it.rings[n - 1], it.rings[n])
    if (!has(it, w, it.lamp.name)) return
    const [x, y] = [it.x + it.lamp.x, it.y + it.lamp.y]
    emit(b.ctx, x, y, w.kept(it) ? 120 : 90, warm, w.kept(it) ? 1 : 0.8)
    emit(b.ctx, x, y + 58, 46, warm, 0.5)
  },
  over(it, b, w, t) {
    if (has(it, w, 'table')) steam(it, b, w, t)
  },
}

// A lit window that is still a drawing: warm lines, and light put in by hand, stroke beside stroke.
function window(b, [x, y], [wide, high]) {
  for (let v = 2; v < high; v++)
    for (let u = 1; u < wide; u++) if ((u + v) % 4 === 0) b.d('#c57351', x + u, y + v)
  for (const v of [0, high]) b.d(glowing, x, y + v, wide + 1, 1)
  for (const u of [0, wide >> 1, wide]) b.d(glowing, x + u, y, 1, high)
  emit(b.ctx, x + wide / 2, y + high / 2, 30, warm, 0.35)
}

function thread(it, b, w, from, to) {
  const both = has(it, w, from.name) && has(it, w, to.name)
  const [x0, y0, x1, y1] = [it.x + from.x, it.y + from.y, it.x + to.x, it.y + to.y]
  const long = Math.hypot(x1 - x0, y1 - y0)
  const slack = Math.min(16, long * 0.16)
  for (let n = 9; n < long - 7; n += 5) {
    const u = n / long
    b.d(
      both ? glowing : pale,
      R(x0 + (x1 - x0) * u),
      R(y0 + (y1 - y0) * u + slack * 4 * u * (1 - u)),
      2,
      1,
    )
  }
}

// It is always about to boil, and once the evening is complete it does.
function steam(it, b, w, t) {
  const [x, y] = [it.x + it.spout[0], it.y + it.spout[1]]
  const many = it.all ? 6 : 1
  for (let n = 0; n < many; n++) {
    const u = w.reduced ? (n + 0.6) / many : (t * (it.all ? 0.5 : 0.22) + n / many) % 1
    if (!it.all && u > 0.55) continue
    const sway = R(Math.sin(u * 7 + n) * 3 * u)
    const size = u < 0.3 ? 2 : u < 0.75 ? 4 : 3
    b.d(u < 0.5 ? '#a9cdf0' : '#6fa4d8', x + sway, y - R(u * 26), size, 2)
  }
}

/**
 * - `rings` `[{ name, x, y }]` the signals of the drawings from left to right, and where their rings are in
 *   pixels from its foot
 * - `lamp` the signal of the lamp and the middle of its light, `chair` that of the chair, `x` and how `high` its seat is
 * - `host` who looks up, by `name` and by the signal of the `drawing`. The signal `stays` is on while that is there for good
 * - `spout` where steam comes from
 * - `windows` column and row of the corners, nearest first; `pane` how large one is, in squares
 */
export const evening = ({ windows, pane: [wide, high], ...more }) => ({
  ...more,
  windows: windows.map(([x, y]) => ({
    corner: [R(x), R(y)],
    size: [R(wide * 16), R(high * 16)],
    middle: [x + wide * 8, y + high * 8],
  })),
  free: true,
  kind,
})
