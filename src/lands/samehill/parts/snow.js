import { speck } from '../../kit/paint/raster.js'
import { seen } from '../../kit/paint/flood.js'
import { east, hillAt, period, sight, west } from '../fold.js'
import { boughs } from './tree.js'
import { heightAt } from '../turf.js'

// Snow on the third hill. It keeps every step anybody takes, also of somebody who came the other way, walked up
// to the tree and did not walk on.
const size = 16
const grain = 4
const R = Math.round
const S = Math.sin
const round = period * size
const tones = { top: '#eef3f2', body: '#bccbd6', shade: '#8ea6cf', step: '#54699c', deep: '#3a4a75' }
// It thins out towards a hill without any.
const thinning = 7 * size
const stretches = [-1, 0, 1]
const [pace, most] = [19, 260]
/** From the foldline to the trunk, in pixels of the ring. */
const [stranger, trunk] = [2 * size, 33.4 * size]

const lineOf = (land, col) => land.left + col * size

function due(land, w, stretch) {
  return hillAt(land, stretch) === 3 && !w.on(land, 'warm') ? 1 : 0
}

/** Which stretch of road can be changed without her seeing it. */
function hidden(land, h, stretch) {
  if (stretch < 0) return h.x - lineOf(land, west) > sight
  if (stretch > 0) return lineOf(land, east) - h.x > sight
  return h.x < lineOf(land, west) - sight || h.x > lineOf(land, east) + sight
}

export function start(it, w) {
  const { land } = it
  Object.assign(it, { prints: [], last: null, foot: 0, climbed: 0, alone: 0, shaken: 0 })
  it.deep = stretches.map((stretch) => due(land, w, stretch))
}

/** How deep it lies at `x`, 0 to 1. */
export function depthAt(it, x) {
  const { land, deep } = it
  const [a, b] = [lineOf(land, west), lineOf(land, east)]
  const n = x < a ? 0 : x < b ? 1 : 2
  const own = deep[n]
  if (!own) return 0
  let u = 1
  if (n > 0 && deep[n - 1] < own) u = Math.min(u, (x - (n === 1 ? a : b)) / thinning)
  if (n < 2 && deep[n + 1] < own) u = Math.min(u, ((n === 0 ? a : b) - x) / thinning)
  return own * Math.max(0, Math.min(1, u))
}

export function step(it, w, dt) {
  const { land, deep } = it
  const { folded } = land.state
  if (folded) {
    const before = [...deep]
    for (const n of [0, 1, 2]) deep[n] = before[n - folded] ?? due(land, w, n - 1)
  }
  for (const n of [0, 1, 2]) {
    const goal = due(land, w, n - 1)
    if (deep[n] === goal) continue
    if (hidden(land, w.hero, n - 1)) deep[n] = goal
    // Where she stands it falls, or melts, before her eyes.
    else if (n === 1 || w.on(land, 'warm'))
      deep[n] += Math.max(-dt / 5, Math.min(dt / 3, goal - deep[n]))
  }
  if (!deep.some(Boolean)) {
    it.prints.length = it.climbed = 0
    return
  }
  tread(it, w)
  if (land.kept.hill === 3) beckon(it, w, dt)
}

function tread(it, w) {
  const h = w.hero
  if (!h.ground || h.ride || Math.abs(h.y - heightAt(it.land, h.x)) > 6 || depthAt(it, h.x) < 0.5) return
  if (it.last !== null && Math.abs(h.x - it.last) < pace) return
  it.last = h.x
  it.foot = 1 - it.foot
  const u = (((h.x - lineOf(it.land, west)) % round) + round) % round
  it.prints.push({ u: R(u) + (it.foot ? 2 : -2), dir: h.dir, foot: it.foot })
  if (it.prints.length > most) it.prints.shift()
  w.noise('step', h.x, h.y, { material: 'snow', volume: 0.7 })
}

/** While she looks elsewhere one more step is there, on the bark. And something up there shakes off snow. */
function beckon(it, w, dt) {
  const { land } = it
  const h = w.hero
  const x = lineOf(land, west) + trunk
  const away = Math.abs(h.x - x) > 60 && (x - h.x) * h.dir < 0
  it.alone = away ? it.alone + dt : 0
  if (it.alone > 5 && it.climbed < 3) {
    it.climbed++
    it.alone = 0
  }
  const below = Math.abs(h.x - x) < 90 && h.y > lineOf({ left: land.top }, 18)
  it.shaken = below ? it.shaken + dt : 0
  if (it.shaken < 3 || land.kept.answered) return
  it.shaken = -4
  w.noise('rustle', x, h.y - 150)
  w.puff({
    x: x - 30,
    y: land.top + 11 * size,
    vy: 30,
    spread: 26,
    wide: 26,
    count: 22,
    life: 1.8,
    gravity: 190,
    size: 2,
    colors: [tones.top, tones.body],
  })
}

