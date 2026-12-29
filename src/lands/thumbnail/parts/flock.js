import { block, corner } from '../lattice.js'
import { groundAt } from '../../kit/steer.js'
import { holderOf } from '../../kit/parts/loads/load.js'
import { speck } from '../../kit/paint/raster.js'
import { dot } from './flock-look.js'

// Four blocks graze on the terrace. In the dark nobody can tell what they are, they themselves included, and
// that suits them: they never set a foot into light. If light comes to them they are at once what they are, and
// stay it as long as it lasts.
const size = 16
const R = Math.round
const [west, east] = [171.2, 189]
// Whoever has a hand on the chain of a lamp is not to be trusted.
const wary = 8 * size
const speeds = { graze: 26, shy: 48, flee: 62, sneak: 30 }
const apart = 34
const crouches = 14
// So long it waits for her to turn round once more before it is home.
const patience = 25

const xOf = (col) => corner[0] + col * size
const sharp = (w, x, y) => w.plane.pageAt(x, y) === 'now'

/** The dark ground around the middle of the meadow, from edge to edge. */
function darkness(w, y) {
  // The way between the lamps: nobody has ever seen light there.
  const middle = xOf(178)
  let [left, right] = [middle - block, middle + block]
  while (left > xOf(west) && !sharp(w, left - 20, y - 8)) left -= 8
  while (right < xOf(east) && !sharp(w, right + 20, y - 8)) right += 8
  return [left, right]
}

function meadow(land, w, y) {
  const flock = (land.state.flock ??= { ticks: -1, scare: null })
  if (flock.ticks >= 0 && w.ticks - flock.ticks < 12) return flock
  flock.ticks = w.ticks
  const [left, right] = darkness(w, y)
  Object.assign(flock, { left, right, shyLeft: left, shyRight: right })
  const h = w.hero
  if (Math.abs(h.y - y) > 80) return flock
  for (const lamp of land.things) {
    if (!lamp.herds || lamp.lit || Math.abs(h.x - lamp.x) > wary) continue
    const far = lamp.radius * 1.125 + 24
    if (lamp.x < xOf(178)) flock.shyLeft = Math.min(right, Math.max(left, lamp.x + far))
    else flock.shyRight = Math.max(left, Math.min(right, lamp.x - far))
  }
  return flock
}

// She runs at one of them, and all of them run.
function startle(it, w, flock) {
  const h = w.hero
  const gap = it.x - h.x
  const runs = Math.abs(h.vx) > 110 && h.vx * gap > 0
  if (
    !runs ||
    w.time < flock.scare?.called ||
    Math.abs(gap) > 110 ||
    Math.abs(h.y - it.y) > 60 ||
    h.ground === it
  )
    return
  const way = Math.sign(h.vx)
  if (flock.scare?.way !== way || w.time > flock.scare.until - crouches + 1)
    w.noise('scuttle', it.x, it.y)
  flock.scare = { way, until: w.time + crouches }
}

// A stone block lies in the middle of their meadow. They climb over it, as slowly as one climbs over a table.
const stoneIn = (land) => land.things.find((one) => one.name === 'stone-block')
function footAt(it, w, x) {
  const stone = (it.stone ??= stoneIn(it.land))
  return stone && !w.kept(stone) && Math.abs(x - stone.x) < block - 1 ? it.homeY - block : it.homeY
}

// Where the block was there is a hole now. Nobody jumps over it.
function thisSide(it, w, x) {
  const { stone } = it
  if (!stone || !w.kept(stone)) return x
  return it.x < stone.x ? Math.min(x, stone.x - block) : Math.max(x, stone.x + block)
}

const mates = (it) =>
  it.land.things.filter((one) => one.kind === kind && !one.out && one.mode === 'graze' && !one.away)

