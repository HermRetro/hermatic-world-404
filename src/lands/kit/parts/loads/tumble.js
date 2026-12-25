import { clamp } from '@hermretro/hermatic-engine/core/math'
import { cream } from '../../../../art/brush.js'
import { sense } from '../../body.js'
import { boxFits, footOf, shove } from '../../boxes.js'
import { bends, carries, footing, gapToFloor, hold, lean } from './ground.js'

const R = Math.round
const fastest = 460
const gravity = 900
// A floor that rises faster than this throws what lies on it, and one that sinks faster leaves it behind.
const swift = 360
const highest = 540

const free = (w, it) => boxFits(w, it, it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y)

// Should something close around it, it comes out at the nearest gap, upwards first.
function loosen(w, it, reach = 64) {
  const { x, y } = it
  const up = -sense(it)
  for (let n = 1; n <= reach; n++) {
    for (const [i, j] of [
      [0, up],
      [-1, 0],
      [1, 0],
      [-1, up],
      [1, up],
      [0, -up],
    ]) {
      it.x = x + i * n
      it.y = y + j * n
      if (!free(w, it)) continue
      it.slipX = (it.slipX ?? 0) + x - it.x
      it.slipY = (it.slipY ?? 0) + y - it.y
      // Known at once, or the next one looks for room in the same gap.
      for (const box of w.boxes) {
        if (box.thing !== it) continue
        box.left += it.x - x
        box.right += it.x - x
        box.top += it.y - y
        box.bottom += it.y - y
      }
      return true
    }
  }
  it.x = x
  it.y = y
  return false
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

// What rolls gets over a pixel or two in its way.
function climb(w, it, dx) {
  const up = -sense(it)
  for (const n of [1, 2]) {
    const x = it.x + Math.sign(dx)
    const y = it.y + up * n
    if (!boxFits(w, it, x - it.w / 2, y - it.h, x + it.w / 2, y)) continue
    const { hitY } = move(w, it, 0, up * n)
    return !hitY && !move(w, it, Math.sign(dx), 0).hitX
  }
  return false
}

// Sliding down a slope it stays on the ground instead of hopping from pixel to pixel.
function press(w, it, reach) {
  const s = sense(it)
  const { y } = it
  for (let n = 0; n <= reach; n++) {
    it.y = y + s * n
    if (!free(w, it)) break
    if (!footing(w, it)) continue
    it.y = y
    if (n) move(w, it, 0, s * n)
    return
  }
  it.y = y
}

// Goes where the thing under it went.
function follow(w, it, under, dt) {
  const x = R(under.x) + it.seatX
  if (bends(under)) return bend(w, it, under, x, dt)
  const y = R(under.y) + it.seatY
  // What it lay on went on its way while nobody was near.
  if (Math.abs(x - it.x) + Math.abs(y - it.y) > 24) Object.assign(it, { x, y })
  else if (x !== it.x || y !== it.y) move(w, it, x - it.x, y - it.y)
}

// The same on a floor that has another height every moment.
function bend(w, it, under, x, dt) {
  const s = sense(it)
  const y = under.kind.floor(under, x, w)
  if (y === null || y === undefined) return void (it.under = null)
  const way = (it.floorY - y) * s
  const gap = R(y) - footOf(it)
  if (Math.abs(way) > 24) {
    it.heave = 0
    Object.assign(it, { x, y: it.y + gap })
    return
  }
  const rise = way / dt
  if (it.heave > swift && rise < it.heave - gravity * dt) {
    // It was going up faster than the floor does now, and goes on.
    it.vy = -s * Math.min(highest, it.heave)
    it.heave = 0
    it.under = null
    return
  }
  it.heave = rise
  if (rise < -swift) it.under = null
  else move(w, it, x - it.x, gap)
}

function drift(w, it, level, dt) {
  const s = sense(it)
  let down = it.vy * s
  if (it.kind.floats) {
    // Half in the water, and a little deeper with somebody on it.
    const draft = it.h * 0.55 + Math.min(4, 3 * w.load(it))
    const deep = (footOf(it) - level) * s
    down += (clamp((draft - deep) * 7, -110, 90) - down) * Math.min(1, dt * 7)
  } else down += (58 - down) * Math.min(1, dt * 9)
  it.vy = down * s
  it.vx -= it.vx * Math.min(1, dt * 1.6)
}

function slide(w, it, dt) {
  const slope = (((it.leanB ?? 0) - (it.leanA ?? 0)) / it.w) * sense(it)
  const { from, pace, brake } = hold(w, it)
  if (Math.abs(slope) > from) {
    const goal = Math.sign(slope) * pace
    it.vx += clamp(goal - it.vx, -300 * dt, 300 * dt)
  } else it.vx -= clamp(it.vx, -brake * dt, brake * dt)
}

function splash(w, it) {
  w.call('splash', it.x, it.y, it, 160 + 40 * it.weight)
  w.puff({
    x: it.x,
    y: footOf(it) - 2 * sense(it),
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
  const sound = it.turned ? 'thud-above' : 'thud'
  w.call('thud', it.x, it.y - it.h / 2, it, 110 + speed * 0.45, { sound })
  const s = sense(it)
  w.puff({
    x: it.x,
    y: footOf(it) - s,
    vy: -14 * s,
    spread: 20,
    wide: it.w / 2,
    count: 3 + 2 * it.weight,
  })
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

// It has come down on something, or on her.
function comeDown(w, it, speed, on) {
  // The little hop after a fall is part of it.
  const again = it.hopped && speed < 160
  it.hopped = speed > 210
  it.vy = it.hopped ? -it.vy * 0.2 : 0
  const gently = it.gently && speed < 200
  it.gently = false
  if (again || gently) return
  if (carries(on)) on.kind.landed?.(on, w, it, speed)
  strike(w, it, speed)
}

// It has struck something overhead.
function knock(w, it, speed) {
  it.vy = 0
  const s = sense(it)
  const head = s > 0 ? it.y - it.h : it.y
  const on = w.boxes.find(
    (b) =>
      !b.ledge &&
      b.thing !== it &&
      (s > 0 ? b.bottom : b.top) === head &&
      b.left < it.x + it.w / 2 &&
      b.right > it.x - it.w / 2,
  )
  if (on?.thing) on.thing.kind.bumped?.(on.thing, w, it, speed)
}

// Falling, floating and sliding, before it has moved. Answers whether something carries it.
function drive(w, it, dt) {
  const s = sense(it)
  const level = w.levelAt(R(it.x), footOf(it) - s, s, it.era === 'then')
  if (level !== null && !it.wet && it.vy * s > 90) splash(w, it)
  it.wet = level !== null
  // Between two skins of water, where down meets down, what is heavy comes to rest.
  if (it.midway && it.wet) {
    it.vy = it.restY = 0
    it.vx -= it.vx * Math.min(1, dt * 6)
    return true
  }
  it.midway = false
  if (it.wet) drift(w, it, level, dt)
  const held = it.vy * s >= 0 && !!footing(w, it) && !(it.wet && it.kind.floats)
  if (held) {
    it.vy = it.restY = 0
    if (!it.wet) slide(w, it, dt)
  } else if (!it.wet) it.vy = s * Math.min(fastest, it.vy * s + gravity * dt)
  return held
}

/**
 * One step of falling, floating, sliding and riding along. Give any thing with `x, y, w, h`, `weight` and
 * a `kind` to it and it behaves like a load. With `it.turned` it does all that upwards.
 * Its kind may say what happens when no room at all is left for it: `buried(it, w)`.
 */
export function tumble(it, w, dt) {
  it.vx ??= 0
  it.vy ??= 0
  const { under } = it
  if (carries(under)) follow(w, it, under, dt)
  if (!free(w, it) && !loosen(w, it)) return void it.kind.buried?.(it, w)

  const s = sense(it)
  const held = drive(w, it, dt)
  const { vx, vy, x, y } = it
  const ways = [vx * dt, vy * dt]
  const { hitX, hitY } = vx || vy ? move(w, it, ...ways) : {}
  if (hitX && !(it.kind.rolls && held && climb(w, it, vx))) {
    it.vx = Math.abs(vx) > 60 ? -vx * 0.28 : 0
    if (Math.abs(vx) > 60) strike(w, it, Math.hypot(vx, vy))
  }
  const down = vy * s
  if (hitY && down < 0) knock(w, it, -down)
  if (down >= 0 && w.floors.length && !it.midway) {
    const gap = gapToFloor(w, it, it.under)
    if (gap) move(w, it, 0, gap * s)
  }
  if (held && it.x !== x && !it.midway) press(w, it, Math.abs(it.x - x) + 1)
  const now = it.vy * s >= 0 ? footing(w, it) : null
  if (down > 0 && (hitY || now) && !it.broken) {
    // What floats may touch the bottom all the time, which is no landing.
    if (now && now === under) it.vy = 0
    else comeDown(w, it, down, now)
  }
  rest(w, it, it.vy * s < 0 ? null : now, it.x !== x || it.y !== y)
}

function rest(w, it, on, moved) {
  const fresh = on !== it.under
  if (fresh || moved || bends(on)) {
    it.under = on
    lean(w, it)
  }
  if (!carries(on)) return
  it.seatX = it.x - R(on.x)
  it.seatY = it.y - R(on.y)
  if (bends(on)) it.floorY = on.kind.floor(on, it.x, w)
  if (fresh) it.heave = 0
}