// ---- how it looks

// A small heel, a gap, and a sole that is broad at the ball and pointed at the toes, with the snow it has pushed
// up before it. The left foot is farther from us than the right one, and so a little higher.
function print({ d }, x, y, dir, left) {
  const put = (tone, from, v, wide, tall = 1) =>
    d(tone, dir > 0 ? x + from : x - from - wide, y + v - (left ? 2 : 0), wide, tall)
  put(tones.shade, -6, 0, 3, 2)
  put(tones.step, -6, 0, 3)
  put(tones.shade, -2, -1, 6, 3)
  put(tones.shade, 4, 0, 2)
  put(tones.step, -2, -1, 6)
  put(tones.top, 6, -1, 2, 2)
}

const thick = (x) => 7 + R(1.6 * S(x * 0.037) + 1.2 * S(x * 0.013 + 2) + speck(x >> 3, 4))

function cover(it, b, from, to) {
  const { land } = it
  for (let x = Math.floor(from / grain) * grain; x < to; x += grain) {
    const deep = depthAt(it, x)
    if (deep <= 0) continue
    // The same grains on either side of a foldline.
    const n = R(thick((x - land.left) % round) * deep)
    const y = heightAt(land, x + 1)
    if (n < 1) continue
    const top = y - n + 2
    b.d(tones.shade, x, y + 1, grain, 2)
    b.d(tones.body, x, top, grain, n + 1)
    b.d(tones.top, x, top, grain, Math.min(2, n))
  }
}

export function paint(it, b, w, t) {
  if (!it.deep.some(Boolean)) return
  const { land } = it
  const { left, right, top, bottom } = seen(b)
  cover(it, b, left, right)
  const mark = (u, dir, foot) => {
    for (const n of stretches) {
      const x = lineOf(land, west) + u + n * round
      if (x < left || x > right || depthAt(it, x) < 0.4) continue
      print(
        b,
        R(x),
        heightAt(land, x) - R(thick((x - land.left) % round) * depthAt(it, x)) + 4,
        dir,
        foot,
      )
    }
  }
  for (const { u, dir, foot } of it.prints) mark(u, dir, foot)
  for (let u = stranger, n = 0; u < trunk - 6; u += pace, n++) mark(u + (n % 2) * 3, 1, n % 2)
  if (depthAt(it, lineOf(land, 135)) > 0.4) onThings(it, b, w)
  flakes(it, b, w, t, { left, right, top, bottom })
}

function onThings(it, b, w) {
  const { land } = it
  const { top, body } = tones
  const y = (row) => land.top + row * size
  if (land.state.tree === 'tall')
    for (const [row, a, z] of boughs)
      for (let x = lineOf(land, a); x < lineOf(land, z + 1); x += grain) {
        const n = 2 + R(speck(x, row) * 2)
        b.d(body, x, y(row) - n + 1, grain, n)
        b.d(top, x, y(row) - n + 1, grain, 1)
      }
  for (let n = 0; n < it.climbed; n++) {
    const [x, v] = [lineOf(land, 134) - 5 + (n % 2) * 6, y(20) - 14 - n * 11]
    b.d(top, x, v, 4, 5)
    b.d(body, x, v + 5, 4, 1)
    b.d(top, x, v + 7, 4, 2)
  }
  // On the lamp, and along the back of the bench.
  const lamp = lineOf(land, 146) + 8
  b.d(top, lamp - 6, y(20) - 66, 13, 2)
  b.d(body, lamp - 8, y(20) - 64, 17, 1)
  const bench = land.things.find((one) => one.name === 'bench')
  if (bench.mode === 'stands') b.d(top, bench.x - 23, bench.y - 32, 46, 2)
}

function flakes(it, b, w, t, { left, right, top, bottom }) {
  const wide = 640
  for (let n = 0; n < 90; n++) {
    const fall = 14 + 12 * speck(n, 1)
    const u = speck(n, 2) * wide - t * 6 + 7 * S(t * 0.8 + n)
    const v = speck(n, 3) * 400 + t * fall
    const x = left + ((((u - left) % wide) + wide) % wide)
    const y = top + ((((v - top) % 400) + 400) % 400)
    if (x > right || y > bottom || y > heightAt(it.land, x) - 2 || depthAt(it, x) < 0.3) continue
    b.d(n % 3 ? tones.body : tones.top, x, y, n % 5 ? 1 : 2, n % 5 ? 1 : 2)
  }
}
