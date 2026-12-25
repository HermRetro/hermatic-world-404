import { ink, cream } from '../../../brush.js'
import { size } from '../tiles.js'
import { shiftX } from '../body.js'
import { waters } from '../paint/water.js'
import { speck } from '../paint/raster.js'
import {
  looks,
  pilot,
  casing,
  chain,
  span,
  carryLoad,
  reveal,
  floorUnder,
  roofOver,
  toward,
} from './machinery.js'

const R = Math.round
const S = Math.sin
const drops = ['#a5f3ee', '#5fb7c6', '#eafff6']
const wrap = (x, n) => ((x % n) + n) % n
const inside = (it, x, y) =>
  x > it.x - it.w / 2 && x < it.x + it.w / 2 && y > it.y - it.h && y <= it.y + 4

// ---- Water that rises and falls ------------------------------------------------

const tints = {
  moss: { skin: '#b9f5c0', glint: '#5fae8a', shallow: '#2f7f6d', deep: '#163f4c' },
  rust: { skin: '#ffcc87', glint: '#c57351', shallow: '#8a4d4c', deep: '#3a2a48' },
  moon: { skin: '#eafff6', glint: '#93beff', shallow: '#5b6fa8', deep: '#262f62' },
}

// Where the basin is open, in columns of half a square, so water never lies on the rock.
function hollows(it, w) {
  const [left, right] = [it.homeX - it.w / 2, it.homeX + it.w / 2]
  const [top, bottom] = [it.homeY - it.h, it.homeY]
  const runs = []
  for (let x = left; x < right; x += size / 2) {
    for (let y = top; y < bottom; y++) {
      if (w.plane.filled(x + 4, y, y + 1)) continue
      const from = y
      while (y < bottom && !w.plane.filled(x + 4, y, y + 1)) y++
      const last = runs.find((one) => one.right === x && one.top === from && one.bottom === y)
      if (last) last.right += size / 2
      else runs.push({ left: x, right: x + size / 2, top: from, bottom: y })
    }
  }
  return runs
}

function wanted(it, w) {
  if (it.levels) {
    let best = it.low
    for (const [name, squares] of Object.entries(it.levels))
      if (w.meets(it, name)) best = Math.max(best, squares)
    return best
  }
  return w.meets(it) ? it.full : it.low
}

const basinKind = {
  always: true,
  paintsWater: true,
  start(it, w) {
    it.hollows ??= hollows(it, w)
    it.goal = wanted(it, w)
    it.deep = it.goal * size
    it.pace = it.heard = 0
  },
  pool(it) {
    if (it.deep < 5) return null
    const [left, right] = [it.x - it.w / 2, it.x + it.w / 2]
    // Like still water it lies a little below the edge it is level with.
    return { left, top: R(it.y - it.deep + 3), right, bottom: it.y }
  },
  step(it, w, dt) {
    const goal = wanted(it, w)
    if (goal !== it.goal) {
      it.goal = goal
      it.shown = false
      reveal(w, it, it.x, it.y - (it.deep + goal * size) / 2)
    }
    const rest = goal * size - it.deep
    if (rest) {
      // It swells and settles rather than starting and stopping.
      const most = Math.min(it.speed, 5 + Math.abs(rest) * 1.6)
      it.pace = toward(it.pace, Math.sign(rest) * most, it.speed * 1.5 * dt)
      const next = it.deep + it.pace * dt
      it.deep = (goal * size - next) * rest <= 0 ? goal * size : next
      stir(it, w, dt)
    } else it.pace = 0
    if (it.sets) {
      const full = it.deep >= it.full * size - 1
      if (full !== !!w.on(it.land, it.sets)) w.set(it.land, it.sets, full)
    }
  },
  paint(it, b) {
    // The wall remembers how high it has stood.
    for (const squares of it.marks) {
      const y = it.y - squares * size + 3
      for (const run of it.hollows) {
        if (run.top > y || run.bottom < y + 4) continue
        for (const [n, long] of [7, 4, 5, 2].entries()) {
          b.d(n ? '#2f7f97' : '#5fb7c6', run.left, y + n * 2, long, 1)
          b.d(n ? '#2f7f97' : '#5fb7c6', run.right - long, y + n * 2, long, 1)
        }
      }
    }
  },
  over(it, b, w, t) {
    const pool = basinKind.pool(it)
    if (!pool) return
    it.look ??= waters({ ...it.land.look?.water, ...tints[it.style] })
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    for (const run of it.hollows)
      if (run.bottom > pool.top)
        ctx.rect(
          run.left,
          Math.max(run.top, pool.top - 2),
          run.right - run.left,
          run.bottom - Math.max(run.top, pool.top - 2),
        )
    ctx.clip()
    it.look.pool(ctx, pool, t)
    ctx.restore()
  },
}

