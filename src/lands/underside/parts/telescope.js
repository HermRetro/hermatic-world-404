import { ink } from '../../../art/brush.js'
import { seen } from '../../kit/paint/flood.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { burns, nobodys, places, star } from '../look/firemap.js'

// A telescope that points at the ground, which here is the sky. In its glass the warm stars lie in their true
// distances, and its rim has a scale: one stroke for ten squares.
const R = Math.round
const [wood, copper, bright, light] = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const radius = 82
const pace = 34
const near = 10
const home = 'fire:underside-'

const clamp = (v, a, z) => Math.max(a, Math.min(z, v))
const mine = places.filter((one) => one.name.startsWith(home))
const first = [
  (mine[0].map[0] + mine[1].map[0]) / 2,
  mine.reduce((sum, one) => sum + one.map[1], 0) / mine.length,
]

const hidden = mine.find((star) => star.name === nobodys)
function sight(it, w) {
  it.land.state.afterimage = true
  w.noise('lens-click', it.x, it.y - 24)
}

const kind = {
  touchedBy: {
    lens(it, w, h) {
      // With two lenses the last few pixels come into focus together.
      it.aim = [...hidden.map]
      return kind.use(it, w, h)
    },
  },
  acceptsTool: (it, w) => !it.looks && !w.carried,
  layer: 1,
  reach: 18,
  both: true,
  start(it) {
    it.aim = [...first]
    it.open = 0
    it.looks = false
  },
  prompt: () => 'Look',
  use(it, w, h) {
    it.looks = true
    h.vx = 0
    h.dir = 1
    w.noise('lens-click', it.x, it.y - 24)
    h.hold = {
      kind: 'glass',
      stance: 'hold',
      step(her, input, dt) {
        const [x, y] = it.aim
        it.aim = [
          clamp(x + pace * dt * (Number(!!input.right) - Number(!!input.left)), 25, 1790),
          clamp(y + pace * dt * (Number(!!input.down) - Number(!!input.up)), 10, 400),
        ]
        if (R(x / 10) !== R(it.aim[0] / 10) || R(y / 10) !== R(it.aim[1] / 10))
          w.noise('lens-ratchet', it.x, it.y - 24, { volume: 0.4 })
        // Nor may the E that began it end it.
        if (it.open < 0.5 || (!input.use && !input.jump)) return
        her.hold = null
        // The key that ends it is not to do anything else.
        input.use = input.jump = false
      },
    }
    return 'operate'
  },
  step(it, w, dt) {
    if (it.looks && w.hero.hold?.kind !== 'glass') it.looks = false
    it.open = clamp(it.open + (it.looks ? 5 : -7) * dt, 0, 1)
    if (!it.looks || it.open < 1 || it.land.state.afterimage) return
    const [x, y] = hidden.map
    if (Math.hypot(it.aim[0] - x, it.aim[1] - y) < 5) sight(it, w)
  },
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const [u, v] of [
      [-9, 0],
      [9, 0],
      [0, 0],
    ]) {
      b.line(ink, x, y - 20, x + u, y - v, 4)
      b.line(copper, x, y - 20, x + u, y - v, 2)
    }
    // The tube slopes down over the edge of the boards.
    b.line(ink, x - 12, y - 30, x + 17, y - 9, 9)
    b.line(wood, x - 12, y - 30, x + 17, y - 9, 7)
    b.line(copper, x - 12, y - 32, x + 16, y - 11, 3)
    b.line(light, x - 11, y - 33, x + 15, y - 13, 1)
    b.line(ink, x - 17, y - 34, x - 12, y - 30, 6)
    b.line(bright, x - 17, y - 34, x - 12, y - 30, 4)
    b.disk(ink, x + 18, y - 8, 6)
    b.disk(bright, x + 18, y - 8, 5)
    b.disk('#2f7f97', x + 18, y - 8, 3)
    b.d('#a0e3c8', x + 16, y - 10, 2, 2)
  },
  near(it, b, w, t) {
    if (it.open > 0) glass(it, b, w, w.reduced ? 0 : t)
  },
}

