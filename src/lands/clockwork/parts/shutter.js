import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { chain, dust } from '../../kit/parts/movers/machinery.js'
import { speck } from '../../kit/paint/raster.js'
import { drawArrow } from '../look/wheel.js'
import { wayOf } from './train.js'

// The shutter before the round window: slats that go up behind the frame. One wheel of its train opens it and
// another shuts it, three seconds from end to end, and it stays wherever it was left. While it is open winter
// comes in, and that is the signal `cold`.
const R = Math.round
const ink = '#17101c'
const [wide, tall] = [164, 100]
const [a, b0] = [80, 48]
const slat = 10
const whole = 3

// Slats over the whole window, without its corners.
const slats = still(wide, tall, ({ d }) => {
  for (let y = 0; y < tall; y++) {
    const v = (y + 0.5 - tall / 2) / b0
    if (Math.abs(v) >= 1) continue
    const half = R(a * Math.sqrt(1 - v * v))
    const [left, n, u] = [wide / 2 - half, Math.floor(y / slat), y % slat]
    const tone = u === 0 ? '#d98a52' : u < 4 ? '#a8624a' : u < 8 ? '#85494a' : u === 8 ? '#4a2836' : ink
    d(tone, left, y, 2 * half, 1)
    if (u && u < 8)
      for (let k = 0; k < 7; k++) {
        const x = R(speck(n, k) * wide)
        if (Math.abs(x - wide / 2) < half - 8) d(u < 4 ? '#85494a' : '#6d3945', x, y, 5, 1)
      }
  }
  for (const x of [wide / 2 - 44, wide / 2 + 40]) {
    d(ink, x - 1, 12, 6, tall - 26)
    d('#605878', x, 12, 4, tall - 26)
    d('#a9a2c0', x, 12, 1, tall - 26)
  }
})

const kind = {
  // Behind the bars of the window, before the winter.
  layer: -7,
  start(it, w) {
    it.cold = !!w.on(it.land, 'cold')
    it.part = it.cold ? 1 : 0
    it.way = 0
    it.felt = 0
  },
  step(it, w, dt) {
    it.wheels ??= it.land.things.find((one) => one.name === it.by)
    // Both turn right: one winds the slats up, the other winds them down.
    const way = wayOf(it.wheels, 'opens') - wayOf(it.wheels, 'shuts')
    const before = it.part
    it.part = Math.max(0, Math.min(1, it.part + (way * dt) / whole))
    const moves = it.part !== before
    if (way !== it.way) {
      // Shut is shut already: it groans and does not move.
      if (way) w.noise(moves ? 'creak' : 'settle', it.x, it.y - 40)
      it.way = way
    }
    if (moves && Math.floor(it.part * 10) !== Math.floor(before * 10)) {
      w.noise('ratchet', it.x, it.y - 20, { pitch: 0.7 + it.part * 0.4, volume: 0.7 })
      if (it.part < 0.2 && way > 0) dust(w, it.x, it.y - 8, 60, 5)
    }
    if (moves && (it.part === 1 || it.part === 0)) w.noise('clank', it.x, it.y - tall)
    // Half open is as it was.
    const cold = it.part > 0.6 || (it.part > 0.4 && it.cold)
    if (cold !== it.cold) {
      it.cold = cold
      w.set(it.land, 'cold', cold, true)
      if (cold) w.call('gust', it.x, it.y - 40, it, 200)
    }
    if (cold && w.ticks % 500 === 0) w.noise('wind', it.x, it.y - 40, { volume: 0.5, range: 420 })
    it.felt = Math.max(0, Math.min(1, it.felt + (cold ? dt : -dt) / 2))
  },
  light: (it) => (it.part > 0.05 ? { x: it.x, y: it.y - 40, radius: 40 + 110 * it.part } : null),
  paint(it, b) {
    const up = R(it.part * (tall - 9))
    const [x, y] = [it.x, it.y - tall / 2 - 6]
    if (it.part > 0) emit(b.ctx, x, y, 60 + 80 * it.part, 0x8fc4e0, 0.5 * it.part)
    // What has gone up is folded behind the frame, so its lower edge is cut to the round of the window.
    const { ctx } = b
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - wide / 2, y - tall / 2, wide, tall - up)
    ctx.clip()
    slats(ctx, x, y + tall / 2)
    const edge = y + tall / 2 - up
    const v = Math.min(1, Math.abs(edge - y) / b0)
    const half = R(a * Math.sqrt(1 - v * v))
    b.d(ink, x - half, edge - 6, 2 * half, 6)
    b.d('#d98a52', x - half, edge - 5, 2 * half, 3)
    ctx.restore()
  },
  // The snow that comes in, and what tells her which way it goes.
  over(it, b, w, t) {
    if (!it.felt) return
    const time = w.reduced ? 0 : t
    for (let n = 0; n < 34 * it.felt; n++) {
      const [p, q] = [speck(n, 3), speck(n, 9)]
      const u = (p + time * (0.05 + 0.05 * q)) % 1
      const x = it.x + 70 - 330 * u + 8 * Math.sin(time * 1.3 + n)
      const y = it.y - 84 * q - 14 + 130 * u * (0.5 + p)
      if (y < it.y + 88) b.d(n % 3 ? '#a9d3d8' : '#e4f1ea', x, y, n % 4 ? 1 : 2, n % 4 ? 1 : 2)
    }
  },
}

/** `by` is the train with the wheels `opens` and `shuts`. Its foot is the lower edge of the window's frame. */
export const shutter = (more) => ({ kind, w: 176, h: 112, free: true, ...more })

// The iron by which the two wheels hang on the shutter, and a plate that says where it is going.
export const gearing = (it, b, w) => {
  const [x, y] = [R(it.x), R(it.y)]
  // The lower wheel turns in a slit.
  b.d(ink, x + 52, y - 1, 38, 4)
  b.d('#8a84a6', x + 52, y - 1, 38, 1)
  const beat = (name) => (wayOf(it, name) && !w.reduced ? R(w.time * 8) % 8 : 0)
  chain(b, x + 86, y - 96, y - 13, beat('opens'))
  chain(b, x + 71, y - 96, y - 88, beat('shuts'))
  drawArrow(b, x + 104, y - 74, wayOf(it, 'opens') - wayOf(it, 'shuts'), true)
}