// Bubbles where it comes in, a small whirl where it runs out.
function stir(it, w, dt) {
  it.heard -= dt
  if (it.heard > 0) return
  const rising = it.pace > 0
  it.heard = 0.7
  w.noise(rising ? 'pour' : 'bubble', it.x, it.y - it.deep, { soft: true, range: 420 })
  const count = Math.max(2, R(it.w / 90))
  const x = it.x + (speck(w.ticks, 3) - 0.5) * it.w * 0.8
  if (it.deep < 6 || w.plane.filled(R(x), R(it.y - it.deep) - 2, R(it.y - it.deep))) return
  w.puff({
    x,
    y: it.y - it.deep + 3,
    vy: rising ? -26 : -10,
    wide: 14,
    spread: 12,
    count,
    gravity: 60,
    colors: drops,
  })
}

/**
 * Water that rises and falls with signals, and everything that floats with it. Its letter is
 * the middle square of its lowest row, or the one left of the middle; the squares it can fill
 * are open ones, not `~`. Marks on the wall show every height it knows.
 *
 * - `w`, `h` its size in squares; it finds the rock inside that frame by itself
 * - `when` fills it to the top while it holds; it is `low` squares deep otherwise (0 is dry)
 * - `levels` instead of `when`: depths in squares by signal, `{ tap: 3, flood: 7 }`. The deepest
 *   one that is on counts, `low` if none is
 * - `speed` pixels a second
 * - `sets` a signal that is on while it is as deep as it can be
 * - `style` the land's own water, or 'moss', 'rust' or 'moon'
 *
 * @param {any} options
 */
export function basin({ w, h, when, levels, low = 0, speed = 30, sets, style, ...more }) {
  const known = levels ? Object.values(levels) : [h]
  return {
    kind: basinKind,
    when,
    levels,
    low,
    full: Math.max(...known),
    marks: [...new Set([low, ...known])].filter((one) => one > 0),
    speed,
    sets,
    style,
    h: h * size,
    free: true,
    ...more,
    ...span(w, more),
  }
}

// ---- Falling water --------------------------------------------------------------