/** Where it wants to be. */
function goalOf(it, w, flock) {
  const { scare, left, right, shyLeft, shyRight } = flock
  if (scare && w.time < scare.until) {
    const row = mates(it).sort((a, b) => (a.x - b.x) * scare.way || a.n - b.n)
    const place = (row.length - 1 - row.indexOf(it)) * apart
    it.speed = speeds.flee
    return scare.way < 0 ? Math.min(right, left + place) : Math.max(left, right - place)
  }
  const ridden = w.hero.ground === it
  const [a, b] = ridden ? [left, right] : [shyLeft, shyRight]
  if (!ridden && (it.x < a - 4 || it.x > b + 4)) {
    it.speed = speeds.shy
    return Math.max(a, Math.min(b, it.x)) + (it.n - 1.5) * 6 * (it.x < a ? 1 : -1)
  }
  it.speed = speeds.graze
  // A few steps, a mouthful, a few steps. With somebody on its back it goes and looks for the others.
  const turn = Math.floor(w.time / (ridden ? 9 : 5) + it.n * 0.37)
  if (ridden) return turn % 2 ? right : left
  return a + (b - a) * ((it.n + 0.5 + (speck(turn, it.n, 5) - 0.5) * 1.3) / 4)
}

function graze(it, w, dt) {
  const flock = meadow(it.land, w, it.y)
  startle(it, w, flock)
  const goal = thisSide(it, w, goalOf(it, w, flock))
  const gap = goal - it.to
  const way = Math.abs(gap) < 3 ? 0 : Math.sign(gap)
  it.goes = !!way
  if (!way) return
  it.dir = way
  const next = it.to + way * it.speed * dt
  // Hold a place in line. At lamp edges two can be crowding onto
  // the very last block. Let the leader move first.
  const others = mates(it)
  const space = Math.min(apart, (flock.right - flock.left) / Math.max(1, others.length - 1))
  if (
    others.some((one) => one !== it && (one.to - it.to) * way > 0 && (one.to - next) * way < space - 2)
  ) {
    it.goes = false
    return
  }
  const foot = footAt(it, w, next)
  if (foot !== it.y) {
    if (w.ticks % 4 === 0) w.glide(it, it.x, it.y + Math.sign(foot - it.y) * 4)
    return
  }
  // The first dot of light is the end of the world.
  if (sharp(w, next + way * (size + 2), it.y - 8) && !sharp(w, it.x, it.y - 8))
    return void (it.goes = false)
  it.to = next
  it.gait += it.speed * dt
  const x = R(it.to / 4) * 4
  if (x !== it.x && !w.glide(it, x, it.y)) it.to = it.x
}

// Set down somewhere in the dark. It sits there and is offended. Whenever she turns her back it makes off for
// home a little, and stands as if it had never moved when she looks again. Once she is far away it is home.
function sulk(it, w, dt) {
  const h = w.hero
  const far = Math.abs(it.x - h.x) > 420 || Math.abs(it.y - h.y) > 260
  const seen = !far && (it.x - h.x) * h.dir > 0
  it.alone = seen ? 0 : it.alone + dt
  it.goes = false
  if (h.ground === it) return
  if (it.alone > (far ? 2.5 : patience)) return settle(it)
  if (it.alone > 0.6 && !far) sneak(it, w, dt)
}

/** The highest ground under all its width, up to one block above or below its feet. */
function stepAt(w, x, y) {
  const tops = [-size + 2, 0, size - 2].map((u) => {
    for (let v = y - block - 2; v <= y + block + 2; v += 2)
      if (w.plane.filled(R(x + u), v, v + 1)) return v
    return Infinity
  })
  const top = Math.min(...tops)
  return Math.abs(top - y) <= block ? top : null
}

function sneak(it, w, dt) {
  const way = Math.sign(it.homeX - it.x)
  const next = it.to + way * speeds.sneak * dt
  const foot = stepAt(w, next + way * 4, it.y)
  // It gets over a step of one block and no more, and it does not go into light.
  if (foot === null || sharp(w, next + way * (size + 2), it.y - 8)) return
  it.dir = way
  it.goes = true
  if (foot !== it.y) {
    if (w.ticks % 4 === 0) w.glide(it, it.x, it.y + Math.sign(foot - it.y) * 4)
    return
  }
  it.to = next
  it.gait += speeds.sneak * dt
  const x = R(it.to / 4) * 4
  if (x !== it.x && !w.glide(it, x, it.y)) it.to = it.x
}

