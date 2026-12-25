import { limb, once, smooth } from '../../kit/behind/marks.js'
import { alongOf, seen, sound } from '../../kit/behind/stage.js'

// Between her and whoever is watching: nearly black, soon gone, and never where there is anything to fear.
const R = Math.round
const S = Math.sin
const [dark, edge, rim] = ['#0a0e20', '#1c2f4c', '#2f6a80']
const edges = 480

const glider = once(380, 190, (b) => {
  const { d, disk, rnd } = b
  // Looks to the right: a round head with a lip, a high back, and fins like torn curtains.
  for (let x = 40; x < 372; x++) {
    const u = (x - 40) / 332
    const a = 62 * Math.sqrt(Math.max(0, S(Math.min(1, u * 1.06) ** 0.72 * Math.PI))) + 4
    const c = 50 * Math.sqrt(Math.max(0, S(Math.min(1, u * 1.04) ** 0.8 * Math.PI))) + 4
    d(dark, x, 92 - a, 1, a + c)
    d(rim, x, 92 - a, 1, rnd() < 0.8 ? 2 : 1)
    if (x % 9 < 1 && u < 0.72)
      for (let v = -a + 14; v < c - 10; v += 13) d(edge, x + (R(v / 13) % 2) * 4, 92 + v, 4, 2)
  }
  for (let n = 0; n < 9; n++)
    limb(b, dark, [
      [54, 88 + n * 1.5, 7],
      [24, 66 + n * 7, 5],
      [2 + (n % 3) * 5, 40 + n * 13, 2],
    ])
  for (let n = 0; n < 12; n++)
    limb(b, dark, [
      [110 + n * 13, 42, 5],
      [96 + n * 12, 20 - (n % 3) * 4, 3],
      [84 + n * 12, 6 + (n % 4) * 3, 1.5],
    ])
  for (let n = 0; n < 7; n++)
    limb(b, dark, [
      [176 + n * 8, 134, 6],
      [150 + n * 8, 160, 4],
      [128 + n * 9, 178, 1.5],
    ])
  for (let v = 0; v < 74; v++) d(edge, 286 - 11 * S((v / 74) * Math.PI), 58 + v, 2, 1)
  disk(edge, 330, 82, 14)
})

/** Something that lives here as well swims by before the glass. Its eye turns as it passes. */
export const glide = (rooms) => ({
  act: {
    name: 'glide',
    large: true,
    passes: true,
    fade: 0.9,
    lasts: 6,
    begin(it, w) {
      it.way = -(w.hero.dir || 1)
      it.x = alongOf(it, w) * it.layer.rate - it.way * (w.reduced ? 240 : edges + 190)
      sound(it, w, 'swim', { volume: 0.5 })
    },
    hold() {},
    step(it, w, dt) {
      it.x += it.way * 122 * dt
      if (seen(it, w).x * it.way > edges + 200) it.over = true
    },
    paint(it, { ctx, d, disk }, s) {
      const y = R(s.bottom - 146 + (s.w.reduced ? 0 : 8 * S(it.age * 0.9)))
      ctx.save()
      ctx.translate(R(it.x), y)
      ctx.scale(it.way, 1)
      ctx.drawImage(glider(), -190, 0)
      ctx.restore()
      const [x, v] = [it.x + it.way * 140, y + 82]
      disk('#c9a24c', x, v, 9)
      disk('#ffe4a0', x - 1, v - 1, 6)
      disk(dark, x - it.way * Math.max(-3, Math.min(3, seen(it, s.w).x / 60)), v, 4)
    },
  },
  comes: { rooms, after: 9, chance: 0.35, rest: 210 },
})

/** Eight legs, one after the other, on tiptoe. In this house nobody makes a noise who works here. */
export const tiptoe = (rooms) => ({
  act: {
    name: 'tiptoe',
    large: true,
    passes: true,
    fade: 0.9,
    lasts: 6,
    begin(it, w) {
      it.way = -(w.hero.dir || 1)
      it.x = alongOf(it, w) * it.layer.rate - it.way * (w.reduced ? 210 : edges + 160)
      it.told = 0
    },
    hold() {},
    step(it, w, dt) {
      it.x += it.way * 118 * dt
      if (Math.floor(it.age * 1.4) !== it.told) {
        it.told = Math.floor(it.age * 1.4)
        sound(it, w, 'tick', { volume: 0.3 })
      }
      if (seen(it, w).x * it.way > edges + 200) it.over = true
    },
    paint(it, b, s) {
      const [floor, top] = [s.bottom + 4, s.top - 10]
      const warm = '#6b4048'
      for (let n = 0; n < 8; n++) {
        const p = (it.age * 0.7 + n * 0.375) % 1
        const down = p < 0.7
        const u = down ? 34 - p * 97 : -34 + ((p - 0.7) / 0.3) * 68
        const up = down ? 0 : 34 * smooth(S(((p - 0.7) / 0.3) * Math.PI))
        const at = it.x + (n - 3.5) * 38
        const [knee, foot] = [at + it.way * (u * 0.4 + 20), at + it.way * u]
        limb(
          b,
          warm,
          [
            [at, top, 6],
            [knee, top + 150, 5],
            [foot, floor - up, 2],
          ],
          0.8,
          -1,
        )
        limb(b, dark, [
          [at, top, 6],
          [knee, top + 150, 5],
          [foot, floor - up, 2],
        ])
        // A stocking each, and no two of them are a pair.
        for (let v = 0; v < 5; v++)
          b.d(n % 2 ? '#3d2438' : '#23384c', foot - 4 + v * 0.2, floor - up - 58 + v * 9, 9, 4)
      }
      // The hem of a cardigan with something sharp stuck through it.
      for (let u = -150; u < 150; u += 3)
        b.d(dark, it.x + u, top, 3, 34 + 6 * S(u * 0.07) + (u % 12 ? 0 : 5))
      b.d('#8a7f9e', it.x - 40, top + 22, 34, 1)
    },
  },
  comes: { rooms, after: 14, chance: 0.35, rest: 240 },
})
