import { drift, tint } from '../../kit/paint/raster.js'
import { still } from '../../kit/paint/decor.js'
import { emit } from '../../../lighting/lights.js'
import { sweep } from '../../kit/parts/movers/machinery.js'
import { etched } from '../look/etch.js'
import { bitsAround } from './near.js'

// The dial of the great clock, from behind: twenty-four squares of milky glass in a web of brass, and the numerals
// the wrong way round. Its hands are stairs. They show the true hour, and she can walk about on them.
const R = Math.round
const full = 2 * Math.PI
const ink = '#17101c'
const [deep, dark, face, light, rim] = ['#3a2030', '#6d3945', '#a8624a', '#d98a52', '#ffe3a0']
const radius = 192
/** How far from the hub the twelve doors lie. */
export const doors = 176

// The glass by the hour: from the middle outwards.
const skies = {
  night: ['#5f86a8', '#456a92', '#33527c', '#264068', '#1d3256'],
  dawn: ['#f3c3a0', '#dba08e', '#b27e86', '#86647e', '#5f4f73'],
  day: ['#fff0c0', '#ffdca2', '#f3c389', '#d9a273', '#b98062'],
  dusk: ['#ffc98a', '#f0a273', '#cb7d6b', '#96606b', '#684b66'],
}
const partOf = (hour) =>
  hour < 5 || hour >= 21.5 ? 'night' : hour < 8 ? 'dawn' : hour < 17.5 ? 'day' : 'dusk'
const glows = { night: 0x6fa5d8, dawn: 0xffb08a, day: 0xffd9a0, dusk: 0xffa060 }

const panes = {}
const glass = (part) =>
  (panes[part] ??= etched(2 * radius, 2 * radius, (i, j) => {
    const [x, y] = [i - radius + 0.5, j - radius + 0.5]
    const far = Math.hypot(x, y)
    if (far > radius - 6) return 0
    const tones = skies[part]
    // Every pane has its own cloudiness.
    const pane = Math.floor((Math.atan2(y, x) / full) * 12 + 12.5)
    const cloud = (drift(x * 0.02 + pane * 7, y * 0.02, 17) - 0.5) * 1.6 + ((pane * 5) % 3) * 0.22
    const n = (far / radius) * 4.2 + cloud + ((i + j) % 2) * 0.24
    return tint(tones[Math.max(0, Math.min(4, Math.floor(n)))])
  }))

// Strokes of the numerals, a letter seven by nine.
const letters = {
  I: [[3, 0, 3, 9]],
  V: [
    [0, 0, 3, 9],
    [6, 0, 3, 9],
  ],
  X: [
    [0, 0, 6, 9],
    [6, 0, 0, 9],
  ],
}
const wideOf = { I: 4, V: 8, X: 8 }
const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
// Seen from behind the hours go round to the left.
export const spot = (part, far) => [-far * Math.sin(part * full), -far * Math.cos(part * full)]

const web = still(2 * radius + 40, 2 * radius + 40, ({ d, disk, line }, w) => {
  const c = w / 2
  const ring = (r, tones) => {
    for (let n = 0; n < r * 7; n++) {
      const a = (n / (r * 7)) * full
      const [s, k] = [Math.sin(a), Math.cos(a)]
      for (const [i, tone] of tones.entries()) d(tone, c + (r + i) * k, c + (r + i) * s, 1, 1)
    }
  }
  for (let n = 0; n < 12; n++) {
    const [x0, y0] = spot((n + 0.5) / 12, 60)
    const [x1, y1] = spot((n + 0.5) / 12, radius - 6)
    line(ink, c + x0, c + y0, c + x1, c + y1, 6)
    line(face, c + x0, c + y0, c + x1, c + y1, 4)
    line(light, c + x0 - 1, c + y0, c + x1 - 1, c + y1, 1)
  }
  ring(58, [ink, light, face, face, ink])
  ring(112, [ink, face, face, ink])
  ring(radius - 8, [ink, deep, dark, face, face, light, rim, light, face, face, dark, deep, ink])
  for (let n = 0; n < 60; n++) {
    const [x, y] = spot(n / 60, radius - 15)
    d(ink, c + x - 1, c + y - 1, n % 5 ? 3 : 5, n % 5 ? 3 : 5)
  }
  for (const [n, word] of numerals.entries()) {
    const [x, y] = spot(n / 12, 138)
    const wide = [...word].reduce((sum, one) => sum + wideOf[one], 0) - 1
    let u = c + x + R(wide)
    for (const one of word) {
      // From behind: the first letter is on the right, and each is its own mirror.
      for (const [a, b, e, f] of letters[one])
        for (const [tone, thick] of [[ink, 4]]) line(tone, u - 2 * a, c + y - 9 + 2 * b, u - 2 * e, c + y - 9 + 2 * f, thick)
      u -= 2 * wideOf[one]
    }
    // Twelve round doors, all shut.
    const [p, q] = spot(n / 12, doors)
    disk(ink, c + p, c + q, 21)
    disk(rim, c + p, c + q, 19)
    disk(face, c + p + 1, c + q + 1, 17)
    disk(ink, c + p, c + q, 14)
    disk('#4e2d4c', c + p, c + q, 13)
    disk('#6d3f63', c + p - 1, c + q - 1, 11)
    disk('#4e2d4c', c + p, c + q, 9)
    d(rim, c + p - 9, c + q, 3, 3)
  }
}) // prettier-ignore

