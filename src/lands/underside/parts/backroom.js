import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { size } from '../../kit/tiles.js'
import { burns, chart, cold, nobodys, places, star } from '../look/firemap.js'

// The room of the fire nobody lit. Its window looks at the place where she arrived, from behind: one sees the
// battens that hold it up, and a small girl who stands on the ceiling there. Whoever sits down at the fire sees all
// other fires through the rock.
const R = Math.round
const [wood, copper, bright, light] = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const [wide, tall] = [56, 34]

const view = still(wide, tall, ({ d }) => {
  d(ink, 0, 0, wide, tall)
  d(wood, 1, 1, wide - 2, tall - 2)
  d(bright, 1, 1, wide - 2, 1)
  d(ink, 3, 3, wide - 6, tall - 6)
  // From behind left is right: the pond, the hills, and the shelf of somebody with a helmet.
  const [l, r, t, b] = [4, wide - 4, 4, tall - 4]
  for (let y = t; y < b; y++) d(y < 14 ? '#2a6886' : y < 22 ? '#223f62' : '#1c2347', l, y, r - l, 1)
  for (const [x, y] of [
    [9, 24],
    [16, 19],
    [23, 27],
    [30, 22],
    [37, 28],
    [44, 25],
    [48, 20],
  ])
    d('#9fd8d8', x, y)
  for (let x = l; x < r; x++) {
    const deep = 6 + R(2 * Math.sin(x * 0.18) + Math.sin(x * 0.5))
    d('#1b6670', x, t, 1, deep)
    d('#53b9a4', x, t + deep, 1, 1)
  }
  d('#dd8160', 17, t, 7, 8)
  d('#ffcc87', 17, t + 8, 7, 1)
  for (const [x, long] of [
    [33, 7],
    [45, 9],
  ]) {
    d('#93405a', x, t + 7, 1, long)
    for (let n = 1; n < long; n += 2)
      d('#e0706a', x - 1 - ((long - n) >> 2), t + 7 + n, 3 + ((long - n) >> 1), 1)
  }
  d('#4a9392', 6, 23, 9, 2)
  d('#8cc7b0', 6, 23, 9, 1)
  d(copper, 9, 19, 3, 4)
  d(light, 9, 19, 3, 1)
  // The battens.
  for (const x of [15, 40]) {
    d(ink, x - 1, t, 4, b - t)
    d(wood, x, t, 2, b - t)
  }
  d(ink, l, 16, r - l, 3)
  d(wood, l, 17, r - l, 1)
})

const window = {
  layer: -3,
  start(it) {
    it.part = 0
    it.looks = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const here = Math.abs(h.x - it.fire.x) < 44 && Math.abs(h.y - it.fire.y) < 30
    const sits = here && h.sit > 0.8
    if (sits) done(w, it, { x: it.fire.x, y: it.fire.y - 12 })
    it.part = Math.max(0, Math.min(1, it.part + (sits ? dt / 1.6 : -dt / 0.7)))
    // She feels it, a little late.
    it.looks = here ? Math.min(2, it.looks + dt) : 0
  },
  paint(it, b, w, t) {
    view(b.ctx, it.x, it.y)
    const [x, y] = [R(it.x) + 1, R(it.y) - tall + 12]
    girl(b, x, y, it.looks > 1.2, w.reduced ? 0 : t)
    emit(b.ctx, it.x, it.y - tall / 2, 34, 0x9fd8d8, 0.5)
  },
  near(it, b, w, t) {
    if (it.part <= 0) return
    const map = chart(b, it.part, w.reduced ? 0 : t)
    for (const one of places) {
      const [x, y] = map.at(one.map)
      if (!burns(w, one.name)) {
        cold(b, x, y)
        continue
      }
      star(b, x, y, map.t, one.name === nobodys ? 0.7 : 0)
      map.glow(x, y, 0.8)
      // The same stroke somebody has made on a slate.
      if (one.name === nobodys) b.d('#fff3bb', x - 5, y + 6, 11, 1)
    }
    map.end()
  },
}

// Her feet are up. When she looks up, or down, she lifts a hand.
function girl(b, x, y, up, t) {
  b.d('#24152f', x - 1, y, 1, 3)
  b.d('#24152f', x + 1, y, 1, 3)
  b.d('#4a9392', x - 1, y + 2, 3, 4)
  b.d('#24152f', x - 2, y + 6, 5, 4)
  b.d('#ffb29a', up ? x - 1 : x, y + 6, up ? 3 : 2, 2)
  b.d('#e0706a', x - 3, y + 7, 1, 2)
  b.d('#e0706a', x + 3, y + 7, 1, 2)
  if (!up) return
  const wave = Math.floor(t * 2) % 2
  b.d('#ffb29a', x + 3 + wave, y + 3, 1, 2)
  b.d('#ffb29a', x + 2, y + 4)
}

