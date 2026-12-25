import { once, smooth } from '../../kit/behind/marks.js'
import { sound } from '../../kit/behind/stage.js'
import { toward } from '../../kit/numbers.js'
import { quietly, seen } from './calm.js'

// Right before our eyes somebody hauls in a rope as thick as a tree. After a long while comes its knot, and then an
// anchor. Nobody up there has ever been seen. While she sits still they stop, as if they had heard something.
const R = Math.round
const [pace, ropes] = [84, 9]
const [thick, twist] = [26, 56]
const [knot, tall] = [34, 200]
const stills = [
  [0.45, 4.5],
  [1.02, 4.5],
  [1.4, 6],
]
const tones = { ink: '#090d1d', body: '#33233a', shade: '#22192f', light: '#6d4a4a', wet: '#8d7a86' }
const iron = { body: '#1b2444', shade: '#131a34', light: '#3f4d7c', rust: '#5b3545' }

// One turn of its three strands; it is laid over itself again and again.
const strand = once(thick + 4, twist, (b) => {
  b.d(tones.ink, 0, 0, thick + 4, twist)
  b.d(tones.body, 2, 0, thick, twist)
  for (let u = 0; u < thick; u++) {
    const round = Math.abs(u - thick * 0.36) / thick
    for (let n = 0; n < 2; n++) {
      const v = (n * (twist / 2) + u * 0.9 + 60) % twist
      b.d(tones.ink, 2 + u, v, 1, 3)
      b.d(tones.shade, 2 + u, v + 3, 1, 5)
      if (round < 0.3) b.d(tones.light, 2 + u, (v + 13) % (twist - 4), 1, 3)
    }
    if (u > thick * 0.76) for (let v = 0; v < twist; v += 2) b.d(tones.shade, 2 + u, v, 1, 1)
  }
  for (let v = 3; v < twist; v += 9) b.d(tones.wet, 4 + (v % 5), v, 1, 2)
})

/** The ring, the shank, the stock and both arms, `foot` at its upper end. */
const anchor = once(170, knot + tall + 10, (b) => {
  const m = 85
  // The knot, twice round itself, and an end that was not cut long enough.
  for (const [v, r] of [
    [9, 21],
    [22, 23],
  ]) {
    b.disk(tones.ink, m, v, r, 11)
    b.disk(tones.body, m, v, r - 2, 9)
    b.disk(tones.light, m - 5, v - 3, r - 12, 2)
    for (let u = -r + 6; u < r - 4; u += 8) b.line(tones.shade, m + u, v + 6, m + u + 5, v - 6, 2)
  }
  b.line(tones.ink, m + 18, 26, m + 33, 44, 8)
  b.line(tones.body, m + 19, 27, m + 33, 43, 5)
  const at = (x, y, X, Y, w) => {
    b.line('#090d1d', x - 1, y - 1, X - 1, Y - 1, w + 3)
    b.line(iron.body, x, y, X, Y, w)
  }
  const top = knot + 4
  for (let a = 0; a < 6.3; a += 0.04) {
    const [u, v] = [13 * Math.cos(a), 13 * Math.sin(a)]
    b.d('#090d1d', m + u - 4, top + 9 + v - 4, 9, 9)
  }
  for (let a = 0; a < 6.3; a += 0.04)
    b.d(
      a > 3 && a < 5 ? iron.light : iron.body,
      m + 13 * Math.cos(a) - 2,
      top + 9 + 13 * Math.sin(a) - 2,
      5,
      5,
    )
  at(m - 7, top + 24, m - 7, top + 168, 14)
  b.d(iron.light, m - 7, top + 24, 3, 144)
  b.d(iron.shade, m + 3, top + 24, 5, 146)
  at(m - 46, top + 38, m + 38, top + 38, 9)
  b.d(iron.light, m - 46, top + 38, 86, 2)
  for (const side of [-1, 1]) {
    b.disk('#090d1d', m + side * 48, top + 42, 9)
    b.disk(iron.body, m + side * 48, top + 42, 7)
  }
  // The arms come up on both sides like a drawn smile.
  const arm = (tone, w, up) => {
    for (let a = -1.25; a <= 1.25; a += 0.012) {
      const w2 = w * (1 - 0.3 * Math.abs(a))
      b.d(tone, m + 72 * Math.sin(a) - w2 / 2, top + 110 + 66 * Math.cos(a) - w2 / 2 - up, w2, w2)
    }
  }
  arm('#090d1d', 25, 0)
  arm(iron.body, 20, 0)
  arm(iron.light, 4, 8)
  for (const side of [-1, 1]) {
    const [x, y] = [m + side * 66, top + 124]
    for (let v = 0; v < 34; v++) {
      const wide = v * 0.62
      b.d('#090d1d', x - side * 2 - wide / 2 - 2, y - 18 + v, wide + 5, 1)
      if (v > 3) b.d(v < 9 ? iron.light : iron.body, x - side * 2 - wide / 2, y - 18 + v, wide, 1)
    }
  }
  for (let n = 0; n < 34; n++)
    b.d(iron.rust, m - 6 + 11 * b.rnd(), top + 30 + 140 * b.rnd(), 2, 1 + 3 * b.rnd())
  // Weed, and on one arm a boot no longer than a hand.
  for (const [u, long] of [
    [-34, 26],
    [-20, 16],
    [44, 20],
  ])
    for (let v = 0; v < long; v++)
      b.d('#1f4a4c', m + u + 2 * Math.sin(v * 0.4), top + 170 + v - Math.abs(u) * 0.3, 2, 1)
  const [x, y] = [m + 66, top + 92]
  b.d('#090d1d', x - 7, y - 4, 13, 21)
  b.d('#090d1d', x - 7, y + 9, 22, 10)
  b.d('#a45658', x - 5, y - 2, 9, 17)
  b.d('#a45658', x - 5, y + 10, 18, 6)
  b.d('#ed965b', x - 5, y - 2, 9, 3)
  b.d('#ed965b', x + 8, y + 10, 4, 2)
  b.d('#7a3344', x - 5, y + 15, 18, 2)
})

