import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, cream } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { crystalRoof } from '../../../trails/cave-mouths.js'
import { speck } from '../../kit/paint/raster.js'
import { prompts } from '../../words.js'
import { block, blockOf, gap, ground, open } from './block.js'
import { places } from './places.js'

// The crystal curtain. Every four seconds it hums one of three notes and lights up as far down as the crystal
// is long that has the same one. The three hang on its other side, and it only wants to be answered.
const { left, right } = places.curtain
const R = Math.round
const S = Math.sin
const middle = (left + right) / 2
const every = 4
const lasts = 1.5
const roof = (x) => R(crystalRoof(x, ground(x)))
const violets = ['#4b3a7c', '#7b5fb8', '#a98ae0', '#dcc6ff']
const pale = ['#5d5aa0', '#9f8fdc', '#d3c4ff', '#fff5ff']
const red = '#c8434f'

/** The three crystals: how long they are, and their notes. Low is long. */
const bells = [
  { x: 4030, long: 92, note: 0 },
  { x: 4046, long: 66, note: 2 },
  { x: 4062, long: 40, note: 4 },
]
/** Down to there the curtain lights up for each of them: to the tip of the crystal, from the same roof. */
const depth = (n) => roof(bells[n].x) + 6 + bells[n].long - roof(middle)

// ---- strands

function shard({ d }, x, y, wide, tall, tones) {
  const [deep, mid, light, glint] = tones
  for (let v = 0; v < tall; v++) {
    const part = v < tall * 0.35 ? v / (tall * 0.35) : (tall - v) / (tall * 0.65)
    const half = Math.max(0, R((wide / 2) * part))
    d(ink, x - half - 1, y + v, 2 * half + 3)
    d(deep, x - half, y + v, 2 * half + 1)
    d(mid, x - half, y + v, half + 1)
    if (half) d(light, x - half, y + v)
  }
  d(ink, x, y - 1)
  d(glint, x - 1, y + R(tall * 0.3), 1, 2)
}

const wide = 13
const strands = Array.from({ length: 9 }, (_, n) => {
  const x = left + 2 + n * 5.6
  const top = roof(x) - 6
  const long = ground(x) - gap - top
  const images = [violets, pale].map((tones) => () => {
    const image = canvas(wide, long)
    const b = brush(image.getContext('2d'))
    let v = 3
    for (let i = 0; v < long; i++) {
      const tall = R(8 + 9 * speck(n, i, 3))
      b.d('#6d6a9c', 6, v - 3, 1, 3)
      if (v + tall < long) shard(b, 6, v, 3 + 2 * R(speck(n, i, 4) * 2), tall, tones)
      v += tall + 2
    }
    return image
  })
  return { x: R(x), top, long, images, n }
})
const imageOf = (strand, lit) => {
  const made = strand.images[lit]
  if (typeof made === 'function') strand.images[lit] = made()
  return strand.images[lit]
}

const ease = (u) => u * u * (3 - 2 * u)
// Tied back it is gathered at either side and falls straight from the knot.
const knot = 0.6
function aside({ x, n, long }, v, u) {
  const west = n < 5
  const side = west ? left - 5 + n * 1.4 : right + 5 - (8 - n) * 1.4
  const part = v / long
  const pull = part < knot ? S((part / knot) * (Math.PI / 2)) ** 1.6 : 1 - (part - knot) * 0.35
  return (side - x) * pull * ease(u)
}

function hang(ctx, it, w, t, u) {
  const since = w.time - it.hummed
  const lit = it.since === null && since < 1.5 ? depth(it.asks) + 6 : -1
  const run = w.time - it.run
  const shiver = it.shiver > 0 && !w.reduced ? it.shiver * 3 : 0
  for (const strand of strands) {
    const { x, top, long, n } = strand
    const played = run >= 0 && Math.abs(run / 0.07 - n) < 1.5
    for (let v = 0; v < long; v += 6) {
      const sway = w.reduced
        ? 0
        : (S(t * 0.9 + n * 0.7) * 1.4 * v) / long + S(t * 30 + n + v) * shiver * 0.5
      const at = R(x - 6 + aside(strand, v, u) + sway)
      const bright = played || v < lit ? 1 : 0
      const h = Math.min(6, long - v)
      ctx.drawImage(imageOf(strand, bright), 0, v, wide, h, at, top + v, wide, h)
    }
  }
}

// ---- the curtain

