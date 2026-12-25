import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { done } from '../../kit/parts/finds/done.js'
import { squareAt } from '../../kit/parts/squares/square.js'

const R = Math.round
// How long it takes to pour in, how near the stone she has to be, and how long.
const [pours, close, stays] = [5, 60, 1.4]
const tones = ['#4b6078', '#6f8a9c', '#a9c3c8', '#dfeee0']
// No higher than her knees.
const deep = 15

/** Whether it is foggy in the cave: outside, or because a square of fog was set down in it. */
const foggy = (it, w) => w.weather() === 'fog' || !!squareAt(w, it.x + 130, it.y, 'sleeper-3', 260)

function bank(b, left, right, floorAt, level, t) {
  for (let x = left; x < right; x += 2) {
    const y = floorAt(x)
    if (y === null) continue
    const wave = Math.sin(x * 0.045 + t * 0.5) * 3 + Math.sin(x * 0.11 - t * 0.35) * 2
    const tall = R((deep + wave) * level)
    if (tall < 2) continue
    for (const [n, tone] of tones.entries()) {
      const from = R((tall * n) / 4)
      // Thinner towards the top: only every second pixel is there.
      if (n > 1 && (x >> 1) % (n === 3 ? 3 : 2)) continue
      b.d(
        tone,
        x,
        y - tall + (tall - R((tall * (4 - n)) / 4)),
        2,
        Math.max(1, R(tall / 4) - (n ? 1 : 0)),
      )
      if (from > tall) break
    }
  }
}

const kind = {
  layer: 4,
  start(it, w) {
    it.level = 0
    it.near = 0
    it.asked = false
    it.floors = null
  },
  step(it, w, dt) {
    if (w.ticks % 15 === 0) it.asked = foggy(it, w)
    const goal = it.asked ? 1 : 0
    it.level += Math.max(-dt / 3, Math.min(dt / pours, goal - it.level))
    if (it.level > 0.5) {
      if (w.ticks % 90 === 0) w.noise('wind', it.x + 40, it.y - 8, { soft: true, range: 200 })
      // It is all drunk up at the foot of the stone.
      if (w.ticks % 9 === 0 && !w.reduced)
        w.puff({ x: it.x + 56, y: it.y - 7, wide: 10, tall: 5, vx: -34, vy: 1, spread: 5, count: 1, life: 1, colors: ['#a9c3c8', '#dfeee0'] }) // prettier-ignore
    }
    if (w.on(it.land, it.sets)) return
    const there = it.level > 0.7 && Math.abs(w.hero.x - it.x) < close && Math.abs(w.hero.y - it.y) < 24
    it.near = there ? it.near + dt : 0
    if (it.near < stays) return
    w.noise('slab', it.x, it.y)
    w.puff({ x: it.x, y: it.y, wide: 8, tall: 40, count: 16, vy: -10, spread: 26, colors: ['#a9c3c8', '#8993ae', '#5a2f4c'] }) // prettier-ignore
    done(w, it)
  },
  over(it, b, w) {
    if (it.level < 0.05) return
    const { floors, left } = lay(it, w)
    const t = w.reduced ? 0 : w.time
    bank(b, left, left + floors.length * 8, (x) => floors[(x - left) >> 3], it.level, t)
    // Down the shaft it comes in strands, and none of them is in a hurry.
    for (let n = 0; n < 9; n++) {
      const x = it.shaft + R((speck(n, 1, 5) - 0.5) * 44)
      const from = it.y - 230
      const run = (speck(n, 2, 5) + t * 0.09) % 1
      for (let v = 0; v < 46; v += 2) {
        const y = from + R(run * 200) + v
        const thin = v < 10 || v > 36
        if (thin && v % 4) continue
        b.d(n % 3 ? '#a9c3c8' : '#dfeee0', x + R(2 * Math.sin(v * 0.14 + n)), y, thin ? 1 : 2, 1)
      }
    }
  },
}

