import { ink, cream, peach } from '../../../../art/brush.js'
import { looks, shelf, sheet, bar } from '../movers/machinery.js'

// What a tuning fork can bring to hum. Each is drawn as the glass or wire that it is; the dashes round
// it are drawn by `rings`, the same for all.
const R = Math.round
const glass = ['#dff7ee', '#a5d8d8', '#65818b', '#3d4f6e']

const roundness = (v, w) => R((w / 2) * Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, v / (w / 2))) ** 2)))

// A dome without a floor. What it covers is seen through it.
const jar = shelf((w, h) =>
  sheet(w + 4, h, (b) => {
    const m = (w + 4) / 2
    let last = 0
    for (let v = 0; v < h - 5; v++) {
      const half = Math.max(2, roundness(v + 1, w))
      const run = Math.max(1, half - last)
      b.d(ink, m - half - 1, v + 4, run + 1, 1)
      b.d(ink, m + half - run, v + 4, run + 1, 1)
      b.d(glass[1], m - half, v + 4, run, 1)
      b.d(glass[2], m + half - run, v + 4, run, 1)
      last = half
    }
    // Light down its left side, and a little of it on the right.
    b.d(glass[0], m - w / 2 + 3, 4 + w / 3, 1, h / 2 - w / 4)
    b.d(glass[0], m - w / 2 + 5, 4 + w / 4, 1, 4)
    b.d(glass[1], m + w / 2 - 4, h - 16, 1, 6)
    b.d(ink, m - 3, 0, 6, 5)
    b.d(glass[1], m - 2, 1, 4, 3)
    b.d(glass[0], m - 2, 1, 2, 1)
    b.d(ink, m - w / 2 - 1, h - 4, w + 2, 2)
    b.d(glass[1], m - w / 2, h - 4, w, 1)
  }),
)
const tray = shelf((w) =>
  sheet(w + 6, 4, (b) => {
    const c = looks.brass
    b.d(ink, 0, 0, w + 6, 4)
    b.d(c.mid, 1, 1, w + 4, 2)
    b.d(c.rim, 1, 1, w + 2, 1)
  }),
)

const window = shelf((w, h, clear) =>
  sheet(w, h, (b) => {
    const c = looks.brass
    b.d(ink, 0, 0, w, h)
    b.d(c.base, 1, 1, w - 2, h - 2)
    b.d(c.light, 1, 1, w - 2, 1)
    b.d(ink, 3, 3, w - 6, h - 6)
    if (clear) b.ctx.clearRect(4, 4, w - 8, h - 8)
    else {
      b.d(glass[3], 4, 4, w - 8, h - 8)
      // Breath that never dried.
      for (let v = 4; v < h - 4; v++)
        for (let u = 4 + (v % 2); u < w - 4; u += 2)
          if (b.rnd() < 0.8) b.d(b.rnd() < 0.3 ? glass[1] : glass[2], u, v)
    }
    for (let n = 0; n < Math.min(w, h) - 12; n++) b.d(glass[0], 5 + n / 2, h / 2 + 2 - n)
  }),
)

// Humming, a thing stands in two places at once.
const shiver = (w, hum) => (hum ? (w.reduced ? 1 : (Math.floor(w.time * 20) % 2) * 2 - 1) : 0)

function jarOf(it, b, w, { hum }) {
  const x = R(it.x)
  const y = R(it.y)
  tray(it.w)(b.ctx, x - it.w / 2 - 3, y - 4)
  const draw = (dx, dy) => jar(it.w, it.h)(b.ctx, x - it.w / 2 - 2 + dx, y - it.h + dy)
  if (it.open && it.ends === 'slides') {
    // It lifts by a finger and comes down beside the tray.
    const u = w.reduced ? 1 : Math.min(1, it.since / 1.1)
    return draw(R(u * (it.w + 8)), u < 1 ? -3 : 3)
  }
  if (it.open) {
    // A rim of it stays in the tray.
    for (const [u, tall] of [
      [2, 3],
      [5, 2],
      [it.w - 5, 4],
      [it.w - 2, 2],
    ])
      b.d(glass[1], x - it.w / 2 + u, y - 4 - tall, 1, tall)
    return
  }
  const aside = shiver(w, hum)
  draw(aside, 0)
  if (aside && w.reduced) draw(-aside, 0)
}

/** @type {Record<string, any>} */
export const singers = {
  glass: {
    w: 20,
    h: 30,
    dull: 'glass-tap',
    paint: jarOf,
    gives(it, w) {
      if (it.ends === 'slides') return w.noise('glass-scrape', it.x, it.y - 8)
      w.noise('glass', it.x, it.y - it.h / 2)
      w.puff({
        x: it.x,
        y: it.y - it.h / 2,
        vy: -10,
        spread: 34,
        wide: it.w / 2,
        tall: it.h / 2,
        count: 26,
        gravity: 130,
        life: 1.1,
        size: 2,
        floor: it.y,
        colors: glass.slice(0, 3),
      })
    },
  },
  pane: {
    w: 34,
    h: 42,
    dull: 'glass-tap',
    paint(it, b, w, { hum }) {
      const [x, y] = [R(it.x) - it.w / 2, R(it.y) - it.h]
      if (!it.open) return window(it.w, it.h, false)(b.ctx, x + shiver(w, hum), y)
      // It clears from the middle outwards.
      const u = w.reduced ? 1 : Math.min(1, it.since / 0.8)
      const edge = R((it.h / 2) * (1 - u))
      window(it.w, it.h, false)(b.ctx, x, y, 0, edge)
      window(it.w, it.h, false)(b.ctx, x, y, it.h - edge, it.h)
      window(it.w, it.h, true)(b.ctx, x, y, edge, it.h - edge)
    },
    gives: (it, w) => w.noise('glass-chime', it.x, it.y - it.h / 2),
  },
  crystal: { w: 28, h: 28, dull: 'stone-tap', glows: true },
  wire: {
    w: 16,
    h: 16,
    wall: true,
    dull: 'wire-tap',
    paint(it, b, w, { hum }) {
      const [x, y] = [R(it.x), R(it.y - it.h / 2)]
      const [u, v] = [x + (it.to?.[0] ?? 8) * 16, y + (it.to?.[1] ?? 0) * 16]
      bar(b, ink, x, y - 1, u, v - 1, 3)
      // It shivers for as long as it sings, most of all in its middle.
      const wide = hum ? 3 : it.open ? 2 : 0
      const way = shiver(w, wide) * wide
      const [mx, my] = [(x + u) / 2, (y + v) / 2 + way]
      for (const [a, c, e, f] of [
        [x, y, mx, my],
        [mx, my, u, v],
      ])
        bar(b, it.open ? peach : '#8d88a8', a, c, e, f)
      b.d(ink, x - 3, y - 3, 7, 7)
      b.d('#8d88a8', x - 2, y - 2, 5, 5)
      b.d(cream, x - 2, y - 2, 3, 1)
    },
  },
  wall: { w: 28, h: 28, wall: true, dull: 'stone-tap' },
}