function glass(it, b, w, t) {
  const view = seen(b)
  const { ctx } = b
  const [cx, cy] = [R((view.left + view.right) / 2), R((view.top + view.bottom) / 2)]
  const r = Math.min(radius, R((view.right - view.left) / 2) - 24)
  const across = (v, far = r) => R(Math.sqrt(Math.max(0, far * far - v * v)))
  ctx.save()
  ctx.globalAlpha = 0.86 * it.open
  b.d('#0b1026', view.left, view.top, view.right - view.left, view.bottom - view.top)
  ctx.globalAlpha = it.open
  for (let v = -r - 7; v <= r + 7; v++) {
    b.d(ink, cx - across(v, r + 7), cy + v, 2 * across(v, r + 7), 1)
    b.d(v < 0 ? bright : copper, cx - across(v, r + 6), cy + v, 2 * across(v, r + 6), 1)
    if (Math.abs(v) <= r + 1) b.d(ink, cx - across(v, r + 1), cy + v, 2 * across(v, r + 1), 1)
    if (Math.abs(v) < r) b.d('#131d44', cx - across(v), cy + v, 2 * across(v), 1)
  }
  const [ax, ay] = it.aim
  const inside = (x, y, more = 0) => Math.hypot(x - cx, y - cy) < r - 3 - more
  // Cold stars, which have nothing to do with it.
  for (let u = Math.floor((ax - r) / 14); u * 14 < ax + r; u++)
    for (let v = Math.floor((ay - r) / 14); v * 14 < ay + r; v++) {
      const [x, y] = [R(cx + (u + speck(u, v, 61)) * 14 - ax), R(cy + (v + speck(u, v, 62)) * 14 - ay)]
      if (speck(u, v, 63) < 0.55 && inside(x, y))
        b.d(speck(u, v, 64) > 0.6 ? '#9fd8d8' : '#4f7f9c', x, y)
    }
  for (const one of places) {
    if (!burns(w, one.name)) continue
    const [x, y] = [R(cx + one.map[0] - ax), R(cy + one.map[1] - ay)]
    if (!inside(x, y, 6)) continue
    const far = Math.hypot(one.map[0] - ax, one.map[1] - ay)
    const close = clamp(1 - (far - 3) / (near - 3), 0, 1)
    star(b, x, y, t, 0.4 + 0.6 * close)
    if (one.name === nobodys && close > 0.6) cat(b, x + 9, y + 3, t)
  }
  // The strokes go by under the glass, so she can count between two stars.
  for (let n = Math.ceil((ax - r) / 10); n * 10 < ax + r; n++) {
    const x = R(cx + n * 10 - ax)
    const y = cy + across(x - cx)
    const long = n % 5 ? 3 : 6
    if (Math.abs(x - cx) < r - 4) b.d(light, x, y - long - 1, 1, long)
  }
  for (let n = Math.ceil((ay - r) / 10); n * 10 < ay + r; n++) {
    const y = R(cy + n * 10 - ay)
    const long = n % 5 ? 3 : 6
    if (Math.abs(y - cy) < r - 4) b.d(light, cx + across(y - cy) - long - 1, y, long, 1)
  }
  for (const s of [-1, 1]) {
    b.d('#a0e3c8', cx + s * 12 - (s < 0 ? 4 : 0), cy, 5, 1)
    b.d('#a0e3c8', cx, cy + s * 12 - (s < 0 ? 4 : 0), 1, 5)
  }
  ctx.restore()
}

// Somebody lies beside it who does not mind.
function cat(b, x, y, t) {
  const up = Math.sin(t * 1.6) > 0 ? 1 : 0
  b.d(ink, x - 3, y - 3 - up, 8, 4 + up)
  b.d(ink, x - 5, y - 5, 4, 5)
  b.d(ink, x - 5, y - 6)
  b.d(ink, x - 2, y - 6)
  b.d(ink, x + 5, y - 1, 3, 1)
  b.d('#ffcc87', x - 4, y - 4)
  b.d('#fff3bb', x - 3, y)
}

export const telescope = ({ land, col, floor }) => ({
  id: 'telescope',
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + floor * size,
  w: 20,
  h: 34,
})
