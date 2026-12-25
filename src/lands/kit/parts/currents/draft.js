import { ink, cream } from '../../../../art/brush.js'
import { size } from '../../tiles.js'
import { shiftX } from '../../body.js'
import { speck } from '../../paint/raster.js'
import { looks, pilot, casing, span, reveal } from '../movers/machinery.js'
import { toward, mod } from '../../numbers.js'
import { inside } from './shared.js'

const R = Math.round
const S = Math.sin

const ways = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }

// Whatever is put before its mouth stops as much of it as it covers.
function covered(it, w) {
  const [u, v] = it.way
  const wide = u ? it.h : it.w
  let open = wide
  const near = u
    ? {
        left: it.x0 + (u > 0 ? 0 : -14),
        right: it.x0 + (u > 0 ? 14 : 0),
        top: it.y - it.h,
        bottom: it.y,
      }
    : {
        left: it.x - it.w / 2,
        right: it.x + it.w / 2,
        top: v < 0 ? it.y - 10 : it.y - it.h,
        bottom: v < 0 ? it.y : it.y - it.h + 10,
      }
  for (const box of w.boxes) {
    if (box.ledge || !(box.thing?.weight > 0)) continue
    const across = Math.min(box.right, near.right) - Math.max(box.left, near.left)
    const down = Math.min(box.bottom, near.bottom) - Math.max(box.top, near.top)
    if (across > 0 && down > 0) open -= u ? down : across
  }
  return Math.max(0, open / wide)
}

const draftKind = {
  layer: -1,
  start(it, w) {
    const [u, v] = it.way
    // It ends where something solid begins.
    const long = u ? it.w : it.h
    const [x, y] = u
      ? [it.homeX, it.homeY - Math.min(it.h / 2, 20)]
      : [it.homeX, v < 0 ? it.homeY - 4 : it.homeY - it.h + 4]
    let reach = 8
    while (reach < long && !w.plane.filled(x + u * reach, y + v * reach, y + v * reach + 1)) reach += 4
    it.long = Math.min(long, reach)
    it.x0 = it.homeX
    if (u) it.x = it.homeX + (u * it.long) / 2
    it.w = u ? it.long : it.w
    if (v < 0) it.h = it.long
    it.on = w.meets(it)
    it.blow = it.on ? 1 : 0
    it.run = it.heard = 0
  },
  step(it, w, dt) {
    const on = w.meets(it)
    if (on !== it.on) {
      it.on = on
      w.noise(on ? 'motor' : 'sigh', it.x0, it.y)
      reveal(w, it)
    }
    const goal = on ? covered(it, w) : 0
    it.blow = toward(it.blow, goal, dt * (goal > it.blow ? 0.9 : 1.5))
    it.run += it.blow * it.power * dt
    it.heard -= dt
    if (it.blow > 0.3 && it.heard <= 0) {
      it.heard = 1.7
      w.noise('gust', it.x0, it.y, { soft: true, range: 260 })
    }
    if (it.blow < 0.1) return
    for (const other of w.awake)
      if (
        other.weight * 150 <= it.power &&
        'vy' in other &&
        other !== w.carried &&
        inside(it, other.x, other.y - 2)
      )
        waft(it, other, dt)
  },
  wind: (it, x, y) => (inside(it, x, y) ? it.way[0] * it.power * it.blow : 0),
  push(it, w, h, input, dt) {
    if (it.blow < 0.1 || !inside(it, h.x, h.y - 10) || h.hold || h.swimming) return
    const [u, v] = it.way
    const full = it.power * it.blow
    if (v < 0) {
      if (h.gliding) h.vy += (-(full * fade(it, h.y) + 34) - h.vy) * Math.min(1, 9 * it.blow * dt)
      else {
        // Without a canopy it only softens her fall, but a held Jump opens one.
        w.gear.tools.umbrella.fill()
        if (h.vy > 230) h.vy = Math.max(230, h.vy - 2600 * it.blow * dt)
      }
    } else if (v > 0) {
      if (!h.ground) h.vy = Math.min(540, h.vy + full * 5 * dt)
    } else if (h.gliding) h.vx += (u * full - h.vx) * Math.min(1, 6 * dt)
    else if (!h.ground) h.vx += u * full * 1.5 * dt
    else if (!h.low) {
      // Bent forward she gets through, only slower. Crawling, she does not feel it.
      const most = 196 * (1 - Math.min(0.7, full / 420))
      if (h.vx * u < -most) h.vx = -most * u
      if (full > 150) shiftX(w, h, u * (full - 150) * 0.3 * dt)
    }
  },
  paint(it, b, w) {
    const [u] = it.way
    air(it, b, w)
    if (u) fan(it, b, w)
    else grating(it, b, w)
  },
}

