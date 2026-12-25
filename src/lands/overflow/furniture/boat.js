import { still } from '../../kit/paint/decor.js'

// Half a rowing boat. It lies on its side as long as the ground is dry; when the water comes it remembers what it is.
const ink = '#0e1530'
const [wide, tall] = [92, 34]
const R = Math.round

const hull = still(wide, tall, (b) => {
  for (let v = 0; v < 22; v++) {
    const from = R(4 + v * v * 0.045)
    // The other half is somewhere else: planks end one by one.
    const to = wide - 14 + ((v * 7) % 11) - R(v * 0.4)
    b.d(ink, from, tall - 22 + v, to - from + 1, 1)
    if (v > 20) continue
    const tone = v < 3 ? '#fff3d6' : v % 6 === 5 ? '#5d3f52' : v < 12 ? '#b06a5e' : '#8a4d58'
    b.d(tone, from + 2, tall - 22 + v, to - from - 3, 1)
  }
  for (const u of [26, 50]) {
    b.d(ink, u, tall - 25, 17, 5)
    b.d('#b48f86', u + 1, tall - 24, 15, 3)
  }
  // Ribs that show where it is broken, a rowlock, a locker under the bench.
  for (const [u, high] of [
    [70, 17],
    [77, 12],
  ]) {
    b.d(ink, u, tall - 22, 4, high)
    b.d('#b48f86', u + 1, tall - 21, 2, high - 2)
  }
  b.d(ink, 38, tall - 28, 5, 7)
  b.d('#a9a2c0', 39, tall - 27, 3, 2)
  b.d(ink, 27, tall - 18, 20, 13)
  b.d('#4f6a94', 28, tall - 17, 18, 11)
  b.d('#a9bfd6', 28, tall - 17, 18, 1)
  b.d('#ffcc87', 36, tall - 13, 3, 3)
})

const kind = {
  layer: -1,
  start(it, w) {
    it.y = it.homeY
    it.afloat = false
    this.step(it, w)
  },
  step(it, w) {
    const level = w.levelAt(it.x, it.homeY - 8)
    it.afloat = level !== null && level < it.homeY - 18
    if (it.afloat) it.y = level + 14
    else it.y = it.homeY
  },
  paint(it, b, w, t) {
    const time = w.reduced ? 0 : t
    hull(b.ctx, it.x, it.y + (it.afloat ? R(1.6 * Math.sin(time * 1.1)) : 2))
  },
}

export const boat = (more) => ({ kind, w: wide, h: tall, ...more })