const sleeper = {
  layer: 1,
  reach: 12,
  // Whoever has sat down looks at something else.
  prompt: (it, w) => (w.hero.sit > 0 ? null : 'Stroke'),
  use(it, w) {
    it.until = w.time + 2.4
    w.noise('cat', it.x, it.y)
    return 'operate'
  },
  start: (it) => (it.until = 0),
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    const breath = !w.reduced && Math.sin(t * 1.7) > 0 ? 1 : 0
    const awake = w.time < it.until
    // Black, rolled up, with white socks; one ear is always up.
    b.d(ink, x - 9, y - 7 - breath, 18, 7 + breath)
    b.d(ink, x - 7, y - 9 - breath, 13, 3)
    b.d('#3a2f55', x - 6, y - 9 - breath, 9, 1)
    b.d(ink, x - 12, y - 8, 8, 7)
    b.d(ink, x - 12, y - 10, 2, 2)
    b.d(ink, x - 6, y - 10, 2, 2)
    b.d('#fff3bb', x - 5, y - 2, 4, 2)
    b.d('#fff3bb', x + 1, y - 2, 4, 2)
    b.d(ink, x + 7, y - 3, 4, 3)
    if (awake) b.d('#ffcc87', x - 11, y - 6, 2, 1)
    else b.d('#8f4d63', x - 11, y - 5, 2, 1)
    if (awake && !w.reduced) b.d(ink, x + 10, y - 6 - (Math.floor(t * 2) % 2), 2, 4)
  },
}

const moths = {
  layer: 5,
  paint(it, b, w, t) {
    // Something warm comes through the seam of a rock that is only painted.
    const [x, y] = [R(it.x), R(it.y)]
    const glow = w.reduced ? 0.5 : 0.5 + 0.3 * Math.sin(t * 1.3)
    b.ctx.save()
    b.ctx.globalAlpha = 0.45 + 0.4 * glow
    for (const [v, long] of [
      [-44, 5],
      [-30, 9],
      [-13, 6],
    ])
      b.d(bright, x, y + v, 1, long)
    b.ctx.restore()
    emit(b.ctx, x + 1, y - 24, 22, 0xffb07a, 0.5 * glow)
    // The warm star she saw under glass is set in the wall. A pair
    // of cat's eyes looks into the car as its floor comes level.
    if (it.land.state.afterimage && !w.found.has(nobodys)) {
      star(b, x, y - 29, w.reduced ? 0 : t, 0.92)
      const height = (it.land.state.hoist ?? 0) * 29
      if (Math.abs(height - 6) < 3) {
        for (const u of [3, 8]) b.d('#fff3bb', x + u, y - 9, 2, 2)
        b.d(light, x - 4, y - 1, 12, 1)
      }
    }
    if (w.reduced) return moth(b, x - 3, y - 26, 0)
    const u = t % 11
    // It circles, makes up its mind, flies into the wall, and is gone for a while.
    if (u < 6)
      moth(b, x - 30 + 17 * Math.cos(u * 2.1) + 5 * Math.sin(u * 5), y - 34 + 12 * Math.sin(u * 2.9), t)
    else if (u < 7.4) {
      const k = (u - 6) / 1.4
      const [fx, fy] = [x - 30 + 17 * Math.cos(12.6) + 5 * Math.sin(30), y - 34 + 12 * Math.sin(17.4)]
      moth(b, fx + (x - fx) * k, fy + (y - 26 - fy) * k + 4 * Math.sin(k * 9), t)
    }
  },
}
function moth(b, x, y, t) {
  const [u, v] = [R(x), R(y)]
  const open = Math.floor(t * 6) % 2
  b.d('#5f3258', u, v - 1, 1, 3)
  b.d('#fff3bb', u - 1 - open, v - 1, 1 + open, 2)
  b.d('#fff3bb', u + 1, v - 1, 1 + open, 2)
}

/** `fire` is the foot of the fire in it, as `[column, floor]`; `edge` the column where the false rock begins. */
export function backroom({ land, fire: [col, floor], edge }) {
  const x = (c) => land.at[0] + (c + 0.5) * size
  const y = land.at[1] + floor * size
  return [
    { id: 'back-window', kind: window, x: x(93.2), y: y - 25, w: wide, h: tall, fire: { x: x(col), y } },
    { id: 'back-cat', kind: sleeper, x: x(94), y, w: 22, h: 10 },
    { id: 'back-moth', kind: moths, x: land.at[0] + edge * size, y, w: 80, h: 60 },
  ]
}
