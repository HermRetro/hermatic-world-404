import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream } from '../../../../art/brush.js'
import { boxFits, shove } from '../../boxes.js'

const R = Math.round
const fastest = 460
const gravity = 900

const span = (it) => [it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y]
const free = (w, it) => boxFits(w, it, ...span(it))

// What carries it: another thing, the ground, or null for nothing.
const soil = { kind: 'ground' }
function footing(w, it) {
  const [left, , right, y] = span(it)
  for (const b of w.boxes)
    if (b.thing !== it && b.top === y && b.left < right && b.right > left) return b.thing ?? soil
  for (const x of [left + 1, it.x, right - 1]) if (w.plane.boards(x, y)) return soil
  return boxFits(w, it, left, y, right, y + 1) ? null : soil
}

// Should something close around it, it comes out at the nearest gap, upwards first.
function loosen(w, it, reach = 64) {
  const { x, y } = it
  for (let n = 1; n <= reach; n++) {
    for (const [i, j] of [
      [0, -n],
      [-n, 0],
      [n, 0],
      [-n, -n],
      [n, -n],
      [0, n],
    ]) {
      it.x = x + i
      it.y = y + j
      if (free(w, it)) return
    }
  }
  it.x = x
  it.y = y
}

// One move, with whoever stands on it. Being held up by her counts as a bump.
function move(w, it, dx, dy) {
  const { x, y } = it
  const hit = shove(w, it, dx, dy)
  if ((it.x === x && it.y === y) || !w.boxes.some((b) => b.thing === it)) return hit
  const to = [it.x, it.y]
  it.x = x
  it.y = y
  return w.glide(it, ...to) ? hit : { hitX: true, hitY: true }
}

// The ground under its two lower corners, to lean on a slope instead of
// standing on one toe. Past an edge it stays level.
function lean(w, it) {
  const at = (x) => {
    for (let n = 0; n <= 14; n++) if (w.plane.filled(x, it.y + n, it.y + n + 1)) return n
    return null
  }
  const a = it.under === soil ? at(it.x - it.w / 2 + 1) : null
  const b = a === null ? null : at(it.x + it.w / 2 - 2)
  const level = b === null || Math.abs(a - b) < 2
  it.leanA = level ? 0 : a
  it.leanB = level ? 0 : b
}
export const sunk = (it) => R(((it.leanA ?? 0) + (it.leanB ?? 0)) / 2)

// Lifts, plates and other loads, as opposed to plain ground.
export const carries = (under) => !!under && under !== soil && !under.gone
export const seatOn = (it, under) => [R(under.x) + it.seatX, R(under.y) + it.seatY]

function drift(w, it, level, dt) {
  const deep = it.y - level
  if (it.kind.floats) {
    // Half in the water, and a little deeper with somebody on it.
    const draft = it.h * 0.55 + Math.min(4, 3 * w.load(it))
    it.vy += (clamp((draft - deep) * 7, -110, 90) - it.vy) * Math.min(1, dt * 7)
  } else it.vy += (58 - it.vy) * Math.min(1, dt * 9)
  it.vx -= it.vx * Math.min(1, dt * 1.6)
}

function slide(it, dt) {
  const slope = ((it.leanB ?? 0) - (it.leanA ?? 0)) / it.w
  const { rolls } = it.kind
  if (Math.abs(slope) > (rolls ? 0.14 : 0.62)) {
    const goal = Math.sign(slope) * (rolls ? 130 : 46)
    it.vx += clamp(goal - it.vx, -300 * dt, 300 * dt)
  } else {
    const rub = (rolls ? 90 : 620) * dt
    it.vx -= clamp(it.vx, -rub, rub)
  }
}

function splash(w, it) {
  w.call('splash', it.x, it.y, it, 160 + 40 * it.weight)
  w.puff({
    x: it.x,
    y: it.y - 2,
    vy: -70,
    spread: 34,
    wide: it.w / 2,
    count: 9,
    gravity: 320,
    colors: ['#a5f3ee', '#5fb7c6', cream],
  })
}

function strike(w, it, speed) {
  it.speed = speed
  it.kind.onLand?.(it, w, speed)
  if (speed < 110) return
  if (it.kind.breaks && speed > 285) return shatter(w, it)
  w.call('thud', it.x, it.y - it.h / 2, it, 110 + speed * 0.45)
  w.puff({ x: it.x, y: it.y - 1, vy: -14, spread: 20, wide: it.w / 2, count: 3 + 2 * it.weight })
}

function shatter(w, it) {
  it.broken = true
  w.call('crack', it.x, it.y - it.h / 2, it, 240)
  const colors = it.kind.shards
  w.puff({
    x: it.x,
    y: it.y - 6,
    vy: -80,
    spread: 80,
    count: 12,
    size: 2,
    gravity: 420,
    life: 0.8,
    colors,
  })
  if (it.holds) it.spilled = w.add(it.land, { ...it.holds, x: it.x, y: it.y })
}

/**
 * One step of falling, floating, sliding and riding along. Give any thing with
 * `x, y, w, h`, `weight` and a `kind` to it and it behaves like a load.
 */
export function tumble(it, w, dt) {
  it.vx ??= 0
  it.vy ??= 0
  const { under } = it
  if (carries(under)) {
    const [x, y] = seatOn(it, under)
    // What it lay on went on its way while nobody was near.
    if (Math.abs(x - it.x) + Math.abs(y - it.y) > 24) Object.assign(it, { x, y })
    else if (x !== it.x || y !== it.y) move(w, it, x - it.x, y - it.y)
  }
  if (!free(w, it)) loosen(w, it)

  const level = w.levelAt(it.x, it.y - 1)
  if (level !== null && !it.wet && it.vy > 90) splash(w, it)
  it.wet = level !== null
  if (it.wet) drift(w, it, level, dt)
  const held = it.vy >= 0 ? footing(w, it) : null
  if (held && !(it.wet && it.kind.floats)) {
    it.vy = it.restY = 0
    if (!it.wet) slide(it, dt)
  } else if (!it.wet) it.vy = Math.min(fastest, it.vy + gravity * dt)

  const { vx, vy, x, y } = it
  const { hitX, hitY } = vx || vy ? move(w, it, vx * dt, vy * dt) : {}
  if (hitX) {
    it.vx = Math.abs(vx) > 60 ? -vx * 0.28 : 0
    if (Math.abs(vx) > 60) strike(w, it, Math.hypot(vx, vy))
  }
  if (hitY) {
    if (vy > 0 && !it.broken) strike(w, it, vy)
    it.vy = vy > 210 ? -vy * 0.2 : 0
  }
  const now = it.vy >= 0 ? footing(w, it) : null
  if (now !== under || it.x !== x || it.y !== y) {
    it.under = now
    lean(w, it)
  }
  if (carries(now)) {
    it.seatX = it.x - R(now.x)
    it.seatY = it.y - R(now.y)
  }
}

// What is round starts to roll when she walks into it.
export function roll(it, w, dt) {
  const h = w.hero
  if (!h.against || !h.ground || h.ground === it || Math.abs(h.y - it.y) > it.h - 4) return
  const ahead = (it.x - h.x) * h.against
  if (ahead > 0 && ahead < it.w / 2 + 11 && it.vx * h.against < 150) it.vx += h.against * 700 * dt
}