/** How far it has to come up until nothing of it is left in a picture `H` high. */
const way = (H) => ropes * pace + H + knot + tall + 30

export const hauling = (options) => ({
  act: {
    name: 'hauling',
    large: true,
    fade: 1.6,
    lasts: 15,
    begin(it, w) {
      it.gone = it.turned = 0
      it.speed = 1
      it.still = -1
      it.alpha = 1
      sound(it, w, 'ropes')
    },
    hold(it, w) {
      seen(it.land, w)
      let t = it.age
      const n = stills.findIndex(([, long]) => (t -= long) < 0)
      if (n < 0) return
      it.still = stills[n][0]
      it.alpha = Math.min(1, smooth((t + stills[n][1]) / 1.2), smooth(-t / 1.2))
    },
    step(it, w, dt) {
      seen(it.land, w)
      const before = it.gone
      it.speed = toward(it.speed, w.quiet >= 1 ? 0 : 1, dt * 0.7)
      it.turned = toward(it.turned, it.speed ? 0 : 1, dt * 0.35)
      it.gone += pace * it.speed * dt
      if (Math.floor(before / 170) !== Math.floor(it.gone / 170)) sound(it, w, 'ropes', { volume: 0.5 })
      if (it.gone > way(360)) it.over = true
    },
    paint(it, b, s) {
      const { ctx } = b
      const H = s.bottom - s.top
      const gone = it.still >= 0 ? ropes * pace + it.still * (H * 0.9) - H * 0.4 : it.gone
      const x = R(it.x + (s.w.reduced ? 0 : 2 * Math.sin(s.t * 0.7)))
      const end = R(s.bottom + ropes * pace - gone)
      ctx.save()
      ctx.globalAlpha *= it.alpha
      ctx.beginPath()
      ctx.rect(s.left, s.top, s.right - s.left, Math.max(0, Math.min(s.bottom, end + 2) - s.top))
      ctx.save()
      ctx.clip()
      const from = R(s.top) - ((((R(s.top) + R(gone)) % twist) + twist) % twist)
      for (let y = from; y < Math.min(s.bottom, end); y += twist)
        ctx.drawImage(strand(), x - (thick >> 1) - 2, y)
      ctx.restore()
      if (end < s.bottom) {
        // Seen a little from the side while it hangs still, and back again.
        const lean = 1 - 0.4 * smooth(it.turned)
        const image = anchor()
        const wide = R(image.width * lean)
        ctx.drawImage(image, x - (wide >> 1), end, wide, image.height)
      }
      if (!s.w.reduced)
        for (let n = 0; n < 7; n++) {
          const fall = (s.t * (0.5 + 0.07 * n) + n * 0.37) % 1
          b.d(tones.wet, x - 15 + ((n * 11) % 31), s.top + fall * fall * H, 1, 4)
        }
      ctx.restore()
    },
  },
  depth: -0.3,
  comes: { after: 60, perVisit: true, when: quietly() },
  ...options,
})