function settle(it) {
  it.mode = 'graze'
  it.x = it.to = it.homeX
  it.y = it.homeY
}

/** It has light on it, and is what it is. */
function show(it, w) {
  const y = groundAt(w, it.x, it.y, 28) ?? it.y
  it.out = w.add(it.land, { ...it.is(), x: it.x, y })
  it.shade = 0
  w.noise('glass-chime', it.x, it.y - 16, { note: it.n * 2, volume: 0.7 })
  w.call('pop', it.x, it.y - 16, it.out, 60)
}

function hide(it, w) {
  const { out } = it
  it.x = it.to = R(out.x)
  it.y = groundAt(w, out.x, out.y - 2, 40) ?? R(out.y)
  w.remove(out)
  it.out = null
  it.alone = 0
  const home = it.x > xOf(west) - 8 && it.x < xOf(east) + 8 && Math.abs(it.y - it.homeY) < 40
  it.mode = home ? 'graze' : 'sulk'
  if (home) it.y = footAt(it, w, it.x)
}

// A whistle calls the sheep towards the traveller. A gust sends
// them the other way. They will still never step into light.
function callFrom(it, w, h, tool) {
  const flock = meadow(it.land, w, it.y)
  const way = (Math.sign(h.x - it.x) || -h.dir) * (tool === 'flag' ? 1 : -1)
  flock.scare = { way, until: w.time + crouches, called: w.time + 1.4 }
  w.noise('scuttle', it.x, it.y)
}

const kind = {
  always: true,
  layer: 1,
  sign: { x: 0, y: -8 },
  start(it, w) {
    it.out = null
    it.to = it.x
    it.speed = it.gait = it.shade = it.alone = 0
    it.dir = it.n % 2 ? 1 : -1
    it.mode = 'graze'
    it.tapped = -9
    it.goes = false
    it.away = !w.meets(it)
    it.y = it.homeY
  },
  step(it, w, dt) {
    it.away = !w.meets(it)
    if (it.away) return
    const { out } = it
    if (out?.gone) {
      it.out = null
      return settle(it)
    }
    if (out) {
      const home = w.plane.landAt(out.x, out.y - 6) === it.land
      // In the air nothing turns into a block: it would hang there.
      const lies = groundAt(w, out.x, out.y, 6) !== null
      const dark = home && lies && w.carried !== out && !holderOf(out) && !sharp(w, out.x, out.y - 6)
      it.shade = dark ? it.shade + dt : 0
      if (it.shade > 0.5) hide(it, w)
      return
    }
    if (sharp(w, it.x, it.y - 8)) {
      it.shade += dt
      if (it.shade > 0.12) show(it, w)
      return
    }
    it.shade = 0
    if (it.mode === 'sulk') sulk(it, w, dt)
    else graze(it, w, dt)
  },
  box: (it) =>
    it.away || it.out
      ? null
      : { left: it.x - size, right: it.x + size, top: it.y - block, bottom: it.y, ledge: true },
  reach: 3,
  prompt: (it, w) => (w.carried || it.away || it.out ? null : 'Tap'),
  touchedBy: {
    fork: true,
    flag: callFrom,
    umbrella: callFrom,
  },
  acceptsTool: (it) => !it.out && !it.away,
  // One can hear what one cannot see.
  use(it, w) {
    it.tapped = w.time
    w.noise(it.voice, it.x, it.y - 16)
    return 'operate'
  },
  paint(it, b, w, t) {
    if (!it.away && !it.out) dot(it, b, w, t)
  },
}

/**
 * One of the flock. `n` is its place among the four, `is()` what it turns out to be in light, any thing,
 * `voice` the sound inside of it and `spot` the colour of the one dot by which it differs. Lamps that `herds`
 * are the ones it keeps an eye on.
 *
 * @param {{ id: string, n: number, is: () => any, voice: string, spot: string, when?: string }} options
 */
export const grazer = (options) => ({ kind, w: 32, h: 32, free: true, ...options })