// Where it ends: on a box, on water or on the ground, whatever comes first.
function landing(it, w) {
  let end = it.ground
  for (const box of w.boxes)
    if (box.left < it.x && box.right > it.x && box.top > it.mouth && box.top < end) end = box.top
  for (const pool of w.pools)
    if (pool.left < it.x && pool.right > it.x && pool.top > it.mouth && pool.top < end) end = pool.top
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
    const before = it.head < it.end
    it.fall = Math.min(420, (it.fall ?? 60) + 620 * dt)
    it.head = Math.min(it.end, it.head + it.fall * dt)
    if (!on) it.tail = Math.min(it.end, it.tail + it.fall * dt)
    if (it.tail >= it.head) return
    if (before && it.head === it.end) w.call('splash', it.x, it.end, it, 130)
    if (it.head < it.end) return
    it.heard -= dt
    if (it.heard <= 0) {
      it.heard = 0.9
      w.noise('pour', it.x, it.end, { soft: true, range: 300 })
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
    w.gear.tools.stick.douse()
    // It drums on her head and drags on her wings.
    if (!h.ground && !h.hold && !h.swimming)
      h.vy = Math.max(h.vy, Math.min(540, h.vy + (h.gliding ? 1500 : 420) * dt))
    if (w.ticks % 10 === 0)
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
    for (let v = wrap(run, gap) - gap; v < long; v += gap) {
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
 * catches it. It puts out a burning stick and drags on whoever falls through it. Its letter is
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

// ---- Moving air -------------------------------------------------------------------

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
  push(it, w, h, input, dt) {
    if (it.blow < 0.1 || !inside(it, h.x, h.y - 10) || h.hold || h.swimming) return
    const [u, v] = it.way
    const full = it.power * it.blow
    if (v < 0) {
      if (h.gliding) h.vy += (-(full * fade(it, h.y) + 34) - h.vy) * Math.min(1, 9 * it.blow * dt)
      // Without a canopy it only softens her fall.
      else if (h.vy > 230) h.vy = Math.max(230, h.vy - 2600 * it.blow * dt)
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
    const at = wrap(it.run * (0.8 + own * 0.7) + speck(n, 42) * long * 2, long)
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

// ---- Belts -------------------------------------------------------------------------------

const beltKind = {
  layer: -1,
  start(it, w) {
    it.pace = it.goal = goalOf(it, w)
    it.run = it.part = 0
    it.had = false
    const [top, below] = [it.homeY - size, it.homeY]
    it.legs = [-1, 1].map((side) => {
      const x = it.homeX + side * (it.w / 2 - 7)
      if (w.plane.filled(x, below, below + 3)) return null
      const foot = floorUnder(w, x, below, 9)
      const roof = foot === null ? roofOver(w, x, top - 1) : null
      return foot === null && roof === null ? null : { x, foot, roof }
    })
  },
  box: (it) => ({ left: it.x - it.w / 2, top: it.y - size, right: it.x + it.w / 2, bottom: it.y }),
  push(it, w, h, input, dt) {
    const on = w.rests(h.ground, it)
    if (h.ground === it && it.pace) shiftX(w, h, it.pace * dt)
    // Leaping off, she takes its speed along.
    if (it.had && !h.ground && h.leapt === it && h.vy < 0 && h.vx * it.pace > 0) {
      h.vx += it.pace
      h.aloft = true
    }
    it.had = on
  },
  step(it, w, dt) {
    const goal = goalOf(it, w)
    if (goal !== it.goal) {
      it.goal = goal
      w.noise(goal ? 'motor' : 'brake', it.x, it.y)
      reveal(w, it)
    }
    it.pace = toward(it.pace, goal, dt * 160)
    it.run += it.pace * dt
    it.part += it.pace * dt
    const whole = Math.trunc(it.part)
    if (!whole) return
    it.part -= whole
    carryLoad(w, it, whole)
    if (it.run && Math.floor(it.run / 60) !== Math.floor((it.run - whole) / 60))
      w.noise('wheels', it.x, it.y, { soft: true, range: 200 })
  },
  paint(it, b) {
    const c = looks[it.style]
    const [left, top] = [R(it.x - it.w / 2), R(it.y - size)]
    for (const leg of it.legs) if (leg) stand(b, leg, top, c)
    b.d(ink, left, top, it.w, 15)
    b.d(ink, left - 1, top + 2, it.w + 2, 11)
    b.d(c.dark, left + 1, top + 1, it.w - 2, 13)
    // The side rail, with an arrow for every way it can go.
    b.d(ink, left + 11, top + 4, it.w - 22, 8)
    b.d(c.base, left + 12, top + 5, it.w - 24, 6)
    b.d(c.mid, left + 12, top + 5, it.w - 24, 3)
    b.d(c.light, left + 12, top + 5, it.w - 24, 1)
    const way = Math.sign(it.goal || it.speed)
    const lit = it.pace !== 0
    for (let x = left + 20; x < left + it.w - 18; x += 16)
      for (let n = 0; n < 3; n++) {
        const u = way > 0 ? n : 2 - n
        b.d(lit ? '#86ffdc' : c.dark, x + u, top + 6 + n, 1, 1)
        b.d(lit ? '#86ffdc' : c.dark, x + u, top + 10 - n, 1, 1)
      }
    // Slats run along the top one way and along the bottom the other.
    const run = R(it.run)
    for (let u = wrap(run, 8); u < it.w; u += 8) {
      b.d(c.light, left + u, top + 1, Math.min(6, it.w - u), 2)
      b.d(c.rim, left + u, top, Math.min(6, it.w - u), 1)
    }
    for (let u = wrap(-run, 8); u < it.w - 2; u += 8) b.d(c.mid, left + u, top + 13, 3, 1)
    for (const x of [left + 6, left + it.w - 7]) roller(b, x, top + 7, it.run, c)
    if (it.when !== undefined || it.back !== undefined) pilot(b, it.x, top + 10, lit)
  },
}

function roller(b, x, y, run, c) {
  b.disk(ink, x, y, 6)
  b.disk(c.base, x, y, 5)
  b.disk(c.light, x, y - 1, 3)
  // A bolt goes round with it.
  const a = run / 5
  b.d(ink, x + 3 * Math.cos(a) - 1, y + 3 * S(a) - 1, 2, 2)
  b.d(c.rim, x - 2, y - 5, 4, 1)
  b.d(ink, x, y, 1, 1)
}

function stand(b, { x, foot, roof }, top, c) {
  if (foot === null) return chain(b, x, roof, top + 4)
  b.d(ink, x - 4, top + 12, 9, foot - top - 12)
  b.d(c.base, x - 3, top + 12, 7, foot - top - 12)
  b.d(c.light, x - 3, top + 12, 2, foot - top - 12)
  b.d(ink, x - 7, foot - 4, 15, 4)
  b.d(c.mid, x - 6, foot - 3, 13, 2)
}

function goalOf(it, w) {
  if (it.back !== undefined && w.meets(it, it.back)) return -it.speed
  return w.meets(it) ? it.speed : 0
}

/**
 * A belt that carries whatever stands on it. Leaping off in its direction she keeps its speed.
 * It fills one square in height; its letter is the middle square, or the one left of it. In a
 * hollow one square deep it lies level with the floor, higher up it stands on legs.
 *
 * - `wide` squares
 * - `speed` pixels a second, to the right; negative to the left. She runs 196
 * - `when` the signals it waits for
 * - `back` while this signal is on it runs the other way
 * - `style` 'wood', 'iron', 'stone', 'brass'
 *
 * @param {any} [options]
 */
export function belt({ wide = 5, speed = 70, when, back, style = 'iron', ...more } = {}) {
  return { kind: beltKind, speed, when, back, style, h: size, free: true, ...more, ...span(wide, more) }
}