/** The floor of the cave, read once from the squares. */
function lay(it, w) {
  if (it.floors) return it
  const left = R(it.x) - 56
  const floors = []
  for (let x = left; x < left + 480; x += 8) {
    let y = R(it.y) - 24
    while (y < it.y + 24 && !w.plane.filled(x + 4, y, y + 1)) y++
    floors.push(y < it.y + 24 && y > it.y - 24 ? y : null)
  }
  return Object.assign(it, { floors, left })
}

/**
 * Fog that pours down the shaft (at `shaft`, a place in the world), stands knee high in the cave and is breathed in at
 * the foot of the round stone. Its square is the one of the stone. Whoever stands there in it finds the stone loose:
 * `sets`, for good.
 */
export const fog = ({ sets, shaft, ...more }) => ({
  kind,
  sets,
  shaft,
  w: 16,
  h: 64,
  free: true,
  ...more,
})

const kettle = still(26, 24, (b) => {
  b.d(ink, 1, 21, 24, 3)
  for (const u of [4, 19]) b.d(ink, u, 18, 3, 5)
  b.disk(ink, 13, 13, 9, 7)
  b.disk('#59647a', 13, 13, 8, 6)
  b.disk('#8993ae', 11, 11, 4, 3)
  b.d(ink, 9, 4, 8, 3)
  b.d('#8993ae', 10, 5, 6, 1)
  b.d(ink, 12, 2, 2, 3)
  b.line(ink, 20, 13, 25, 7, 3)
  b.line('#8993ae', 20, 13, 24, 8, 1)
})
/** It makes the fog, a cupful at a time, and has never been empty. */
export const fogKettle = (more = {}) => ({
  w: 26,
  h: 24,
  reach: 12,
  kind: {
    start: (it) => (it.at = -9),
    prompt: () => 'Lift',
    use(it, w) {
      it.at = w.time
      w.noise('kettle', it.x, it.y - 12, { soft: true })
      w.puff({
        x: it.x + 11,
        y: it.y - 18,
        count: 14,
        vx: 26,
        vy: -16,
        spread: 18,
        life: 2,
        colors: tones.slice(1),
      })
      return 'operate'
    },
    step(it, w) {
      if (w.ticks % 40 === 0) w.puff({ x: it.x + 12, y: it.y - 18, count: 1, vx: 9, vy: -7, spread: 4, life: 2, colors: tones.slice(2) }) // prettier-ignore
    },
    paint(it, b, w) {
      kettle(b.ctx, it.x, it.y - (w.time - it.at < 0.3 ? 1 : 0))
    },
  },
  ...more,
})

const somebody = still(38, 34, (b) => {
  // Crayon on a page of a calendar: a round somebody with a spout, a lid for a hat, and a cloud on a string.
  b.d(ink, 0, 0, 38, 34)
  b.d('#f3e0bb', 1, 1, 36, 32)
  b.d('#c9738c', 1, 1, 36, 2)
  for (let u = 2; u < 34; u++) b.d('#7a3f49', u, 29 + (u % 5 === 0 ? 1 : 0), 1, 1)
  b.disk('#59647a', 14, 20, 7, 8)
  b.disk('#f3e0bb', 14, 20, 6, 7)
  b.d('#59647a', 8, 11, 13, 2)
  b.d('#59647a', 13, 8, 3, 3)
  b.line('#59647a', 20, 18, 25, 15, 1)
  b.d('#2a2140', 11, 18, 1, 2)
  b.d('#2a2140', 16, 18, 1, 2)
  b.d('#a45658', 12, 23, 4, 1)
  b.line('#7a3f49', 26, 27, 30, 12, 1)
  b.disk('#7fb6bd', 30, 8, 5, 3)
  b.disk('#7fb6bd', 27, 9, 3, 2)
  b.d('#a45658', 18, 0, 2, 3)
})
/** A drawing of who minds it, pinned to the wall: somebody with a lid. */
export const minder = (more = {}) => ({
  kind: { layer: -3, paint: (it, b) => somebody(b.ctx, it.x, it.y) },
  w: 38,
  h: 34,
  free: true,
  ...more,
})
