import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { done } from '../../kit/parts/finds/done.js'
import { bar } from '../../kit/parts/movers/machinery.js'
import { foggy, unmirrored } from '../parts/sight.js'
import { colAt, edgeOf, rowAt } from '../parts/spot.js'

// The upper side of the fog. Whoever comes up the false stair looks down on it as on a sea, and when she sits down
// on the bench the fair stands in it below her, made of fog, all of it, and turns until she gets up again.
const R = Math.round
const S = Math.sin
const [deep, body, face, light] = ['#6c8182', '#93a59b', '#b9c6b4', '#eef2dc']
const wheel = { x: 118, y: -96, r: 84, seats: 8 }
const ride = { x: -58, wide: 58, roof: -84 }

/** Where the fog is thin enough to see what is in it: round places, `[across, up, radius]`. */
const windows = [-42, 10, 70, 130, 190].flatMap((u) => [
  [u, 40, u < 0 ? 62 : 80],
  [u, 120, u < 0 ? 40 : 86],
])

/** The same as places in the world, as wide as the fair can be seen just now. */
export const windowsIn = (land) => {
  const { fogFair: it } = land.state
  if (!it?.shown) return []
  return windows.map(([u, up, r]) => ({ x: it.x + u, y: it.y - up, r: r * Math.min(1, it.shown * 1.5) }))
}

const upHere = (it, h) => {
  const [col, row] = [colAt(it.land, h.x), rowAt(it.land, h.y)]
  return col > 185 && col < 198 && row < 11 && unmirrored(it.land) && foggy(it.land)
}
const toward = (from, to, step) => from + Math.max(-step, Math.min(step, to - from))

// What does not move: four tents with pennants, the stand of the carousel and the legs of the wheel.
const stands = still(420, 190, (b, w, h) => {
  const m = w / 2
  const tent = (x, wide, tall) => {
    for (let v = 0; v < tall; v++) {
      const half = v < tall * 0.45 ? R((v / (tall * 0.45)) ** 1.5 * wide) : wide - 3
      b.d(deep, x - half - 1, h - tall + v, 2 * half + 2, 1)
      for (let u = -half; u < half; u += 8) b.d((u + half) % 16 ? body : face, x + u, h - tall + v, 8, 1)
    }
    for (let u = -wide; u < wide; u += 8) b.d(light, x + u, h - tall + R(tall * 0.45), 5, 3)
    b.d(deep, x - 6, h - 20, 12, 20)
    b.d(face, x, h - tall - 12, 1, 13)
    b.d(light, x + 1, h - tall - 12, 8, 3)
  }
  tent(m + 16, 20, 50)
  tent(m + 34, 26, 70)
  tent(m + 188, 20, 44)
  for (const side of [-1, 1]) {
    bar(b, deep, m + wheel.x, h + wheel.y, m + wheel.x + side * 40, h, 6)
    bar(b, face, m + wheel.x, h + wheel.y, m + wheel.x + side * 40, h, 2)
  }
  // The roof of the carousel and the drum it goes round.
  for (let v = 0; v < 22; v++) {
    const half = R((v / 21) * ride.wide)
    b.d(deep, m + ride.x - half - 1, h + ride.roof + v, 2 * half + 2, 1)
    for (let u = -half; u < half; u += 10)
      b.d((u + half) % 20 ? face : body, m + ride.x + u, h + ride.roof + v, 10, 1)
  }
  for (let u = -ride.wide; u < ride.wide; u += 8) b.d(light, m + ride.x + u, h + ride.roof + 22, 5, 3)
  b.d(body, m + ride.x - 5, h + ride.roof + 22, 10, 56)
  b.d(deep, m + ride.x - ride.wide, h - 7, 2 * ride.wide, 7)
  b.d(light, m + ride.x - ride.wide, h - 7, 2 * ride.wide, 1)
})

const horse = still(26, 20, (b) => {
  for (const [x, y, w, h] of [
    [5, 6, 13, 6],
    [16, 2, 4, 7],
    [18, 1, 6, 4],
    [2, 7, 3, 6],
    [6, 12, 2, 6],
    [15, 12, 2, 5],
  ]) {
    b.d(face, x, y, w, h)
    b.d(light, x, y, w, 1)
  }
})

