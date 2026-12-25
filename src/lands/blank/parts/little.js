// Whoever carries the other lantern. After the Round, when she sits on the sill, the far light comes along
// behind the windows and walks out on her own line: a small cloak, a small lantern. It stops, lifts the light,
// and goes back. From then on it hangs its things on the second hook, and while she wears hers it walks eight
// squares behind her. It is one head smaller than she is. Nobody ever sees a face.
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { across, down } from '../look/places.js'
import { hooks } from '../look/post.js'
import { everywhere } from './everywhere.js'
import { level, opposite, rising } from './line/strokes.js'

/** The foot of the post with the second hook. */
const post = { x: across(95) + size / 2, y: down(37) }
/** Pixels a second, and how far one step of it carries. */
const pace = 62
const stride = 15
/** From where it comes and how near: it stops eight squares and more from the sill. */
const [far, comes] = [62, 34]
const waits = { still: 1.6, lifted: 3.2, all: 6 }
/** So far behind her it walks, in pixels of her way, and so finely the way is remembered. */
const [behind, grain] = [8 * size, 4]
const remembers = 900

const black = '#05070f'
const chalk = '#e9e4d4'
const fold = '#222848'

const rows = [
  '...kkkk...',
  '..kkkkkk..',
  '..kddddk..',
  '..kddddk..',
  '..kkddkk..',
  '...kkkk...',
  '..kkkkkk..',
  '.kkkkkkkk.',
  '.kkkckkkk.',
  '.kkkckkkk.',
  '.kkckkkkk.',
  '.kkckkckk.',
  'kkkckkckkk',
  'kkckkkckkk',
  'kkckkkkckk',
  'kkkkkkkckk',
]
const tones = { k: black, d: '#0b0f22', c: fold }

/** The small cloak. `feet` 0 stands, 1 and 2 are the two halves of a step; without feet it hangs. */
function drawing(feet) {
  return still(16, 24, ({ d }) => {
    const top = feet === null ? 3 : 4
    const each = (paint) =>
      rows.forEach((row, v) => [...row].forEach((one, u) => one !== '.' && paint(one, u + 3, v + top)))
    const legs =
      feet === null
        ? []
        : [
            [6, 9],
            [4, 11],
            [7, 8],
          ][feet]
    for (const u of legs) d(chalk, u - 1, top + 15, 3, 5)
    each((one, u, v) => {
      d(chalk, u - 1, v, 3, 1)
      d(chalk, u, v - 1, 1, 3)
    })
    each((one, u, v) => d(tones[one], u, v, 1, 1))
    for (const u of legs) d(black, u, top + 16, 1, 3)
  })
}
const poses = [0, 1, 2].map(drawing)
const hung = drawing(null)

function lamp(b, x, y, power, flicker) {
  b.d(chalk, x - 3, y, 7, 9)
  b.d(black, x - 2, y - 2, 5, 2)
  b.d('#2a1f33', x - 2, y + 1, 5, 7)
  b.d('#ed965b', x - 1, y + 3, 3, 4)
  b.d('#ffcc87', x - 1, y + 4, 3, 2)
  b.d('#fff3bb', x, y + 3 + flicker, 1, 3 - flicker)
  emit(b.ctx, x, y + 5, 74, '#ffcc87', power)
}

/** The way out over her own strokes, from the far end to where it stops: whichever line reaches furthest. */
export function wayOut(line) {
  let best = []
  for (const row of [36, 37, 40]) {
    const list = [[across(comes), down(row)]]
    for (let [col, r] = [comes, row]; col < far; col++) {
      const front = opposite(col)
      // What rises to the right in front falls to the right here.
      if (line.has(front, r, level)) list.push([across(col + 1), down(r)])
      else if (line.has(front, r - 1, 4)) list.push([across(col + 1), down(--r)])
      else if (line.has(front, r, rising)) list.push([across(col + 1), down(++r)])
      else break
    }
    if (list.length > best.length) best = list
  }
  return best
}

/** @returns {[number, number]} */
const along = (way, far) => {
  const n = Math.max(0, Math.min(way.length - 1, far / size))
  const [a, b] = [way[Math.floor(n)], way[Math.ceil(n)]]
  const u = n % 1
  return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]
}

// ---- the visit

const ready = (it, w, h) =>
  w.on(it.land, 'round') && !w.on(it.land, 'came') && h.sit > 1.5 && h.x < across(30) && !h.old

