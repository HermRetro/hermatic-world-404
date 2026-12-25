import { seen } from '../../kit/paint/flood.js'
import { edgeAt } from './edge.js'

// The hills were water once. Where she lands, or comes out of a pond, a wave runs through them to both sides,
// along the grass and as rings in the rock below, or above, and is gone.
const R = Math.round
const far = 260
const pace = 170
const step = 4
const [crest, slope] = ['#fff3bb', '#a0e3c8']
const rings = ['#53b9a4', '#2a8f8d', '#1b6670']

const kind = {
  always: true,
  layer: 1,
  start(it) {
    it.waves = []
    it.fall = 0
    it.wet = false
  },
  step(it, w) {
    const h = w.hero
    const [grounded, swimming] = [!!h.ground, !!h.swimming]
    const came = grounded && (it.fall > 150 || it.wet)
    it.fall = grounded || swimming ? 0 : Math.max(it.fall, Math.abs(h.vy))
    if (swimming) it.wet = true
    else if (grounded) it.wet = false
    if (came && w.landOf(h.x, h.y) === it.land) {
      it.waves.push({ x: h.x, y: R(h.y), way: h.turned ? -1 : 1, since: w.time, edge: new Map() })
      if (it.waves.length > 3) it.waves.shift()
    }
    if (it.waves.length) it.waves = it.waves.filter((one) => w.time - one.since < far / pace)
  },
  paint(it, b, w) {
    const view = seen(b)
    for (const wave of it.waves) {
      const run = (w.time - wave.since) * pace
      const left = 1 - run / far
      // With reduced motion nothing runs: the ground under her is bright and fades.
      const front = w.reduced ? 24 : run
      for (const s of [-1, 1]) {
        let y = wave.y
        const n1 = Math.floor(front / step)
        for (let n = 0; n <= n1; n++) {
          const x = R(wave.x + s * n * step)
          if (!wave.edge.has(s * n))
            wave.edge.set(s * n, y === null ? null : edgeAt(w.plane, x, y, wave.way))
          const at = wave.edge.get(s * n)
          y = at
          if (at === null) break
          const behind = front - n * step
          if (behind > 74 || x < view.left - 4 || x > view.right) continue
          draw(b, x, at, wave.way, w.reduced ? 12 : behind, left)
        }
      }
    }
  },
}

// One narrow piece of the wave: a swelling of the edge at its front, and behind it the rings, deeper and later.
function draw(b, x, y, way, behind, left) {
  const { ctx } = b
  const put = (tone, v, tall) => b.d(tone, x, way > 0 ? y + v : y - v - tall, step, tall)
  if (behind < 26) {
    const swell = Math.max(1, R(4 * left * Math.sin((Math.PI * (behind + 2)) / 28)))
    put(slope, -swell, swell)
    put(crest, -swell - 1, 1)
  }
  for (const [n, tone] of rings.entries()) {
    const late = behind - 14 - n * 16
    if (late < 0 || late > 26) continue
    ctx.globalAlpha = left
    put(tone, 9 + n * 9 + R(3 * Math.sin((Math.PI * late) / 26)), 1)
  }
  ctx.globalAlpha = 1
}

/** Lies over a whole land. `reach` is its size in pixels. */
export const stir = ({ land, reach: [w, h] }) => ({
  id: 'stir',
  kind,
  x: land.at[0] + w / 2,
  y: land.at[1] + h,
  w,
  h,
})
