import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { speck } from '../../paint/raster.js'
import { brush, ink, plum, rose, peach, cream } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { embers, spread, ash, flame } from './flames.js'

const R = Math.round

const seeded = (x, y) => {
  let n = 0
  return () => speck(x, y, 60 + n++)
}

// Old canes that rose, bent over and took root again, with leaves caught in between.
function brambles({ d, disk, line }, w, h, chance) {
  const lumps = Math.max(3, R(w / 11))
  const heap = []
  for (let n = 0; n < lumps; n++) {
    const r = 7 + chance() * 3
    const x = r + 2 + ((n + 0.5 + (chance() - 0.5) * 0.4) / lumps) * (w - 2 * r - 4)
    for (let y = h - 5; y > r + 2 + chance() * h * 0.12; y -= r * 0.95)
      heap.push([Math.max(r + 1, Math.min(w - r - 2, x + (chance() - 0.5) * 7)), y, r])
  }
  for (const [x, y, r] of heap) disk(ink, x, y, r + 1)
  for (const [x, y, r] of heap) disk('#182540', x, y, r)
  for (const [n, [x, y, r]] of heap.entries()) {
    disk('#213c4b', x - 1, y - 2, r * 0.7, r * 0.55)
    if (n % 2) continue
    d('#35605c', x - 4, y - r * 0.5 - 2, 6)
    d('#35605c', x - 5, y - r * 0.5 - 1, 4)
    d('#5d8c70', x - 3, y - r * 0.5 - 2, 3)
  }
  const canes = Math.max(3, R(w / 10))
  for (let n = 0; n < canes; n++) {
    // Neighbours reach over each other, high ones between low ones.
    const span = w * (0.34 + 0.24 * chance())
    const start = 3 + (((n * 2) % canes) / (canes - 1)) * (w - 8 - span)
    const [from, to] = n % 2 ? [start, start + span] : [start + span, start]
    const tall = h * (n % 2 ? 0.8 - 0.25 * chance() : 0.42 + 0.2 * chance())
    const [dark, light] = n % 2 ? ['#5d3049', '#8d4755'] : ['#7a3a4c', '#bf7161']
    const at = (u) => [from + (to - from) * u, h - 2 - tall * Math.sin(Math.PI * u ** 0.8) ** 0.7]
    const along = (tone, by, wide) => {
      for (let u = 0; u < 1; u += 0.05) {
        const [x, y] = at(u)
        const [X, Y] = at(u + 0.05)
        line(tone, x + by, y + by, X + by, Y + by, wide)
      }
    }
    along(ink, -1, 4)
    along(dark, 0, 2)
    along(light, 0, 1)
    for (let u = 0.08; u < 0.95; u += 0.11) {
      const [x, y] = at(u)
      const side = R(u * 9) % 2 ? 2 : -2
      d(ink, x + side - 1, y - 2, 3, 3)
      d('#ffb27e', x + side, y - 1, 1, 2)
    }
  }
  // Leaves that turned, and a few berries.
  for (let n = 0; n < w * 0.28; n++) {
    const [x, y, r] = heap[Math.floor(chance() * heap.length)]
    const [u, v] = [x + (chance() - 0.5) * r * 1.6, y + (chance() - 0.6) * r * 1.4]
    if (n % 4 === 0) {
      d(ink, u - 1, v - 1, 4, 4)
      d('#a45658', u, v, 2, 2)
      d('#ee9b68', u, v)
    } else {
      d('#35605c', u, v, 4, 2)
      d('#79a878', u + 1, v, 2)
    }
  }
}

function web({ d, line }, w, h, chance) {
  const tone = '#8f9cbd'
  const cx = w * 0.52
  const cy = h * 0.44
  const ends = [
    [0, 0],
    [w * 0.5, 0],
    [w - 1, 0],
    [w - 1, h * 0.5],
    [w - 1, h - 1],
    [w * 0.46, h - 1],
    [0, h - 1],
    [0, h * 0.5],
  ]
  for (const [x, y] of ends) line(tone, cx, cy, x, y)
  for (const p of [0.22, 0.42, 0.62, 0.84])
    for (const [i, [x, y]] of ends.entries()) {
      const [X, Y] = ends[(i + 1) % ends.length]
      const a = [cx + (x - cx) * p, cy + (y - cy) * p]
      const z = [cx + (X - cx) * p, cy + (Y - cy) * p]
      // Every thread hangs a little towards the middle.
      const m = [(a[0] + z[0]) / 2 + (cx - (a[0] + z[0]) / 2) * 0.16, (a[1] + z[1]) / 2 + 1]
      line('#6b7599', a[0], a[1], m[0], m[1])
      line(tone, m[0], m[1], z[0], z[1])
    }
  for (let n = 0; n < w * 0.3; n++) {
    const [x, y] = ends[R(chance() * 7)]
    const p = 0.2 + chance() * 0.7
    d(cream, cx + (x - cx) * p, cy + (y - cy) * p)
  }
  // Somebody was wrapped up here for later.
  d(ink, cx + 4, cy + 3, 5, 7)
  d('#c9d2e4', cx + 5, cy + 4, 3, 5)
  d(tone, cx + 5, cy + 6, 3)
}