function visit(it, w, dt) {
  const { visit: v } = it
  const long = (v.way.length - 1) * size
  const was = v.at
  v.at += dt
  const go = long / pace
  const left = long - v.at * pace
  if (v.at < go) return move(it, w, along(v.way, left), -1, dt)
  if (was < go) {
    // It has stood before her: that has happened, whatever she does now.
    w.set(it.land, 'came', true, true)
    w.noise('settle', it.px, it.py, { volume: 0.4 })
  }
  const since = v.at - go
  it.lift = since > waits.still && since < waits.still + waits.lifted
  if (since < waits.all) return void (it.step = 0)
  const back = (since - waits.all) * pace
  move(it, w, along(v.way, back), 1, dt)
  if (back > long) Object.assign(it, { visit: null, there: false })
}

function move(it, w, [x, y], way, dt) {
  const before = Math.floor((it.went ?? 0) / stride)
  it.went = (it.went ?? 0) + Math.abs(x - it.px || pace * dt)
  Object.assign(it, { there: true, px: x, py: y, way, step: 1 + (Math.floor(it.went / 8) % 2) })
  if (Math.floor(it.went / stride) !== before)
    w.noise('footfall', x, y, { volume: 0.35, size: 0.6, pitch: 1.35 })
}

// ---- behind her

function follow(it, w, dt) {
  const h = w.hero
  const { cloak } = it.land.state
  if (!w.on(it.land, 'came') || !cloak?.on) {
    Object.assign(it, { trail: [], there: false, lift: false })
    return
  }
  const { trail } = it
  const last = trail.at(-1)
  if (!last || Math.hypot(h.x - last.x, h.y - last.y) >= grain) {
    const near = (one) => one && Math.hypot(h.x - one.x, h.y - one.y) < grain
    // Where she turns back it steps back as well, and is never nearer.
    if (near(trail.at(-2))) trail.pop()
    else {
      const went = last ? last.went + Math.hypot(h.x - last.x, h.y - last.y) : 0
      trail.push({ x: Math.round(h.x), y: Math.round(h.y), went, stands: !!h.ground })
    }
    if (trail.length > remembers) trail.shift()
  }
  let n = trail.findLastIndex((one) => trail.at(-1).went - one.went >= behind)
  // It never stops in the air. Then it waits a little further back, where it stood last.
  while (n > 0 && !trail[n].stands && h.ground && Math.abs(h.vx) < 1) n--
  const place = trail[n]
  if (!place) return void (it.there = false)
  if (!it.there) Object.assign(it, { px: place.x, py: place.y })
  it.lift = cloak.held > 0.6
  if (place.x === it.px && place.y === it.py) {
    it.rested += dt
    if (it.rested > 0.12) it.step = 0
    it.there = true
    return
  }
  it.rested = 0
  move(it, w, [place.x, place.y], place.x === it.px ? it.way : Math.sign(place.x - it.px), dt)
}

const kind = {
  always: true,
  layer: 3,
  start(it) {
    Object.assign(it, { visit: null, trail: [], there: false, px: post.x, py: post.y, way: -1, step: 0 })
    Object.assign(it, { lift: false, rested: 0, went: 0 })
    it.land.state.little = it
  },
  step(it, w, dt) {
    const h = w.hero
    if (!h) return
    if (!it.visit && ready(it, w, h)) {
      const way = wayOut(it.land.state.line)
      if (way.length > 6) it.visit = { way, at: 0 }
    }
    if (it.visit) visit(it, w, dt)
    else follow(it, w, dt)
  },
  light(it, w) {
    if (it.there) return { x: it.px, y: it.py - 12, radius: 74 }
    return w.on(it.land, 'came') && !it.visit
      ? { x: post.x + hooks.small[0], y: post.y - 8, radius: 60 }
      : null
  },
  // Itself, or what hangs on the second hook as long as nobody has it on. Drawn as she is, after the dark, or
  // it would be lost before a lit window.
  near(it, b, w, t) {
    const beat = !w.reduced && Math.sin(t * 4.3) > 0.2 ? 1 : 0
    if (it.there) {
      const [x, y] = [Math.round(it.px), Math.round(it.py)]
      poses[it.step](b.ctx, x + 0.5, y + 1)
      const [u, v] = it.lift ? [it.way * 7, -31] : [it.way * 9, -14]
      if (it.lift)
        for (let n = 0; n < 6; n++) b.d(black, x + it.way * (4 + (n >> 1)), y - 14 - n * 2, 2, 2)
      lamp(b, x + u, y + v, it.lift ? 1.1 : 0.8, beat)
    } else if (w.on(it.land, 'came') && !it.visit) {
      const [x, y] = [post.x + hooks.small[0], post.y + hooks.small[1]]
      hung(b.ctx, x + 1, y + 21)
      lamp(b, x - 8, y + 11, 0.5, beat)
    }
  },
}

export const little = (more) => ({ kind, ...everywhere, ...more })
