import { still } from '../../../kit/paint/decor.js'
import { block, corner } from '../../lattice.js'
import { lit } from '../../look/window.js'

// Something swims in the rock. It has been dead for longer than there have been pictures, and it did not mind.
// In the dark it is a paler place that moves; a lamp over it shows what is left of it, and that moves too.

const size = 16
const [long, high] = [176, 72]
const shapes = [
  ['    pp    p ', 'p  pppppp pp', 'pppppppppppp', 'p   ppppp p ', '     p p    '],
  ['p   pp      ', 'pp pppppp pp', 'pppppppppppp', '    ppppp pp', '    p  p    '],
]

const bone = '#d9c7a0'
const shade = '#8d7a72'
const skeletons = [0, 1].map((n) =>
  still(long, high, ({ d, disk }) => {
    // A long jaw to the right, an eye as large as a plate, ribs, four paddles and a tail.
    for (let x = 0; x < 118; x += 6) {
      const y = 34 + Math.round(3 * Math.sin(x / 19 + n * 1.6))
      d(shade, x, y, 5, 5)
      d(bone, x, y, 4, 4)
      const rib = x > 40 && x < 108 ? Math.round(17 * Math.sin(((x - 34) / 80) * Math.PI)) : 0
      for (let v = 0; v < rib; v++) {
        d(bone, x + 1 - (v >> 2), y + 5 + v, 1, 1)
        d(shade, x + 1 - (v >> 3), y - 1 - (v >> 1), 1, 1)
      }
    }
    disk(bone, 126, 36, 13, 11)
    disk('#1b1f3a', 129, 34, 6)
    disk(shade, 129, 34, 5)
    disk('#1b1f3a', 129, 34, 4)
    for (let x = 0; x < 42; x++) {
      const thin = Math.max(1, 6 - Math.floor(x / 8))
      d(bone, 134 + x, 33 + (x >> 4), 1, thin)
      d(bone, 134 + x, 42 + (x >> 5), 1, Math.max(1, thin - 2))
      if (x % 4 === 1) d('#fffdf2', 134 + x, 39, 1, 2)
    }
    for (const [x, y, way] of [
      [103, 46, 1],
      [58, 45, 1],
    ])
      for (let v = 0; v < 18; v += 4)
        for (let u = 0; u < 3; u++) {
          const lean = Math.round((n ? v : -v) * 0.4)
          d(bone, x + u * 5 - lean * way, y + v, 4, 3)
        }
    for (let v = -24; v < 25; v += 4) {
      const off = Math.round(Math.abs(v) * (n ? 0.5 : 0.3))
      d(bone, 6 - Math.min(6, off) + 8 - (n ? 4 : 0), 36 + v, 6, 3)
    }
  }),
)
const flipped = (ctx, draw, x, y) => {
  ctx.save()
  ctx.translate(Math.round(x), 0)
  ctx.scale(-1, 1)
  draw(ctx, 0, y)
  ctx.restore()
}

const kind = {
  layer: -8,
  start(it) {
    it.homeX = it.x
    it.homeY = it.y
    it.way = 1
    it.fast = it.swum = 0
  },
  hear(it, name) {
    if (name === 'thud' || name === 'bell') it.fast = 1
  },
  step(it, w, dt) {
    const h = w.hero
    // With reduced motion it is somewhere else each time she looks again.
    if (w.reduced) {
      if (Math.abs(h.x - it.x) > 700) it.x = it.homeX + ((w.ticks % 5) - 2) * it.span * 0.4
      return
    }
    it.fast = Math.max(0, it.fast - dt * 0.4)
    const sits = w.quiet >= 1 && Math.abs(h.x - it.homeX) < it.span && !it.fast
    const gap = h.x - it.x
    let v = it.way * (11 + 60 * it.fast)
    if (sits) v = Math.abs(gap) > 24 ? Math.sign(gap) * 22 : 0
    if (v) it.way = Math.sign(v)
    if (Math.abs(it.x + v * dt - it.homeX) > it.span) {
      it.way = -Math.sign(it.x - it.homeX)
      v = 0
    }
    it.x += v * dt
    it.swum += Math.abs(v) * dt
    const goal = it.homeY + (sits ? -it.rise : it.rise * Math.sin(it.swum / 90))
    it.y += Math.max(-9 * dt, Math.min(9 * dt, goal - it.y))
    if (v && Math.floor(it.swum / 60) !== Math.floor((it.swum - Math.abs(v) * dt) / 60))
      w.noise('behind:stone', it.x, it.y, { volume: 0.25, range: 300 })
  },
  paint(it, b) {
    const beat = Math.floor(it.swum / 26) % 2
    const left = Math.floor((it.x - 96 - corner[0]) / size)
    const top = Math.floor((it.y - 40 - corner[1]) / size)
    const bright = []
    for (const [r, line] of shapes[beat].entries())
      for (let c = 0; c < 12; c++) {
        const [col, row] = [left + c, top + r]
        const over = [Math.floor(col / 2), Math.floor(row / 2)]
        if (lit(over[0], over[1], it.land)) bright.push(over)
        else if (line[it.way > 0 ? c : 11 - c] === 'p')
          b.d(it.tone, corner[0] + col * size, corner[1] + row * size, size, size)
      }
    if (!bright.length) return
    b.ctx.save()
    b.ctx.beginPath()
    for (const [c, r] of bright) b.ctx.rect(corner[0] + c * block, corner[1] + r * block, block, block)
    b.ctx.clip()
    b.ctx.globalAlpha *= 0.62
    const y = it.y + high / 2
    if (it.way > 0) skeletons[beat](b.ctx, it.x, y)
    else flipped(b.ctx, skeletons[beat], it.x, y)
    b.ctx.restore()
  },
}

/**
 * `span` how far it swims to either side, `rise` how far up and down, `tone` its dots in this kind of rock. All of
 * that has to be deep in the rock.
 */
export const swimmer = (options) => ({ kind, w: 220, h: 100, free: true, always: true, ...options })
