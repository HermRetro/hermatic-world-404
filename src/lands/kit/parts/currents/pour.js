import { ink, cream } from '../../../../art/brush.js'
import { away } from '../../boxes.js'
import { floorsAt } from '../../floors.js'
import { size } from '../../tiles.js'
import { skins } from '../../world/water.js'
import { speck } from '../../paint/raster.js'
import { looks, casing, reveal, floorUnder, roofOver } from '../movers/machinery.js'
import { drops } from './shared.js'
import { mod } from '../../numbers.js'

const R = Math.round

// The canopy is this far above her feet, and this is near enough to it to be under it.
const canopy = 55
const under = 20
const shielded = (it, w, h) => !h.turned && w.gear.tools.umbrella.covers(it.x, h.y - under)

// Where it ends: on a box, on water, on her umbrella or on the ground, whatever comes first.
function landing(it, w) {
  let end = it.ground
  const top = w.hero.y - canopy
  if (top > it.mouth && top < end && shielded(it, w, w.hero)) end = top
  for (const box of w.boxes)
    if (box.left < it.x && box.right > it.x && box.top > it.mouth && box.top < end) end = box.top
  for (const { y } of floorsAt(w, it.x)) if (y > it.mouth && y < end) end = y
  for (const pool of w.pools) {
    if (pool.left >= it.x || pool.right <= it.x || away(pool, false)) continue
    const ends = skins(pool, it.x)
    // A spout under water pours nothing anybody could see.
    if (ends && ends[1] > it.mouth) end = Math.max(it.mouth, Math.min(end, ends[0]))
  }
  return end
}

const pourKind = {
  layer: -1,
  start(it, w) {
    const side = it.from === 'left' ? -1 : it.from === 'right' ? 1 : 0
    const roof = roofOver(w, it.homeX, it.homeY + 2) ?? it.homeY
    it.side = side
    it.mouth = side ? it.homeY - 6 : roof + 9
    const most = it.tall ? it.tall * size : 40 * size
    it.ground = floorUnder(w, it.homeX, it.mouth + 4, 40) ?? it.mouth + most
    for (let y = it.mouth; y < it.ground; y += 4)
      if (w.plane.wet(it.homeX, y)) {
        it.ground = y - (y % 4) + 2
        break
      }
    if (it.tall) it.ground = Math.min(it.ground, it.mouth + most)
    it.on = w.meets(it)
    it.end = it.ground
    it.head = it.on ? it.ground : it.mouth
    it.tail = it.mouth
    it.heard = 0
    it.x = it.homeX
    // It stands for the whole column, so a tall fall is seen from its foot as well.
    it.y = it.ground
    it.h = it.ground - it.mouth
  },
  step(it, w, dt) {
    const on = w.meets(it)
    if (on !== it.on) {
      it.on = on
      it.fall = 60
      if (on) {
        it.head = it.tail = it.mouth
        reveal(w, it)
      }
      w.noise(on ? 'steam' : 'drip', it.x, it.mouth)
    }
    it.end = landing(it, w)
    // What it falls on may sink away under it a little at a time, and it goes along.
    if (it.landed && it.end - it.head < 8) it.head = it.end
    const before = it.head < it.end
    it.fall = Math.min(420, (it.fall ?? 60) + 620 * dt)
    it.head = Math.min(it.end, it.head + it.fall * dt)
    if (!on) it.tail = Math.min(it.end, it.tail + it.fall * dt)
    it.landed = it.head === it.end
    if (it.tail >= it.head) return
    if (before && it.head === it.end) w.call('splash', it.x, it.end, it, 130)
    if (it.head < it.end) return
    it.heard -= dt
    if (it.heard <= 0) {
      it.heard = 0.9
      const dry = it.end === w.hero.y - canopy && shielded(it, w, w.hero)
      w.noise(dry ? 'canopy' : 'pour', it.x, it.end, { soft: true, range: 300 })
    }
    if (w.ticks % 14 === 0)
      w.puff({
        x: it.x,
        y: it.end - 1,
        vy: -46,
        spread: 24,
        wide: it.w / 2,
        count: w.reduced ? 1 : 2 + R(it.w / 14),
        gravity: 260,
        life: 0.42,
        colors: drops,
      })
  },
  push(it, w, h, input, dt) {
    if (it.tail >= it.head || Math.abs(h.x - it.x) > it.w / 2 + 5) return
    if (h.y < it.tail || h.y - 34 > it.head) return
    const dry = shielded(it, w, h)
    if (!dry) w.gear.tools.stick.douse()
    // It drums on her head and drags on her wings.
    if (!h.ground && !h.hold && !h.swimming)
      h.vy = Math.max(h.vy, Math.min(540, h.vy + (h.gliding ? 1500 : 420) * dt))
    if (!dry && w.ticks % 10 === 0)
      w.puff({
        x: h.x,
        y: h.y - 34,
        vy: -30,
        spread: 34,
        wide: 8,
        count: 2,
        life: 0.3,
        gravity: 260,
        colors: drops,
      })
  },
  paint(it, b, w, t) {
    spout(it, b)
    if (it.head > it.tail) stream(it, b, w.reduced ? t * 0.35 : t)
  },
}