/** Where the hands are, in parts of a turn, from `w.sky.clock()`. */
export const partsOf = (hour) => ({ minute: hour % 1, hour: (hour / 12) % 1 })
// What it shows is the true hour, but for a moment after something has pushed the hand back: `slip` is in hours.
const shownOn = (dial, w) => w.sky.clock() - (dial.slip ?? 0)
/** A place on the minute hand, `far` from the hub, in the world. */
export function minuteAt(dial, w, far = 130) {
  const [u, v] = spot(partsOf(shownOn(dial, w)).minute, far)
  return [dial.x + u, dial.y + v]
}

function hand(b, x, y, part, far, wide) {
  const [u, v] = spot(part, far)
  const [s, c] = [Math.sin(part * full), Math.cos(part * full)]
  for (const side of [-1, 1]) {
    const [p, q] = [side * wide * c, -side * wide * s]
    b.line(ink, x + p, y + q, x + u + p, y + v + q, 5)
    b.line(dark, x + p, y + q, x + u + p, y + v + q, 3)
    b.line(face, x + p - 1, y + q, x + u + p - 1, y + v + q, 1)
  }
  b.disk(ink, x + u, y + v, wide + 5)
  b.disk(face, x + u, y + v, wide + 3)
  b.disk(ink, x + u, y + v, wide - 1)
}

const dialKind = {
  always: true,
  layer: -7,
  start(it, w) {
    for (const one of it.treads ?? []) w.remove(one)
    const tread = (which, far, wide = 20) =>
      w.add(it.land, {
        kind: treadKind,
        era: it.era,
        dial: it,
        which,
        far,
        w: wide,
        h: 8,
        free: true,
        x: it.x,
        y: it.y,
      })
    it.treads = [
      tread('hub', 0, 48),
      ...Array.from({ length: 10 }, (_, n) => tread('minute', 28 + n * 15)),
      ...Array.from({ length: 6 }, (_, n) => tread('hour', 28 + n * 15)),
    ]
  },
  light: (it) => ({ x: it.x, y: it.y, radius: 300 * (it.lit ?? 1) }),
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const hour = w.sky.clock()
    const part = partOf(hour)
    b.ctx.drawImage(glass(part), x - radius, y - radius)
    // The sun or the moon is a blur that crosses it once from right to left.
    const across = part === 'night' ? ((hour + 2.5) % 24) / 7.5 : (hour - 5) / 16.5
    const [u, v] = [x + 120 - 240 * across, y + 20 - 90 * Math.sin(Math.PI * across)]
    b.ctx.globalAlpha = 0.3
    for (const r of [40, 30, 22]) b.disk(part === 'night' ? '#d5f2ea' : '#fff6cf', u, v, r)
    b.ctx.globalAlpha = 1
    web(b.ctx, x, y + radius + 20)
    // Behind door XI somebody can put its lamps out, one by one.
    emit(b.ctx, x, y, 330, glows[part], (part === 'night' ? 0.5 : 0.7) * (it.lit ?? 1))
  },
}

/** The fourth tread of the hour hand has a piece missing, until that is back. */
const lacks = (it, w) => it.which === 'hour' && it.far === gap && !w.found.has('home:clockwork-2')
/** How far from the hub that tread is. */
export const gap = 73

const treadKind = {
  always: true,
  layer: -2,
  grip: 1,
  steps: 'metal',
  start(it, w) {
    ;[it.x, it.y] = goalOf(it, w)
    it.there = clear(it, w)
  },
  box(it) {
    if (!it.there) return null
    const [x, y] = [R(it.x), R(it.y)]
    return { left: x - it.w / 2, right: x + it.w / 2, top: y - 4, bottom: y + 2, ledge: true }
  },
  step(it, w) {
    sweep(w, it, ...goalOf(it, w))
    it.there = clear(it, w)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.which === 'hub') {
      const { minute, hour } = partsOf(shownOn(it.dial, w))
      hand(b, x, y, hour, 116, 6)
      hand(b, x, y, minute, 170, 5)
      if (w.found.has('home:clockwork-2')) {
        // Whole again, the hour hand carries a lamp at its tip.
        const [u, v] = spot(hour, 116)
        b.disk('#fff3bb', x + u, y + v, 5)
        emit(b.ctx, x + u, y + v, 90, 0xffd9a0, 0.9)
      }
      b.disk(ink, x, y, 21)
      b.disk(light, x, y, 19)
      b.disk(face, x + 1, y + 1, 17)
      b.disk(dark, x, y + 2, 9)
    }
    if (lacks(it, w)) return
    b.d(ink, x - it.w / 2 - 1, y - 5, it.w + 2, 7)
    b.d(it.there ? face : deep, x - it.w / 2, y - 4, it.w, 5)
    if (!it.there) return
    b.d(light, x - it.w / 2, y - 4, it.w, 2)
    b.d(rim, x - it.w / 2, y - 4, it.w, 1)
  },
}

function goalOf(it, w) {
  const { x, y } = it.dial
  if (it.which === 'hub') return [x, y]
  const [u, v] = spot(partsOf(shownOn(it.dial, w))[it.which], it.far)
  return [x + u, y + v]
}

// Near the ground a tread folds away, or somebody would be pressed between them.
const clear = (it, w) => it.which === 'hub' || (!lacks(it, w) && !bitsAround(w, it.x, it.y, 26, 48))

/** `x, y` is the hub, in pixels of the world. */
export const dial = (more) => ({ kind: dialKind, w: 2 * radius, h: 2 * radius, free: true, ...more })