function rope({ d }, w, h) {
  const x = R(w / 2)
  d('#452b3e', x - 3, 0, 6, h - 8)
  for (let y = 0; y < h - 8; y++) {
    const twist = y % 6
    d('#d48a59', x - 2, y, 4)
    d(twist < 3 ? '#ffcc87' : '#a8624c', x - 2 + (twist >> 1), y, 1)
    d('#a8624c', x + 1, y)
  }
  for (let y = 8; y < h - 14; y += 31) {
    d(ink, x - 4, y, 8, 5)
    d(rose, x - 3, y + 1, 6, 3)
    d(peach, x - 3, y + 1, 4)
  }
  // Its end has come undone.
  for (const [u, n] of [
    [-3, 5],
    [-1, 8],
    [1, 6],
    [3, 4],
  ]) {
    d('#452b3e', x + u - 1, h - 9, 3, n + 1)
    d('#d48a59', x + u, h - 9, 1, n)
  }
}

function paper({ d, line }, w, h, chance) {
  for (let y = h - 6; y > 2; y -= 5) {
    const half = w / 2 - 2 - chance() * 5 - (1 - y / h) * w * 0.18
    const x = w / 2 + (chance() - 0.5) * 6
    d(ink, x - half - 1, y - 2, 2 * half + 2, 9)
    d('#c79a86', x - half, y - 1, 2 * half, 7)
    d('#ffe9c4', x - half, y - 1, 2 * half - 2, 4)
    d(cream, x - half, y - 1, 2 * half)
    for (let k = 0; k < 3; k++)
      d('#8a6a78', x - half + 3 + chance() * half, y + 1 + (k % 2) * 2, 4 + chance() * 6)
  }
  line('#a45658', w * 0.5, 2, w * 0.56, h - 1, 2)
}

function boards({ d, line }, w, h, chance) {
  for (const x of [2, w - 7]) {
    d(ink, x - 1, 0, 7, h)
    d('#694459', x, 0, 5, h)
    d(rose, x, 0, 1, h)
  }
  for (let y = 5; y < h - 6; y += 13) {
    const tilt = (chance() - 0.5) * 7
    line(ink, 0, y + tilt, w - 9, y - tilt, 9)
    line('#975049', 1, y + tilt + 1, w - 8, y - tilt + 1, 6)
    line(rose, 1, y + tilt + 1, w - 5, y - tilt + 1, 3)
    line(peach, 1, y + tilt + 1, w - 2, y - tilt + 1)
    for (const x of [4, w - 5]) d(ink, x, y + 4 + (x < 9 ? tilt : -tilt), 2, 2)
  }
}

const looks = {
  brambles: { paint: brambles, solid: true, burns: 1.1 },
  web: { paint: web, solid: true, burns: 0.45, pace: 90 },
  rope: { paint: rope, solid: false, burns: 0.7, w: 8, h: 64, hang: true },
  paper: { paint: paper, solid: false, burns: 0.8, h: 16 },
  boards: { paint: boards, solid: true, burns: 1.5, pace: 34 },
}
const patch = 8

/**
 * Something that catches fire, burns away from where it was touched and stays gone. `look` is 'brambles',
 * 'web' or 'boards' (all three stand in the way), 'rope' (hangs from the roof) or 'paper' (a heap).
 *
 * - `w`, `h` its size, best in whole squares
 * - `keep` stays burnt for good (true)
 * - `sets` a signal that turns on when it is gone, for whatever hung on it or waited behind it
 * - `wet` it only steams: true, or the name of a signal that says so, '!drained' for example
 */