// Towards its end the air thins out, and whatever it holds up bobs there.
const fade = (it, y) => Math.max(-0.3, Math.min(1, (y - (it.y - it.h)) / 40 - 0.3))

function waft(it, other, dt) {
  const [u, v] = it.way
  const light = Math.min(1, it.power / 150 / other.weight / 2)
  if (v < 0) {
    other.vy = toward(other.vy, -it.power * 0.8 * it.blow * light * fade(it, other.y), 2600 * dt)
    other.vx = toward(other.vx, (it.x - other.x) * 2, 300 * dt)
  } else if (u) other.vx = toward(other.vx, u * it.power * 0.6 * light * it.blow, 1100 * dt)
}

// Nobody sees air: dust, a leaf and a few thin strokes give it away.
function air(it, b, w) {
  if (it.blow < 0.08) return
  const [u, v] = it.way
  const { long, blow } = it
  const wide = u ? it.h : it.w
  const [x0, y0] = u ? [it.x0 + u * 10, it.y] : [it.x - it.w / 2, v < 0 ? it.y - 5 : it.y - it.h + 5]
  const count = Math.min(26, 4 + R((wide * long) / 900))
  for (let n = 0; n < count; n++) {
    const own = speck(n, 41)
    const at = mod(it.run * (0.8 + own * 0.7) + speck(n, 42) * long * 2, long)
    const k = at / long
    const side =
      4 +
      speck(n, 43 + (Math.floor((it.run * (0.8 + own * 0.7) + speck(n, 42) * long * 2) / long) % 7)) *
        (wide - 8)
    const sway = w.reduced ? 0 : 3 * S(at * 0.05 + n * 2)
    const thin = Math.min(1, 4 * (1 - k)) * blow
    if (thin < 0.25) continue
    const [x, y] = u ? [x0 + u * at, y0 - side + sway] : [x0 + side + sway, y0 + v * at]
    if (n % 4 === 0) {
      const flat = Math.floor(at / 13 + n) % 3
      b.d(n % 8 ? '#a45658' : '#52734f', x - 1, y, flat ? 4 : 2, flat === 1 ? 2 : 1)
      b.d(n % 8 ? '#ed965b' : '#8fbf6a', x, y - (flat === 2 ? 1 : 0), 2, 1)
    } else if (n % 4 === 1) b.d(cream, x, y, 1, 1)
    else {
      const stroke = R((8 + own * 14) * thin)
      const tone = k < 0.4 ? '#a9a3c0' : '#6f6a8c'
      if (u) b.d(tone, u > 0 ? x - stroke : x, y, stroke, 1)
      else b.d(tone, x, v < 0 ? y : y - stroke, 1, stroke)
    }
  }
}

