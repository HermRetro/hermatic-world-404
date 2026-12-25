import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { gravel, ink, mix, paper, plaster, wood } from '../look/tones.js'
import { dry } from './line.js'
import { onSide } from './sides.js'

// The great hearth of the hall, five squares wide, and its slab with a crack in it. No fire has burned in it for
// a long time: somebody has lit one beside it. What is a pebble in the sea comes down here as large as it is wide.
const R = Math.round
const radius = 40
const wide = 116
const tall = 204
const opening = { left: 18, top: 114, w: 80 }
const lintel = tall - opening.top

const stone = { light: '#a08263', face: '#73584f', shade: '#4a3640', dark: '#33253a' }

const mantel = still(wide, tall, ({ d, disk }, w, h) => {
  const { left, top, w: gap } = opening
  // The breast above it, boarded, with a cornice where it goes back into the wall of books.
  d(ink, left - 5, 0, gap + 10, 10)
  d(wood.light, left - 4, 1, gap + 8, 4)
  d(wood.rim, left - 4, 1, gap + 8)
  d(wood.face, left - 4, 5, gap + 8, 4)
  d(ink, left - 1, 10, gap + 2, top - 22)
  d(wood.face, left, 10, gap, top - 23)
  d(wood.shade, left, 10, gap, 3)
  for (const u of [left + 4, left + 68]) {
    d(wood.shade, u, 18, 8, top - 38)
    d(wood.light, u + 7, 18, 1, top - 38)
    d(wood.light, u, top - 21, 8)
  }
  // A picture hangs there: a white house at the bottom of a sea, and its chimney smokes.
  const [x, y] = [left + 16, 22]
  d(ink, x - 1, y - 1, 50, 58)
  d(wood.gold, x, y, 48, 56)
  d(wood.rim, x, y, 48, 1)
  d(wood.light, x, y + 55, 48, 1)
  d(ink, x + 4, y + 4, 40, 48)
  d('#1f5a66', x + 5, y + 5, 38, 46)
  d('#2f7f86', x + 5, y + 5, 38, 14)
  d(gravel[2], x + 5, y + 44, 38, 7)
  d(gravel[3], x + 5, y + 44, 38, 1)
  d(ink, x + 14, y + 29, 24, 15)
  d(plaster[2], x + 15, y + 30, 22, 14)
  d(plaster[3], x + 15, y + 30, 22, 1)
  d(plaster[2], x + 18, y + 25, 4, 5)
  for (const u of [18, 25, 32]) d(wood.rim, x + u, y + 35, 3, 5)
  for (const [u, v, r] of [
    [20, 22, 1],
    [22, 18, 2],
    [26, 13, 2],
    [31, 9, 3],
  ])
    disk(plaster[3], x + u, y + v, r)
  // The shelf, with nothing on it but a round clean place in the dust.
  d(ink, 2, top - 14, w - 4, 9)
  d(stone.light, 3, top - 13, w - 6, 2)
  d(stone.face, 3, top - 11, w - 6, 4)
  d(stone.shade, 3, top - 7, w - 6, 1)
  // Its lintel and its two sides.
  d(ink, 5, top - 5, w - 10, h - top + 5)
  d(stone.face, 6, top - 5, w - 12, 5)
  d(stone.shade, 6, top - 1, w - 12, 1)
  for (const u of [6, left + gap + 1]) {
    d(stone.face, u, top, 11, h - top)
    d(stone.light, u, top, 2, h - top)
    d(stone.shade, u + 9, top, 2, h - top)
    for (let v = top + 14; v < h - 6; v += 19) d(stone.dark, u, v, 11, 1)
    d(stone.light, u - 1, h - 7, 13, 2)
    d(stone.face, u - 1, h - 5, 13, 5)
  }
  // Inside it is as black as a hundred winters make it.
  d('#1c1526', left, top, gap, h - top)
  for (let v = top + 3; v < h; v += 7)
    for (let u = ((v / 7) & 1) * 7; u < gap; u += 14) {
      const high = (v - top) / (h - top)
      d(mix('#231a2c', '#3f2b36', high), left + u + 1, v, Math.min(12, gap - u - 1), 5)
    }
  d(ink, left, top, gap, 3)
})

// A pebble as large as a wardrobe. Nobody would call it one from here.
let image = null
function pebble() {
  if (image) return image
  image = canvas(2 * radius + 2, 2 * radius + 2)
  const { disk, d } = brush(image.getContext('2d'), 9)
  const c = radius + 1
  disk(ink, c, c, radius)
  disk(gravel[1], c, c, radius - 1)
  disk(gravel[2], c - 2, c - 3, radius - 5)
  disk(gravel[3], c - 6, c - 9, radius - 14)
  disk(gravel[4], c - 12, c - 17, 10)
  disk(gravel[3], c - 10, c - 14, 9)
  for (let n = 0; n < 60; n++) {
    const a = n * 2.4
    const r = 4 + ((n * 7) % 31)
    d(gravel[n % 3 ? 1 : 4], c + R(r * Math.cos(a)), c + R(r * Math.sin(a)), 2, 1)
  }
  return image
}

