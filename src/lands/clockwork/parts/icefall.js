import { still } from '../../kit/paint/decor.js'
import { roofOver } from '../../kit/parts/movers/machinery.js'
import { speck } from '../../kit/paint/raster.js'

// The water from above that falls into the pool, over the boards. In the cold it stands still: ribs of ice, thicker
// at every board it runs over.
const R = Math.round
const ink = '#17101c'
const wide = 52

const mouth = still(80, 16, ({ d }) => {
  d(ink, 0, 2, 80, 12)
  d('#85494a', 0, 3, 80, 10)
  d('#a8624a', 0, 3, 80, 6)
  d('#d98a52', 0, 4, 80, 2)
  d('#ffcc87', 0, 4, 80, 1)
  // The same two white bands as on the pipe in the Boiler.
  for (const x of [6, 68]) {
    d(ink, x - 1, 0, 8, 16)
    d('#e4f1ea', x, 1, 6, 14)
    d('#a9d3d8', x, 9, 6, 6)
  }
  for (let x = 16; x < 66; x += 4) d(ink, x, 11, 2, 3)
})

function runs(it, b, t, part) {
  const [left, top] = [R(it.x) - wide / 2, R(it.y - it.h) + 14]
  const long = it.h - 14
  const { ctx } = b
  ctx.globalAlpha = 0.34 * part
  b.d('#2f7f97', left, top, wide, long)
  ctx.globalAlpha = 0.75 * part
  for (let u = 0; u < wide; u += 3) {
    const own = speck(u, 5)
    if (own < 0.25) continue
    const gap = 40 + R(own * 40)
    const run = (t * (150 + own * 90) + own * 200) % gap
    for (let v = run - gap; v < long; v += gap) {
      const [from, to] = [Math.max(0, v), Math.min(long, v + 14 + own * 22)]
      if (to > from)
        b.d(own > 0.75 ? '#d5f2ea' : '#5fb7c6', left + u, top + from, own > 0.6 ? 2 : 1, to - from)
    }
  }
  for (let n = 0; n < 12; n++) {
    const beat = Math.floor(t * 6)
    b.d('#d5f2ea', left - 4 + speck(n, beat) * (wide + 6), top + long - 1 - speck(n, beat, 4) * 6, 3, 2)
  }
  ctx.globalAlpha = 1
}

const tones = ['#1f4a6a', '#2f7f97', '#68b3bf', '#a9d3d8', '#e4f1ea']
const frozen = (treads, h) =>
  still(wide + 16, h, ({ d }, w) => {
    const near = (y) => Math.min(...treads.map((one) => (y >= one ? y - one : 99)))
    for (let u = 0; u < w; u += 4) {
      const own = speck(u, 11)
      for (let y = 0; y < h; y++) {
        // Under every board it hangs out further, and thins to the next.
        const out = near(y) < 26 ? 8 - near(y) * 0.3 : 0
        const edge = Math.min(u, w - 4 - u)
        if (edge < 8 - out) continue
        if (edge < 12 && own > 0.5 && near(y) > 30) continue
        const n = own > 0.7 ? 3 : own > 0.35 ? 2 : 1
        d(tones[n], u, y, 4, 1)
        d(tones[n + 1], u, y, 1, 1)
        d(tones[n - 1], u + 3, y, 1, 1)
      }
    }
    for (const y of treads) {
      d('#e4f1ea', 4, y - 1, w - 8, 3)
      d('#a9d3d8', 2, y + 2, w - 4, 2)
      for (let u = 4; u < w - 8; u += 7) {
        const long = 5 + R(speck(u, y) * 11)
        d('#68b3bf', u, y + 4, 4, long)
        d('#e4f1ea', u, y + 4, 1, long - 2)
        d('#a9d3d8', u + 1, y + 4 + long, 2, 3)
      }
    }
  })

const kind = {
  layer: -3,
  start(it, w) {
    it.hard = w.on(it.land, 'cold') ? 1 : 0
    it.ice = frozen(it.treads, it.h - 14)
  },
  step(it, w, dt) {
    const cold = !!w.on(it.land, 'cold')
    const before = it.hard
    it.hard = Math.max(0, Math.min(1, it.hard + (cold ? dt : -dt) / 4))
    if (!before !== !it.hard || before < 1 !== it.hard < 1) w.noise('ice', it.x, it.y - 60)
    if (it.hard < 0.6 && w.ticks % 110 === 0)
      w.noise('pour', it.x, it.y, { soft: true, range: 340, volume: 0.8 - it.hard })
  },
  // It is behind her, but a flame is a flame.
  push(it, w, h) {
    if (it.hard > 0.6 || Math.abs(h.x - it.x) > wide / 2 || h.y < it.y - it.h + 20 || h.y > it.y + 40)
      return
    w.gear.tools.stick.douse()
  },
  paint(it, b, w, t) {
    const { hard } = it
    if (hard < 1) runs(it, b, w.reduced ? t * 0.35 : t, 1 - hard)
    if (hard) {
      // It freezes from the top down.
      const { ctx } = b
      ctx.save()
      ctx.beginPath()
      ctx.rect(it.x - 40, it.y - it.h + 14, 80, (it.h - 14) * hard)
      ctx.clip()
      it.ice(ctx, it.x, it.y)
      ctx.restore()
    }
    mouth(b.ctx, it.x, it.y - it.h + 16)
  },
}

/** Its foot is the surface of the pool; `treads` are the heights of the boards in it, from its mouth. */
export const icefall = (more) => ({ kind, w: 64, free: true, ...more })

/** Two white rings around a pipe under the roof, as on the mouth of the fall: it is the same water. */
const ringed = {
  layer: 0,
  start(it, w) {
    it.roof = roofOver(w, it.homeX, it.homeY + 2) ?? it.homeY
  },
  paint(it, b) {
    const x = R(it.x)
    for (const u of [-it.wide / 2, it.wide / 2 - 5]) {
      b.d(ink, x + u - 1, it.roof - 5, 7, 9)
      b.d('#e4f1ea', x + u, it.roof - 5, 5, 5)
      b.d('#a9d3d8', x + u, it.roof, 5, 3)
    }
  },
}
export const bands = (more) => ({ kind: ringed, w: 16, h: 16, free: true, ...more })