export const curtain = block({
  id: 'curtain',
  tall: 150,
  lasts,
  start(it, w) {
    it.asks = 0
    it.count = 0
    it.hummed = -9
    it.next = w.time + 1.5
    it.shiver = 0
    it.run = -9
    it.within = false
  },
  step(it, w, dt) {
    const h = w.hero
    it.shiver = Math.max(0, it.shiver - dt)
    const near = Math.abs(h.x - middle) < 330 && Math.abs(h.y - it.y) < 200
    if (it.since === null) {
      if (near) w.hold('glass', { id: it.id, pitch: 1, gain: 0.3, x: middle, y: it.y - 60, range: 320 })
      if (!near || w.time < it.next) return
      it.next = w.time + every
      it.hummed = w.time
      it.count++
      // Never the same one twice in a row, and never in a row one could count.
      it.asks = (it.asks + 1 + (speck(it.count, 5) > 0.5 ? 1 : 0)) % 3
      w.play(it, bells[it.asks].note, { name: 'hum', sound: 'crystal', up: 34, range: 300 })
      return
    }
    // From now on it plays a run whenever she goes through.
    const within = Math.abs(h.x - middle) < 26 && Math.abs(h.y - it.y) < 40
    if (within && !it.within && it.since === Infinity) {
      it.run = w.time
      it.shiver = 0.4
      for (const note of [0, 1, 2, 3, 4])
        w.play(it, h.vx < 0 ? 4 - note : note, {
          name: 'hum',
          sound: 'glass-note',
          aside: -20 + note * 10,
          up: 40,
          range: 200,
        })
    }
    it.within = within
  },
  freed: (it) => (it.within = true),
  light: (it) => ({ x: middle, y: it.y - 70, radius: it.since === null ? 70 : 40 }),
  paint(it, b, w, t, u) {
    hang(b.ctx, it, w, t, u)
    const hums = it.since === null ? Math.max(0, 1 - (w.time - it.hummed) / 1.5) : 0
    const deep = depth(it.asks)
    // How deep it sounds is how deep it shines.
    if (hums) {
      const y = roof(middle) + deep
      for (let x = left - 3; x < right + 5; x += 4) b.d(cream, x, y, 2, 1)
      emit(b.ctx, middle, y - deep / 2, 30 + deep * 0.5, '#c9a6ff', 0.6 + hums * 0.8)
    }
    emit(b.ctx, middle, it.y - 70, 90, '#8f6fe0', 0.55)
    if (u < 0.8) return
    // Two loops of Nell's thread.
    for (const [side, x] of [
      [-1, left - 3],
      [1, right + 4],
    ]) {
      const y = roof(x) + R((ground(x) - gap - roof(x)) * knot)
      b.d(ink, x - 5, y - 2, 11, 5)
      b.d(red, x - 4, y - 1, 9, 3)
      b.d('#f0776a', x - 4, y - 1, 9)
      b.d(red, x + side * 3, y + 2, 1, 6)
      b.d(red, x + side * 5, y + 2, 1, 4)
    }
  },
})

// ---- the three on the other side

const bodies = bells.map(({ long }) => {
  let image = null
  return (ctx, x, top) => {
    if (!image) {
      image = canvas(21, long + 2)
      shard(brush(image.getContext('2d')), 10, 1, 9 + long / 14, long, violets)
    }
    ctx.drawImage(image, x - 10, top)
  }
})

const crystal = {
  touchedBy:{fork:true,bobbin:true},
  // Each knot gets the width of its string's lane, even on the steep part of the cave.
  reach: 3,
  layer: 0,
  start: (it) => (it.struck = -9),
  prompt: () => prompts.strike,
  use(it, w) {
    it.struck = w.time
    w.play(it, it.note, { name: 'bell', sound: 'crystal', up: 44, range: 300 })
    const whole = blockOf(w, 'curtain')
    if (whole.since !== null) return 'operate'
    // Only what it has just asked for counts, and it has asked for something.
    if (w.time - whole.hummed < every && whole.asks === it.n) {
      whole.shiver = 0.8
      open(w, 'curtain')
    }
    return 'operate'
  },
  atop(it, b, w, t) {
    const { x, n, long } = it
    const age = w.time - it.struck
    const swing = w.reduced || age > 1.6 ? 0 : R(S(age * 14) * 3 * (1 - age / 1.6))
    const top = roof(x)
    b.d(ink, x - 3, top - 3, 7, 6)
    b.d('#6d6a9c', x - 2, top - 2, 5, 3)
    b.d('#6d6a9c', x, top + 2, 1, 5)
    bodies[n](b.ctx, x + swing, top + 6)
    // A cord to reach it by, with a knot in it.
    const from = top + 6 + long
    const to = it.y - 33
    b.d('#7a4350', x + swing, from, 1, 8)
    b.d('#7a4350', x + (swing >> 1), from + 8, 1, to - from - 8)
    b.d(ink, x - 2, to - 1, 5, 7)
    b.d(red, x - 1, to, 3, 5)
    b.d('#f0776a', x - 1, to, 3, 1)
    emit(b.ctx, x, top + 6 + long / 2, age < 1.2 ? 40 : 18, '#c9a6ff', age < 1.2 ? 1.2 : 0.5)
  },
}

export const crystals = bells.map(({ x, long, note }, n) => ({
  kind: crystal,
  id: 'curtain-' + ['long', 'middle', 'short'][n],
  x,
  y: ground(x),
  w: 10,
  h: 34,
  sign: { x: 0, y: -12 },
  long,
  note,
  n,
}))
