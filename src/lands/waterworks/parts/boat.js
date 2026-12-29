import { ink, cream } from '../../../art/brush.js'
import { fits, footingAt, stature } from '../../kit/body.js'
import { boundsOf, drawing, filled, pixelsOf } from '../../kit/parts/instruments/line.js'
import { floorUnder, slide } from '../../kit/parts/movers/machinery.js'
import { size } from '../../kit/tiles.js'
import { levelOf } from './house.js'

// The boat somebody has drawn. As soon as it is real it belongs to the Nave: it lies where the water lies, goes up
// and down with it, and is back at its mooring when nobody looks.
const R = Math.round
const half = 32
const draught = 7
const deck = 10
const fastest = 92
const wood = '#a85c50'
const drops = ['#a5f3ee', '#5fb7c6']

const upright = [
  [[-36, -18], [-31, -8], [-21, 0], [21, 0], [31, -8], [36, -18], [-36, -18]], // prettier-ignore
  [[-32, -11], [32, -11]], // prettier-ignore
  [[-28, -5], [28, -5]], // prettier-ignore
]
const over = upright.map((line) => line.map(([x, y]) => [x, -18 - y]))
/** The lines it is drawn with, seen from under its keel, and where the ink goes in. */
export const hull = { lines: upright, ring: [-36, -18] }

const pictures = [upright, over].map((lines) => ({
  lines,
  ...boundsOf(lines),
  draw: drawing(lines, pixelsOf(lines, lines[0][0])),
}))

// What its keel would come to rest on, and where to it slips if that is only a corner.
function bedOf(it, w) {
  const under = [-half, 0, half].map((u) => floorUnder(w, it.x + u, it.y - 24, 40) ?? Infinity)
  const y = Math.min(...under)
  const [left, middle, right] = under.map((one) => one - y < size)
  return { y, slips: middle || left === right ? 0 : left ? 1 : -1 }
}

const clamp = (v, low, high) => Math.max(low, Math.min(high, v))
const open = (w, x, y) => [-half, half].every((u) => !w.plane.filled(R(x + u), R(y) - 17, R(y) - 1))

function splash(it, w, count = 14) {
  w.noise('splash', it.x, it.y)
  w.puff({
    x: it.x,
    y: it.y - 6,
    vy: -90,
    wide: half,
    spread: 40,
    count,
    life: 0.7,
    gravity: 320,
    colors: drops,
  })
}

function row(it, w) {
  return (h, input, dt) => {
    const way = Number(!!input.right) - Number(!!input.left)
    if (input.jump && fits(w, h, R(h.x), R(h.y) - 2, stature)) {
      leave(it, h)
      h.vy = -300
      h.buffer = h.coyote = 0
      return
    }
    if (input.drop || it.over || it.dry || !fits(w, h, R(h.x), R(h.y))) {
      leave(it, h)
      h.ground = footingAt(w, h, R(h.x), R(h.y))
      return
    }
    if (way) h.dir = way
    // It is heavy: slow to begin, and glides on for long.
    const pull = (way ? 90 : 26) * dt
    it.v += clamp(way * fastest - it.v, -pull, pull)
    if (way && w.time - it.pulled > 0.9) {
      it.pulled = w.time
      w.noise('paddle', it.x, it.y)
      w.puff({
        x: it.x - way * half,
        y: it.y - 6,
        vx: -way * 30,
        vy: -20,
        count: 4,
        life: 0.5,
        colors: drops,
      })
    }
    h.sit = way || Math.abs(it.v) > 30 ? 0 : (h.sit ?? 0) + dt
    h.vx = it.v
    h.vy = 0
  }
}

function leave(it, h) {
  h.hold = null
  h.low = false
  h.sit = 0
  h.x = R(h.x)
}

function board(it, w, h) {
  h.hold = { kind: 'boat', stance: 'sit', step: row(it, w), of: it }
  h.swimming = h.gliding = h.aloft = false
  h.ground = null
  h.low = true
  h.vx = h.vy = 0
  seat(it, h)
  w.noise('wood', it.x, it.y)
}
const seat = (it, h) => {
  h.x = R(it.x)
  h.y = R(it.y) - deck
}

function drift(it,w,h,tool) {
  const sign = Math.sign(h.x-it.x) || -h.dir
  it.v=sign*(tool==='bobbin'?fastest*1.5:-fastest)
  w.noise('lap',it.x,it.y)
  return 'operate'
}

