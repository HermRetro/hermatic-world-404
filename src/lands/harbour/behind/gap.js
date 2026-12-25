import { byHour, near } from './tones.js'

// For two seconds the clouds open where on the old page the water is, and there is water: a light, somebody rowing.
const R = Math.round
const [half, tall] = [92, 27]
const [shows, after] = [2.6, 0.5]
const sea = {
  night: ['#0e2036', '#16405a', '#6fa9bd'],
  dusk: ['#1c3560', '#2b5b86', '#ffcc87'],
  day: ['#2b5b86', '#2f7f97', '#b9d3cf'],
}

const hole = byHour(2 * half + 70, 2 * tall + 60, tall + 30, (b, part) => {
  const c = near[part]
  const [deep, water, glint] = sea[part]
  const edge = (v) => half * Math.sqrt(Math.max(0, 1 - (v / tall) ** 2)) + 6 * Math.sin(v * 0.42)
  for (let v = -tall; v <= tall; v++) b.d(v < -8 ? water : deep, -edge(v), v, 2 * edge(v), 1)
  for (let n = 0; n < 46; n++) {
    const v = -tall + 4 + b.rnd() * (2 * tall - 8)
    const u = (b.rnd() * 1.6 - 0.8) * edge(v)
    b.d(n % 3 ? water : glint, R(u), R(v), R(3 + 10 * b.rnd() * (1 + v / tall / 2)), 1)
  }
  // A boat with somebody in it, a lamp at the bow and its light in the water.
  for (let v = 0; v < 6; v++) b.d(v ? '#6d3945' : '#c57351', -17 + v, 2 + v, 34 - 2 * v, 1)
  b.d('#11172f', -4, -9, 6, 11)
  b.d('#d99a72', 0, -8, 2, 3)
  b.d('#11172f', -5, -11, 8, 3)
  b.line('#d48a59', 1, -2, 15, 9)
  b.line('#d48a59', -1, -2, -12, 9)
  b.d('#11172f', -16, -9, 1, 11)
  b.d('#ffcc87', -18, -11, 4, 4)
  b.d('#fff3bb', -17, -10, 2, 2)
  for (let v = 10; v < 20; v += 2) b.d('#ffcc87', -19 + (v % 4), v, 6 - (v % 4), 1)
  // The rim of the clouds, thick below and in shadow above.
  const ring = (tone, dy, grow, from, to) => {
    for (let n = 0; n <= 30; n++) {
      const a = (n / 30) * 2 * Math.PI
      if (Math.sin(a) < from || Math.sin(a) > to) continue
      const r = (7 + 3.5 * Math.sin(n * 2.1)) * grow
      b.disk(tone, R(Math.cos(a) * (half + 4)), R(Math.sin(a) * (tall + 3) + dy), R(r), R(r * 0.7))
    }
  }
  ring(c.shade, -2, 1.1, -1, -0.1)
  ring(c.rim, 1, 1.3, -0.1, 1)
  ring(c.lit, 3, 1.25, -0.1, 1)
  ring(c.body, 6, 1.25, -0.1, 1)
  ring(c.body, 12, 1.4, 0.3, 1)
})

export const seaGap = (options) => ({
  act: {
    name: 'seaGap',
    fade: after,
    lasts: shows,
    step(it) {
      if (it.age > shows) it.over = true
    },
    paint: (it, b, s) => hole(b.ctx, s.w, it.x, it.y),
  },
  comes: { after: 7, when: (w) => !/rain|storm|snow/.test(w.weather()), hour: [16.8, 21.5], rest: 230 },
  ...options,
})
