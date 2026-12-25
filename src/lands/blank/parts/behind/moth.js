// The Moth. It is the mark of the paper, and as long as nobody watches it for long it is nothing else. Now and
// then it leaves its place and goes round behind the high windows, slower than anything, and then the mark is
// missing, on both sides of the sheet. A lantern held up for a while draws it as well: it comes and sits down
// at the fold, where there is a window most people walk past.
//
// All places are those of the back. In front one sees the same, the other way round.
import { across, down, fold, house, picture, sheet, stamp } from '../../look/places.js'
import { moth, reach } from '../../look/watermark.js'
import { tall, wide } from '../windows/shutters.js'
import { everywhere } from '../everywhere.js'

const spot = (col, row) => ({ x: across(col), y: down(row) })
const home = spot(78, 26)
const round = [home, spot(62, 22), spot(48, 12), spot(39, 21), spot(53, 30), home]
const fire = [home, spot(92, 23), spot(97.2, 17), spot(97.2, 10.5)]
const pace = 58
const [first, every, rests] = [70, 180, 10]
/** So long a lantern has to be up, and so long it takes the Moth to make up its mind. */
const drawn = { held: 4, after: 2 }
const mirror = (x) => 2 * fold - x

// The way through all points without a corner, with a dot every few pixels.
function smooth(points) {
  const list = []
  for (let i = 0; i + 1 < points.length; i++) {
    const [b, c] = [points[i], points[i + 1]]
    const [a, e] = [points[i - 1] ?? b, points[i + 2] ?? c]
    for (let n = 0; n < 24; n++) {
      const u = n / 24
      const at = (k) =>
        0.5 *
        (2 * b[k] +
          (c[k] - a[k]) * u +
          (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u +
          (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u ** 3)
      list.push({ x: at('x'), y: at('y') })
    }
  }
  list.push(points.at(-1))
  let far = 0
  return list.map((p, n) => {
    if (n) far += Math.hypot(p.x - list[n - 1].x, p.y - list[n - 1].y)
    return { ...p, far }
  })
}
const ways = { round: smooth(round), fire: smooth(fire), back: smooth([...fire].reverse()) }

function along(way, far) {
  const n = Math.max(
    1,
    way.findIndex((p) => p.far >= far),
  )
  const [a, b] = [way[n - 1], way[n]]
  const u = b.far > a.far ? (far - a.far) / (b.far - a.far) : 1
  return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }
}

function leave(it, w, name) {
  Object.assign(it, { way: ways[name], name, far: 0, beat: 0 })
  w.noise('behind:cloth', it.px, it.py, { volume: 0.7, pitch: 0.5 })
}

function fly(it, w, dt) {
  const long = it.way.at(-1).far
  // It gathers speed for a while and comes to rest as slowly.
  const ends = Math.min(it.far, long - it.far)
  it.far = Math.min(long, it.far + pace * Math.min(1, 0.22 + ends / 110) * dt)
  const beats = Math.floor(it.beat)
  it.beat += dt / 1.9
  if (Math.floor(it.beat) !== beats) w.noise('behind:wings', it.px, it.py, { volume: 0.35, pitch: 0.35 })
  const { x, y } = along(it.way, it.far)
  Object.assign(it, { px: x, py: y })
  if (it.far < long) return
  if (it.name === 'fire') Object.assign(it, { way: null, rests })
  else Object.assign(it, { way: null, waits: every })
}

// Near the fold there is little room between the window and the edge: it comes in with narrow wings.
const room = ({ px, py }) => Math.min(1, 0.3 + Math.hypot(px - fire.at(-1).x, py - fire.at(-1).y) / 260)

const near = (it, h) =>
  h &&
  Math.min(Math.abs(h.x - it.px), Math.abs(mirror(h.x) - it.px)) < 360 &&
  Math.abs(h.y - it.py) < 260

/** How far its wings are open now. */
function spread(it, w) {
  const most = room(it)
  if (w.reduced) return most
  if (it.way) return most * (0.66 + 0.34 * Math.cos(it.beat * Math.PI * 2))
  if (it.rests) return most * (0.86 + 0.14 * Math.cos(it.rests * 1.6))
  // Whoever stays with it long enough sees that it only holds still, and now and then tries its wings.
  const calm = it.land.state.idle - 8
  if (!(calm >= 0) || !near(it, w.hero)) return 1
  const turn = calm % 13
  return turn < 5 ? 1 - 0.36 * Math.sin((turn / 5) * Math.PI) ** 2 : 1
}

const kind = {
  always: true,
  start(it) {
    Object.assign(it, { px: home.x, py: home.y, way: null, name: '', far: 0, beat: 0 })
    Object.assign(it, { rests: 0, waits: first, asked: 0 })
    it.land.state.moth = it
  },
  step(it, w, dt) {
    const h = w.hero
    const { land } = it
    if (it.way) return fly(it, w, dt)
    if (it.rests) {
      it.rests = Math.max(0, it.rests - dt)
      if (!it.rests) leave(it, w, 'back')
      return
    }
    if (!h || h.x < land.left || h.x > land.right || h.y > land.bottom) return
    // Once called it comes, though the light has long been let down again.
    if ((land.state.cloak?.held ?? 0) > drawn.held && !it.asked) it.asked = drawn.after
    it.waits -= dt
    if (it.asked) {
      it.asked = Math.max(0, it.asked - dt)
      if (!it.asked) leave(it, w, 'fire')
    } else if (it.waits <= 0) leave(it, w, 'round')
  },
}

export const theMoth = { kind, ...everywhere, id: 'moth' }

// With reduced motion it is in three places one after the other, and in none of them does it move.
function shown(it, w) {
  if (!w.reduced || !it.way) return { x: it.px, y: it.py }
  const long = it.way.at(-1).far
  return along(it.way, (Math.floor((it.far / long) * 2.99) / 2) * long)
}

/** @param {any} ctx @param {number[]} box @param {() => void} draw */
function within(ctx, [left, top, right, bottom], draw) {
  if (right <= left || bottom <= top) return
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, right - left, bottom - top)
  ctx.clip()
  draw()
  ctx.restore()
}