const kind = {
  acceptsTool: (it,w)=>!it.dry && !it.over && !it.high && w.hero.hold?.of!==it,
  touchedBy:{bobbin:drift,umbrella:drift},
  returns: true,
  reach: 26,
  layer: 1,
  start(it, w) {
    const line = it.land.things.find((one) => one.becomes === it.name)
    // Only a moment ago it was a drawing. It is real wherever that hangs, and what is real has weight.
    const fresh = line.real && w.time - line.poured < 2
    it.x = fresh ? line.home.x : it.homeX
    it.vy = it.v = 0
    it.over = false
    it.turned = it.pulled = it.shy = -9
    it.high = fresh
    it.was = it.land.kept.n
    const level = levelOf(it.land, 'n') + draught
    it.y = it.homeY
    it.y = fresh ? line.home.y : Math.min(level, bedOf(it, w).y)
    it.dry = it.y < level - 2
  },
  prompt(it, w) {
    if (w.hero.hold) return null
    if (it.over) return 'Knock'
    return it.dry || it.high ? null : 'Row'
  },
  use(it, w) {
    if (it.over) {
      it.shy = w.time
      w.call('knock', it.x, it.y, it, 160)
      return 'locked'
    }
    board(it, w, w.hero)
    return 'operate'
  },
  box: (it) => ({ left: it.x - half + 2, right: it.x + half - 2, top: it.y - (it.over ? 18 : deck), bottom: it.y, ledge: true }), // prettier-ignore
  step(it, w, dt) {
    const h = w.hero
    const level = levelOf(it.land, 'n') + draught
    const bed = bedOf(it, w)
    const goal = Math.min(level, bed.y)
    const mine = h.hold?.of === it
    const put = (x, y) => {
      if (mine || !slide(w, it, x, y)) [it.x, it.y] = [x, y]
    }
    if (it.high) {
      it.vy += 700 * dt
      put(it.x, Math.min(goal, it.y + it.vy * dt))
      if (it.y >= goal) land(it, w, level)
    } else {
      const rise = clamp(goal - it.y, -60 * dt, 90 * dt)
      if (rise > 0 || open(w, it.x, it.y + rise)) put(it.x, it.y + rise)
      // Under a ledge it works its way out sideways.
      else put(it.x + Math.sign(it.homeX - it.x) * 40 * dt, it.y)
    }
    it.dry = bed.y < level - 2 && it.y >= bed.y - 1
    if (it.dry && bed.slips && open(w, it.x + bed.slips, it.y)) put(it.x + bed.slips * 50 * dt, it.y)
    if (it.land.kept.n > it.was && it.over && !it.dry) right(it, w)
    if (it.land.kept.n < it.was) it.was = it.land.kept.n
    if (!mine) it.v *= Math.max(0, 1 - dt * 1.5)
    if (it.v && !it.dry) {
      const x = it.x + it.v * dt
      if (open(w, x + Math.sign(it.v) * 4, it.y)) put(x, it.y)
      else it.v = Math.abs(it.v) > 30 ? -it.v * 0.3 : 0
    }
    if (mine) seat(it, h)
  },
  paint(it, b, w, t) {
    const x = R(it.x)
    const rocks = it.dry || it.high || w.reduced ? 0 : R(Math.sin(t * 1.9) * 1.2)
    const y = R(it.y) + rocks
    // It turns over by its side: for a moment only an edge of it is to be seen.
    const u = (w.time - it.turned) / 0.5
    if (u < 1 && !w.reduced) {
      const flat = Math.max(3, R(18 * Math.abs(1 - 2 * u)))
      b.d(ink, x - 34, y - flat - 1, 68, flat + 2)
      b.d('#a85c50', x - 33, y - flat, 66, flat)
      b.d('#ed965b', x - 33, y - flat, 66, 1)
      return
    }
    const picture = pictures[it.over ? 1 : 0]
    filled(b, x, y, picture.lines, wood, picture.top, picture.bottom)
    if (!it.over) {
      b.d('#7a4348', x - 28, y - 9, 56, 3)
      b.d('#ed965b', x - 31, y - 16, 62, 2)
    } else for (const v of [-12, -7]) b.d('#7a4348', x - 30, y + v, 60, 1)
    picture.draw(b.ctx, x, y)
    if (it.over) tenants(it, b, w, x, y)
  },
  // She sits in it, not on it.
  near(it, b, w) {
    if (w.hero.hold?.of !== it) return
    const [x, y] = [R(it.x), R(it.y)]
    filled(b, x, y, upright, wood, -9, 0)
    b.d('#7a4348', x - 28, y - 9, 56, 3)
    b.d(cream, x - 31, y - 11, 62, 1)
  },
}

function land(it, w, level) {
  it.high = false
  it.vy = 0
  const deep = it.y >= level - 2
  it.over = it.land.kept.n < 2
  it.was = it.land.kept.n
  if (it.over) it.turned = w.time
  if (deep) splash(it, w)
  else w.call('thud', it.x, it.y, it, 240)
}
function right(it, w) {
  it.over = false
  it.turned = w.time
  it.was = it.land.kept.n
  splash(it, w, 20)
  w.noise('creak', it.x, it.y)
}

// Two crabs have moved in before it has stopped rocking. Knocked at, they are not at home.
function tenants(it, b, w, x, y) {
  if (w.time - it.turned < 1.2 || w.time - it.shy < 2.5) return
  for (const [u, late] of [
    [-17, 0],
    [12, 1.7],
  ]) {
    const up = w.reduced || Math.sin(w.time * 1.3 + late) > -0.4 ? 0 : 2
    b.d(ink, x + u - 1, y - 5 + up, 9, 5)
    b.d('#d8654d', x + u, y - 4 + up, 7, 4)
    for (const v of [1, 4])
      (b.d(cream, x + u + v, y - 7 + up, 2, 2), b.d(ink, x + u + v + 1, y - 7 + up, 1, 1))
  }
}

/** Its square is its mooring in the Nave. An `outline` that becomes it lets it out of the drawing. */
export const drawnBoat = (more = {}) => ({ kind, w: 2 * half, h: 18, ...more })
