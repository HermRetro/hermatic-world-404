import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { alongOf, behindOf, seen, sound } from '../../kit/behind/stage.js'
import { great } from './hearing.js'

// Something like the Old One, but so long that it takes most of a minute to go by: a pale flank between the
// pillars of the far wall, and in front a frill as large as a sail. A deep note stops it, and it listens.
const R = Math.round
const S = Math.sin
const [long, tall, pace, stays, slice] = [1500, 130, 46, 5, 10]
const [ink, shade, body, light, rim] = ['#12142e', '#2b2a4f', '#3d3b63', '#4f4b76', '#8580a8']
const [dark, frond, tip] = ['#4b2f4c', '#8a5870', '#c98f98']

// It looks to the right: a tail of a third, then the same thick back for a long time, and a flat blind head.
const half = (x) => {
  const from = Math.min(1, x / 560) ** 0.7
  const head = x > long - 120 ? 1 - 0.62 * ((x - long + 120) / 120) ** 2.2 : 1
  return (46 * from + 2.5 * S(x * 0.055) * from) * head
}
let drawing = null
function flank() {
  if (drawing) return drawing
  drawing = canvas(long, tall)
  const { d, rnd } = brush(drawing.getContext('2d'), 913)
  for (let x = 0; x < long; x++) {
    const h = half(x)
    const [top, low] = [R(tall / 2 - h), R(tall / 2 + h * 0.86)]
    d(ink, x, top - 1, 1, low - top + 2)
    d(body, x, top, 1, low - top)
    d(light, x, top, 1, (low - top) * (0.3 + 0.04 * S(x * 0.09)))
    d(shade, x, low - (low - top) * 0.24, 1, (low - top) * 0.24)
    if (rnd() < 0.85) d(rim, x, top, 1, 1)
    // Soft joints, one behind the other, each a fold that does not go all the way down.
    const fold = x % 104
    if (fold < 3 && x > 200) d(fold ? shade : ink, x, top + 5 + fold * 2, 1, (low - top) * 0.6)
    if (fold === 4 && x > 200) d(rim, x, top + 14, 1, (low - top) * 0.36)
  }
  for (let n = 0; n < 150; n++) {
    const x = 260 + rnd() * (long - 420)
    d(n % 3 ? shade : rim, x, tall / 2 - half(x) * (0.7 - 1.1 * rnd()), 2 + rnd() * 3, 1)
  }
  // No eye. A long mouth that is shut.
  for (let x = long - 78; x < long - 6; x++) d(ink, x, tall / 2 + 9 + 4 * S((x - long) * 0.05), 1, 1)
  return drawing
}

export const otherOne = (options) => ({
  act: {
    name: 'other-one',
    large: true,
    passes: true,
    fade: 4,
    lasts: 24,
    start: (it) => Object.assign(it, { speed: 1, open: 0, until: -9, since: 0, gone: 0 }),
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - 380
      it.gone = 0
      it.since = w.time
      sound(it, w, 'giant', { volume: 0.7 })
    },
    // Without motion its flank is seen three times, each time a later part of it.
    hold(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + 130 + Math.floor(it.age / 4) * 240
      listen(it, w)
      it.open = w.time < it.until ? 1 : 0
    },
    step(it, w, dt) {
      listen(it, w)
      const stops = w.time < it.until
      it.speed += Math.max(-dt, Math.min(dt, (stops ? 0 : 1) - it.speed))
      it.open += Math.max(-dt * 0.8, Math.min(dt * 0.8, (stops ? 1 : 0) - it.open))
      const before = Math.floor(it.gone / 330)
      it.gone += pace * it.speed * dt
      it.x += pace * it.speed * dt
      if (Math.floor(it.gone / 330) !== before) sound(it, w, 'slither', { volume: 0.5 })
      if (seen(it, w).x - long > 400) it.over = true
    },
    paint(it, b, s) {
      const y = s.top + (s.bottom - s.top) * 0.42
      const t = s.w.reduced ? 0 : it.gone * 0.02
      const wave = (u) => 7 * S(u * 0.0105 - t)
      const image = flank()
      const left = R(it.x - long)
      const [from, to] = [Math.max(0, s.left - left), Math.min(long, s.right - left)]
      for (let u = Math.floor(from / slice) * slice; u < to; u += slice)
        b.ctx.drawImage(
          image,
          u,
          0,
          Math.min(slice, long - u),
          tall,
          left + u,
          R(y - tall / 2 + wave(u)),
          Math.min(slice, long - u),
          tall,
        )
      frill(it, b, s, it.x - 128, y + wave(long - 128))
    },
  },
  ...options,
})

function listen(it, w) {
  if (great(w, it.since) !== 'low') return
  it.since = w.time
  it.until = w.time + stays
}

// Seven fronds behind the head. Shut they lie along its back; open they stand like a hand held behind an ear,
// towards the place that sounds hollow.
function frill(it, b, s, x, y) {
  if (x < s.left - 160 || x > s.right + 160) return
  const spot = behindOf(it, s.w, it.hint)
  const goal = Math.atan2(spot.y - y, spot.x - x)
  const sway = s.w.reduced ? 0 : 0.05 * S(it.age * 0.8)
  for (let n = 0; n < 7; n++) {
    const shut = Math.PI + (n - 3) * 0.13
    const wide = goal + (n - 3) * 0.36
    const turn = ((((shut - wide) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI
    const a = shut - turn * it.open + sway * (n - 3)
    const far = (54 + 46 * it.open) * (1 - 0.05 * Math.abs(n - 3) ** 1.5)
    const [c, v] = [Math.cos(a), S(a)]
    b.line(dark, x, y, x + c * far, y + v * far, 5)
    b.line(frond, x, y, x + c * far, y + v * far, 2)
    for (let u = 16; u < far; u += 9)
      for (const side of [-1, 1]) {
        const w = (far - u) * 0.16 + 3
        b.line(
          frond,
          x + c * u,
          y + v * u,
          x + c * (u + 6) - v * side * w,
          y + v * (u + 6) + c * side * w,
        )
      }
    b.d(tip, x + c * far - 1, y + v * far - 1, 3, 3)
  }
}