export function burnable({ look = 'brambles', w, h, keep = true, sets, wet = false, ...more }) {
  const matter = looks[look]
  const { burns, pace = 60 } = matter
  w ??= matter.w ?? 32
  h ??= matter.h ?? 48
  const hang = more.hang ?? !!matter.hang
  const top = (it) => R(it.y) - (hang ? 0 : h)
  let image = null
  const picture = () => {
    if (!image) {
      image = canvas(w, h)
      matter.paint(brush(image.getContext('2d'), 71), w, h, seeded(w * 7 + look.length, h))
    }
    return image
  }
  const damp = (it, world) => wet && (wet === true || world.meets(it, wet))
  const longest = (it) =>
    Math.max(...[0, w].flatMap((x) => [0, h].map((y) => Math.hypot(x - it.atX, y - it.atY)))) / pace +
    burns
  // Its light swells as it catches and sinks into the embers.
  const blaze = (it) =>
    (50 + Math.max(w, h) * 0.7) * Math.min(1, 0.4 + it.since * 2, 0.3 + (it.last - it.since) * 1.5)
  const caughtAt = (it, x, y) => Math.hypot(x + 4 - it.atX, y + 4 - it.atY) / pace + speck(x, y, 3) * 0.2
  return {
    ...more,
    w,
    h,
    hang,
    kind: {
      layer: 3,
      returns: !keep,
      bounds: (it) => ({ left: it.x - w / 2, right: it.x + w / 2, top: top(it), bottom: top(it) + h }),
      start(it, world) {
        it.since = world.kept(it) ? Infinity : -1
        it.steam = 0
      },
      cold: (it, world) => it.since < 0 && !damp(it, world),
      kindle(it, world, x, y) {
        if (it.since >= 0) return false
        if (damp(it, world)) {
          if (world.time - it.steam < 0.7) return false
          it.steam = world.time
          world.noise('hiss', x, y)
          world.puff({
            x,
            y,
            vy: -30,
            spread: 10,
            count: 7,
            gravity: -30,
            life: 1,
            colors: ['#dff7ee', '#8993ae'],
          })
          return false
        }
        it.since = 0
        it.atX = Math.max(0, Math.min(w, x - it.x + w / 2))
        it.atY = Math.max(0, Math.min(h, y - top(it)))
        it.last = longest(it)
        return true
      },
      step(it, world, dt) {
        if (it.since < 0 || it.since === Infinity) return
        it.since += dt
        const beat = R(it.since / dt)
        const left = it.x - w / 2
        if (beat % 9 === 0) {
          // One burning patch at a time throws its embers and reaches for its neighbours.
          const x = Math.floor(speck(beat, 1) * (w / patch)) * patch
          const y = Math.floor(speck(beat, 2) * (h / patch)) * patch
          const age = it.since - caughtAt(it, x, y)
          if (age > 0 && age < burns) {
            world.puff({
              x: left + x + 4,
              y: top(it) + y,
              vy: -46,
              count: 2,
              glow: true,
              gravity: -20,
              colors: embers,
            })
            spread(world, left + x + 4, top(it) + y + 4, 9, it)
          }
        }
        if (beat % 50 === 1) world.noise('burn', it.x, top(it) + h / 2)
        if (it.since < it.last) return
        it.since = Infinity
        if (keep) world.keep(it)
        if (sets) world.set(it.land, sets, true, keep)
        world.puff({
          x: it.x,
          y: top(it) + h - 6,
          vy: -20,
          spread: 16,
          wide: w / 2,
          count: 14,
          gravity: -12,
          life: 1.3,
          colors: ash,
        })
      },
      box: (it) =>
        matter.solid && it.since < (it.last ?? 1) * 0.6
          ? { left: it.x - w / 2, right: it.x + w / 2, top: top(it), bottom: top(it) + h }
          : null,
      light(it) {
        if (it.since < 0 || it.since === Infinity) return null
        return { x: it.x, y: top(it) + h / 2, radius: blaze(it), hot: true }
      },
      paint(it, b, world, t) {
        const left = R(it.x - w / 2)
        const high = top(it)
        if (it.since < 0) {
          b.ctx.drawImage(picture(), left, high)
          if (damp(it, world)) drips(b, left, high, w, h, world.reduced ? 0.4 : t)
          return
        }
        // Only its roots are left, black and short.
        if (!hang)
          for (let x = 3; x < w - 2; x += 5 + R(speck(x, w) * 5)) {
            const tall = 2 + R(speck(x, h, 4) * 4)
            b.d(ink, left + x - 1, high + h - tall, 3, tall)
            b.d(plum, left + x, high + h - tall, 1, tall - 1)
          }
        if (it.since === Infinity) return
        burningParts(it, b, left, high, world.reduced ? 0 : t)
        emit(b.ctx, it.x, high + h / 2, blaze(it), undefined, 1.35)
      },
    },
  }

  function burningParts(it, b, left, high, t) {
    const hot = []
    for (let y = 0; y < h; y += patch)
      for (let x = 0; x < w; x += patch) {
        const age = it.since - caughtAt(it, x, y)
        if (age > burns) continue
        const wide = Math.min(patch, w - x)
        const tall = Math.min(patch, h - y)
        b.ctx.drawImage(picture(), x, y, wide, tall, left + x, high + y, wide, tall)
        if (age > 0) hot.push([x, y, age / burns])
      }
    // Not every patch has a flame of its own, and no two are alike.
    for (const [x, y, u] of hot) {
      const wild = speck(x, y, 5)
      if (wild < 0.45) continue
      const size = (0.2 + 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.15))) * (0.35 + wild)
      const aside = R((speck(x, y, 6) - 0.5) * 9)
      flame(b, left + x + 4 + aside, high + y + 8 - R(speck(x, y, 7) * 6), size, t + wild * 6)
    }
  }
}

function drips({ d }, left, top, w, h, t) {
  for (let n = 0; n < w / 9; n++) {
    const x = left + 3 + R(speck(n, w, 8) * (w - 7))
    const from = speck(n, h, 9)
    const u = (t * 0.5 + from) % 1
    d('#5fb7c6', x, top + R(h * (0.1 + 0.6 * from)), 2)
    d('#a5f3ee', x, top + R(h * (0.1 + 0.9 * u)), 1, 2)
  }
}