const soot = ['#33253a', '#4a3640', '#1c1526']
const from = -4

function lands(it, w) {
  it.act = 'cracks'
  it.for = 0
  w.call('thud', it.x, it.y, { weight: 99, w: 80, h: 80 }, 900)
  w.noise('giant', it.x, it.y, { range: 1300 })
  if (!w.reduced && Math.abs(w.hero.x - it.x) < 900) w.shake = Math.max(w.shake, 0.6)
  w.puff({
    x: it.x,
    y: it.y - 4,
    vy: -30,
    spread: 120,
    wide: 40,
    count: 22,
    gravity: 60,
    size: 3,
    colors: soot,
  })
}

function bursts(it, w) {
  it.act = null
  const { load } = it
  it.load = null
  const colors = [gravel[2], gravel[3], gravel[4]]
  const middle = { x: it.x, y: it.y - radius, wide: 34, high: 30 }
  w.puff({ ...middle, vy: -60, spread: 130, count: 44, gravity: 300, life: 1.2, size: 3, colors })
  w.puff({ ...middle, vy: -20, spread: 60, count: 26, gravity: 120, life: 1.7, size: 2, colors })
  w.noise('smash', it.x, it.y)
  // The pebble itself is where pebbles are.
  load.gone = false
  w.begin(load)
  done(w, it, { y: it.y })
}

const kind = {
  always: true,
  layer: -2,
  start(it, w) {
    it.act = it.load = null
    it.for = 0
    it.land.state.hearth = it
    // The chimney of the other side hands over what went into it.
    it.comes = (world, load) => {
      Object.assign(it, { act: 'rumbles', for: 0, low: from, speed: 0, load })
      world.noise('rumble', it.x, it.y - 90, { range: 900 })
    }
  },
  step(it, w, dt) {
    if (!it.act) return
    it.for += dt
    // Who has just let go of something in the water is on her way up already.
    if (Math.abs(w.hero.x - it.x) < 640) w.glance(it.x + 60, it.y - 90, 1.2)
    if (it.act === 'rumbles') {
      // First only soot, as if somebody sat in it.
      if (w.ticks % 9 === 0)
        w.puff({
          x: it.x,
          y: it.y - lintel + 8,
          vy: 20,
          spread: 14,
          wide: 34,
          count: 3,
          gravity: 160,
          colors: soot,
        })
      if (it.for > 1) it.act = 'falls'
    } else if (it.act === 'falls') {
      // It is a close fit.
      it.speed = Math.min(300, it.speed + 420 * dt)
      it.low += it.speed * dt
      if (it.low >= lintel) lands(it, w)
    } else if (it.for > 0.55) bursts(it, w)
  },
  paint(it, b, w) {
    onSide(b, it, dry, [it.x - wide / 2, it.x + wide / 2], () => {
      mantel(b.ctx, it.x, it.y)
      if (w.kept(it)) sand(it, b)
      if (it.act !== 'falls' && it.act !== 'cracks') return
      const low = it.act === 'falls' ? it.low : lintel
      const top = it.y - lintel
      // Only what has come out under the lintel can be seen.
      const hidden = Math.max(0, 2 * radius - low)
      const seen = 2 * radius + 1 - hidden
      if (seen <= 0) return
      const y = R(top + low - 2 * radius + hidden)
      b.ctx.drawImage(pebble(), 0, hidden, 82, seen, R(it.x - radius - 1), y, 82, seen)
      if (it.act === 'cracks')
        for (let n = 0; n < 30; n++) {
          const u = R(9 * Math.sin(n * 0.9) + n * 0.3)
          if (n < it.for * 60) b.d(ink, it.x + u, it.y - 76 + n * 2, 2, 3)
        }
    })
  },
  // On top of the slab, which is a hatch of its own.
  over(it, b, w) {
    if (!w.kept(it)) onSide(b, it, dry, [it.x - 40, it.x + 40], () => crack(it, b))
  },
}

// One mark for every square, as on a ruler, and a crack from the third.
function crack(it, { d }) {
  for (let n = 0; n < 5; n++) d(ink, it.x - 33 + n * 16, it.y, 2, n === 2 ? 5 : 3)
  for (let n = 0; n < 17; n++) d(ink, it.x - 20 + n * 2 + (n % 3), it.y + 1 + ((n * 5) % 4), 3, 1)
  for (let n = 0; n < 7; n++) d(paper.shade, it.x - 14 + n * 5, it.y + 2 + ((n * 5) % 3), 2, 1)
}
function sand(it, { d }) {
  for (const side of [-1, 1])
    for (let v = 0; v < 5; v++) {
      const long = 15 - v * 3
      const u = side < 0 ? it.x - 40 : it.x + 40 - long
      d(gravel[v > 2 ? 4 : 3 - (v === 0 ? 1 : 0)], u, it.y - 1 - v, long, 1)
    }
}

export const hearth = (options) => ({ kind, w: 80, h: 20, free: true, ...options })