// What lies on the sheet hides it in front: the other paper, the Stamp, the roof.
const covers = [
  [across(picture.left), down(picture.top), across(picture.right), down(picture.bottom)],
  [across(stamp.left), down(stamp.top), across(stamp.right), down(stamp.bottom)],
  [across(house.left), down(house.ridge), across(house.right), down(house.eaves)],
]
/** @type {(box: number[], x: number, y: number) => boolean} */
const meets = ([l, t, r, b], x, y) =>
  x + reach.aside > l && x - reach.aside < r && y + reach.under > t && y - reach.above < b

/** The mark itself, wherever it is now, on the paper and below everything that lies on it. */
export function paintMoth({ ctx }, { land, w, ox, oy, W, H }) {
  const it = land.state.moth
  if (!it) return
  const { x, y } = shown(it, w)
  if (y + reach.under < oy || y - reach.above > oy + H) return
  const open = spread(it, w)
  const [end, floor] = [across(sheet.right), oy + H]
  if (x + reach.aside > ox && x - reach.aside < ox + W)
    within(ctx, [across(30), oy, fold - 11, floor], () => moth(ctx, 'back', x, y, open))
  const u = mirror(x)
  if (u + reach.aside < ox || u - reach.aside > ox + W) return
  const [l, t, r, b] = covers.find((one) => meets(one, u, y)) ?? [end, oy, end, floor]
  for (const free of [
    [fold, oy, l, floor],
    [r, oy, end, floor],
    [Math.max(l, fold), oy, r, t],
    [Math.max(l, fold), b, r, floor],
  ])
    within(ctx, free, () => moth(ctx, 'front', u, y, open))
}

/** Its wing before the light of the windows it passes behind. */
export function paintWing({ ctx }, { land, w, ox, oy, W, H }) {
  const it = land.state.moth
  if (!it || (!it.way && !it.rests)) return
  const { x, y } = shown(it, w)
  const open = spread(it, w)
  for (const pane of land.state.panes?.values() ?? []) {
    const box = [pane.x - wide / 2, pane.y - tall, pane.x + wide / 2, pane.y]
    if (!meets(box, x, y) || box[2] < ox || box[0] > ox + W || box[3] < oy || box[1] > oy + H) continue
    ctx.globalAlpha = 0.66
    within(ctx, box, () => moth(ctx, 'dark', x, y, open))
    ctx.globalAlpha = 1
  }
}
