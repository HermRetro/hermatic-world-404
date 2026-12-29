import { speck } from '../../kit/paint/raster.js'

// The bed of the lake breathes. Every few seconds a hole in it lets go of a bubble as wide as a girl: it takes
// her along to the surface, and whatever is open below collects the air of it.
const R = Math.round
const [speed, radius] = [150, 10]
const often = 2.5
const reach = 18

const silver = ['#1d3d4a', '#3a6a70', '#a9cfc4', '#dff2d2']

// It grows out of the hole first, and wobbles on its way.
const wide = (one) => Math.min(radius, 3 + one.age * 14)

function catches(it, w, one) {
  for (const other of w.awake) {
    if (!other.kind.air || Math.abs(other.x - one.x) > reach) continue
    if (one.y - radius > other.y || one.y < other.y - other.h) continue
    if (other.kind.air(other, w)) return true
  }
  return false
}

const kind = {
  layer: -1,
  start(it) {
    it.up = []
    // Each hole has its own beat, so that no two of them breathe together.
    it.wait = speck(it.homeX, 3, 1) * often
  },
  // A gust peels the next bubble off its lip early. It still
  // has to pass underneath the bell to be caught.
  touchedBy: { umbrella(it) {
    it.wait = 0
    return 'operate'
  }},
  acceptsTool:(it,w)=>w.levelAt(it.x,it.y-4)!==null && !it.up.some(one=>one.age<0.3),
  step(it, w, dt) {
    const level = w.levelAt(it.x, it.y - 4)
    it.wait -= dt
    if (it.wait <= 0) {
      it.wait += often
      if (level !== null) {
        it.up.push({ x: it.x, y: it.y - 4, age: 0 })
        w.noise('bubble', it.x, it.y, { soft: true })
      }
    }
    for (const one of it.up) {
      one.age += dt
      one.y -= speed * dt
      one.x = it.x + (w.reduced ? 0 : 2 * Math.sin(one.age * 5))
      const skin = w.levelAt(one.x, one.y + radius)
      if (one.age > 0.2 && catches(it, w, one)) one.gone = true
      else if (skin === null || one.y - radius < skin) {
        one.gone = true
        if (skin !== null) burst(w, one.x, skin)
      }
    }
    it.up = it.up.filter((one) => !one.gone)
  },
  push(it, w, h, input, dt) {
    if (!h.swimming || input.down) return
    const one = it.up.find(({ x, y }) => Math.abs(x - h.x) < 15 && y > h.y - 42 && y < h.y + 14)
    if (!one) return
    h.vy = Math.min(h.vy, -speed)
    if (!input.left && !input.right) h.vx += (one.x - h.x) * dt * 40
  },
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    // A mouth of pale stones, with sand that is never quite at rest in it.
    b.d('#070b18', x - 9, y - 3, 18, 5)
    for (const [u, v, r] of [
      [-13, 1, 4],
      [-8, -1, 4],
      [8, -1, 4],
      [13, 1, 4],
    ]) {
      b.disk('#0e1530', x + u, y + v, r, r - 1)
      b.disk('#3d7680', x + u, y + v - 1, r - 1, r - 2)
      b.d('#a9cfc4', x + u - 2, y + v - r + 1, 3, 1)
    }
    for (let n = 0; n < 4; n++) {
      const up = ((t * 0.7 + n * 0.29) % 1) * 14
      b.d('#a9cfc4', x - 5 + n * 3, y - 2 - up, 1, 1)
    }
    for (const one of it.up) bubble(b, R(one.x), R(one.y), R(wide(one)))
  },
}

function bubble(b, x, y, r) {
  b.disk(silver[1], x, y, r, r - 1)
  b.disk(silver[0], x, y, r - 2, r - 3)
  b.d(silver[3], x - R(r * 0.55), y - R(r * 0.5), Math.max(1, r >> 2), 2)
  b.d(silver[2], x + R(r * 0.4), y + R(r * 0.4), 2, 1)
}

function burst(w, x, y) {
  w.call('splash', x, y, null, 60, { sound: 'plip' })
  w.puff({ x, y, vy: -60, spread: 40, wide: 12, count: 7, gravity: 260, colors: silver.slice(1) })
}

/** A hole in the bed that lets a large bubble rise every two and a half seconds. */
export const bubbles = (options) => ({ kind, w: 26, h: 10, ...options })