// In the floor or the roof: slats, and blades that flit past below them.
function grating(it, b, w) {
  const c = looks[it.style]
  const [, v] = it.way
  const [left, wide] = [it.x - it.w / 2, it.w]
  const y = v < 0 ? it.y : it.y - it.h
  const top = v < 0 ? y - 2 : y - 7
  b.d(ink, left - 3, top, wide + 6, 10)
  b.d('#0c1129', left + 1, top + 2, wide - 2, 7)
  const turn = w.reduced ? 0 : it.run * 0.16
  for (let n = 0; n < wide / 16; n++) {
    const u = 8 + 7 * S(turn + n * 1.9)
    b.d(c.mid, left + n * 16 + u - 3, top + 4, 6, 3)
    b.d(c.light, left + n * 16 + u - 3, top + 4, 5, 1)
  }
  for (let u = 0; u <= wide - 2; u += 8) {
    b.d(ink, left + u - 1, top + 1, 4, 8)
    b.d(c.base, left + u, top + 1, 2, 7)
    b.d(c.rim, left + u, v < 0 ? top + 1 : top + 7, 2, 1)
  }
  b.d(c.light, left - 2, v < 0 ? top + 1 : top + 8, wide + 4, 1)
  for (const u of [left - 6, left + wide]) casing(b, u, top - 1, 7, 12, it.style)
  if (it.when !== undefined) pilot(b, left + wide + 3, v < 0 ? top - 3 : top + 15, it.on)
}

// On a wall: a round housing with four blades, as tall as the wind.
function fan(it, b, w) {
  const [u] = it.way
  const c = looks[it.style]
  const r = Math.min(26, R(it.h / 2) - 2)
  const [x, y] = [it.x0 - u * 2, it.y - it.h / 2]
  // Its bracket reaches back to the wall and down to the floor.
  b.d(ink, x - 5, y, 11, it.y - y)
  b.d(c.base, x - 4, y, 9, it.y - y)
  b.d(c.light, x - 4, y, 2, it.y - y)
  casing(b, x - 11, it.y - 6, 23, 7, it.style)
  b.disk(ink, x, y, r + 2)
  b.disk(c.base, x, y, r + 1)
  b.disk(c.rim, x, y - 1, r)
  b.disk(c.mid, x, y, r)
  b.disk('#0c1129', x, y, r - 4)
  const turn = w.reduced ? 0.4 : it.run * 0.045
  for (let n = 0; n < 4; n++) {
    const a = turn + (n * Math.PI) / 2
    for (let i = 4; i < r - 5; i += 2) {
      const [p, q] = [x + i * Math.cos(a + i * 0.012), y + i * S(a + i * 0.012)]
      const fat = 3 + R(i * 0.2)
      b.d(c.dark, p - fat / 2, q - fat / 2 + 1, fat + 1, fat)
      b.d(n % 2 ? c.mid : c.light, p - fat / 2, q - fat / 2, fat, fat - 1)
    }
  }
  for (const k of [-0.5, 0, 0.5]) b.d(ink, x + R(k * r * 1.1), y - r * 0.8, 1, r * 1.6)
  b.disk(ink, x, y, 4)
  b.disk('#ef9954', x, y, 3)
  b.d(cream, x - 1, y - 2, 2, 1)
  if (it.when !== undefined) pilot(b, x, it.y - 9, it.on)
}

/**
 * A fan or a grating that blows. Seen by what the air carries, it slows her down, lifts light
 * things and carries her off when she glides: `up` she rises with it to its end and bobs there.
 * A crate or a stone before its mouth stops it. For wind in the open there is `gust` in winds.js.
 *
 * - `w` squares of moving air across
 * - `h` squares of moving air up and down
 * - `dir` 'up', 'down', 'left', 'right'; its letter is on the floor in the middle for
 *   'up', under the roof for 'down', and at the foot of the fan for 'left' and 'right'
 * - `power` pixels a second; it lifts whatever weighs less than a 150th of that
 * - `when` the signals it waits for
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function draft({ w = 3, h = 9, dir = 'up', power = 110, when, style = 'iron', ...more } = {}) {
  const across = span(w, more)
  const way = ways[dir]
  const own = way[0] ? { w: w * size } : across
  const drop = dir === 'down' ? { free: true, dy: (more.dy ?? 0) + (h - 1) * size } : {}
  return { kind: draftKind, way, power, when, style, h: h * size, ...more, ...own, ...drop }
}