function turning(b, x, y, turn, bright) {
  const { ctx } = b
  for (let n = 0; n < 5; n++) {
    const a = turn * 1.7 + (n * Math.PI * 2) / 5
    const u = R(x + ride.x + S(a) * (ride.wide - 14))
    b.d(light, u, y + ride.roof + 24, 1, 54)
    if (Math.cos(a) > -0.4) horse(ctx, u, y - 14 + R(3 * S(turn * 5 + n)))
  }
  const [cx, cy] = [x + wheel.x, y + wheel.y]
  for (let n = 0; n < wheel.seats; n++) {
    const a = turn + (n * Math.PI * 2) / wheel.seats
    const [u, v] = [cx + wheel.r * S(a), cy - wheel.r * Math.cos(a)]
    const next = turn + ((n + 1) * Math.PI * 2) / wheel.seats
    bar(b, body, cx, cy, u, v, 2)
    bar(b, face, u, v, cx + wheel.r * S(next), cy - wheel.r * Math.cos(next), 2)
    b.d(deep, R(u) - 8, R(v) + 3, 17, 13)
    b.d(face, R(u) - 7, R(v) + 4, 15, 4)
    b.d(light, R(u) - 7, R(v) + 13, 15, 2)
    b.d(light, R(u) - 1, R(v) - 2, 3, 3)
    emit(ctx, u, v, 26, '#eef2dc', 0.5 * bright)
  }
  // Somebody made of fog walks from stall to stall, with a balloon.
  for (const [n, from] of [-20, 0, 60].entries()) {
    const u = R(x + from + 26 * S(turn * 0.8 + n * 2))
    b.d(face, u - 3, y - 15, 7, 15)
    b.d(light, u - 2, y - 20, 5, 5)
    if (n !== 1) continue
    b.d(body, u + 6, y - 32, 1, 20)
    b.disk(light, u + 6, y - 35, 4)
  }
  // A string of lamps over all of it.
  for (let u = -116; u < 190; u += 12) b.d(light, x + u, y - 74 + R(16 * Math.abs(S(u / 40))), 3, 3)
}

const kind = {
  always: true,
  layer: -9,
  start: (it) => Object.assign(it, { shown: 0, turn: 0 }),
  step(it, w, dt) {
    const h = w.hero
    if (!h) return
    const { state } = it.land
    const high = upHere(it, h)
    state.fogFair = it
    state.above = toward(state.above ?? 0, high ? 1 : 0, dt / 2.4)
    it.shown = toward(it.shown, high && h.sit > 0.8 ? 1 : 0, dt / (h.sit > 0.8 ? 3 : 1.2))
    if (!it.shown) return
    it.turn += dt * 0.16
    if (it.shown === 1) done(w, it)
    if (w.reduced || w.ticks % 480) return
    w.noise('organ', it.x + ride.x, it.y, { soft: true, pitch: 0.75 })
  },
  // The fog opens on it, and behind it there is more fog and no lake.
  paint(it, b, w) {
    if (it.shown < 0.04) return
    const { ctx } = b
    const [x, y] = [R(it.x), R(it.y)]
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * Math.min(1, Math.ceil(it.shown * 9) / 6)
    ctx.save()
    ctx.beginPath()
    // On top it is no smoother than fog is.
    const top = edgeOf(it.land, 12)
    for (let u = -160; u < 320; u += 8) ctx.rect(x + u, top + R(5 * S(u / 31) + 3 * S(u / 11)), 8, 400)
    ctx.clip()
    for (const [u, up, r] of windows) b.disk('#566a6d', x + u, y - up, r + 26)
    ctx.restore()
    ctx.globalAlpha = before * (Math.ceil(it.shown * 6) / 6)
    const turn = w.reduced ? 0.2 : it.turn
    stands(ctx, x, y)
    turning(b, x, y, turn, it.shown)
    // Below the knees it is only fog again.
    for (let n = 0; n < 20; n++) {
      const u = x - 124 + n * 18 + R(5 * S(turn * 3 + n * 2.4))
      b.d(n % 3 ? '#82948c' : body, u, y - 6 + ((n * 5) % 9), 46, 4)
    }
    ctx.globalAlpha = before
  },
}

export const fogFair = { id: 'fog-fair', kind, w: 420, h: 190, free: true }