function stream(it, b, t) {
  const { w: wide, tail, head, end } = it
  const long = head - tail
  const left = R(it.x - wide / 2)
  b.ctx.globalAlpha = 0.72
  b.d('#2f7f97', left, tail, wide, long)
  b.ctx.globalAlpha = 1
  b.d('#5fb7c6', left, tail, 1, long)
  b.d('#5fb7c6', left + wide - 1, tail, 1, long)
  // Every thread falls at its own pace.
  for (let u = 1; u < wide - 1; u += 3) {
    const own = speck(u, 5)
    const tone = own > 0.7 ? '#eafff6' : own > 0.35 ? '#a5f3ee' : '#5fb7c6'
    const gap = 34 + R(own * 30)
    const run = R(t * (170 + own * 120) + own * 90)
    for (let v = mod(run, gap) - gap; v < long; v += gap) {
      const from = Math.max(0, v)
      const to = Math.min(long, v + 12 + own * 16)
      if (to > from) b.d(tone, left + u, tail + from, own > 0.5 ? 2 : 1, to - from)
    }
  }
  if (head < end) {
    b.d('#eafff6', left + 1, head - 2, wide - 2, 3)
    return
  }
  // Foam where it lands.
  const beat = Math.floor(t * 7)
  for (let n = 0; n < 5 + wide / 6; n++) {
    const u = (speck(n, beat) - 0.5) * (wide + 18)
    const v = speck(n, beat, 4) * 5
    b.d(n % 3 ? '#a5f3ee' : '#eafff6', it.x + u - 2, end - 1 - v, 4 + (n % 3), 2)
  }
  b.d('#5fb7c6', left - 5, end - 1, wide + 10, 2)
}

function spout({ x, w: wide, mouth: y, side, style }, b) {
  const c = looks[style]
  const half = R(wide / 2) + 3
  if (!side) {
    // A collar in the roof, or a cleft between two stones.
    if (style === 'stone') {
      b.rock(x - half - 1, y + 3, 8, 14, [ink, c.dark, c.base, c.mid])
      b.rock(x + half + 1, y + 1, 7, 11, [ink, c.dark, c.base, c.mid])
      return
    }
    b.d(ink, x - half, y - 13, 2 * half, 12)
    b.d(c.base, x - half + 1, y - 13, 2 * half - 2, 11)
    b.d(c.mid, x - half + 1, y - 13, half, 11)
    b.d(c.light, x - half + 2, y - 13, 2, 11)
    casing(b, x - half - 3, y - 5, 2 * half + 6, 8, style)
    return
  }
  const back = x + side * 9
  const from = side < 0 ? back - 1 : x - half + 1
  const long = Math.abs(back - x) + half
  if (style === 'stone') {
    // A small face that has been spitting for three hundred years.
    b.d(ink, from - 1, y - 14, long + 2, 18)
    b.d(c.base, from, y - 13, long, 15)
    b.d(c.mid, from, y - 13, long, 8)
    b.d(c.rim, from, y - 13, long, 1)
    b.d(ink, x - side * 2 - 1, y - 9, 3, 3)
    b.d(cream, x - side * 2, y - 9, 1, 1)
    b.d(c.light, x - side * half + side * 2 - 1, y - 6, 3, 5)
    b.d(ink, x - half + 2, y - 1, wide, 4)
    return
  }
  b.d(ink, from - 1, y - 9, long + 2, 13)
  b.d(c.base, from, y - 8, long, 11)
  b.d(c.mid, from, y - 8, long, 6)
  b.d(c.light, from, y - 7, long, 2)
  b.d(c.rim, from, y - 8, long, 1)
  casing(b, side < 0 ? back - 3 : back - 3, y - 12, 7, 19, style)
  b.d(ink, x - half + 1, y + 1, 2 * half - 2, 3)
}

/**
 * Water falling from a pipe or a cleft onto whatever is below: ground, water or a crate that
 * catches it, or her open umbrella. It puts out a burning stick and drags on whoever falls through it. Its letter is
 * the square under the roof, or beside the wall it comes out of.
 *
 * - `when` the signals it waits for
 * - `wide` pixels
 * - `tall` squares it falls at most; to the ground without it
 * - `from` 'roof', 'left', 'right'
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function pour({ when, wide = 12, tall, from = 'roof', style = 'brass', ...more } = {}) {
  return {
    kind: pourKind,
    when,
    tall,
    from,
    style,
    h: size,
    hang: from === 'roof',
    free: true,
    ...more,
    w: wide,
  }
}
