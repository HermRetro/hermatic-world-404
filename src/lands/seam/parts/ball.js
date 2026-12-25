import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { smash } from '../../kit/parts/gates/cracked.js'
import { coats } from '../../kit/parts/creatures/index.js'
import { gravel, ink } from '../look/tones.js'
import { wet } from './line.js'
import { across, floorOf, isWet, onSide, surface, underRoof } from './sides.js'
import { small } from './tank.js'

// What the paperweight is in the great sea: a ball of glass five squares wide. It comes down through the surface
// under the hole of the lid, and after a while a paw as thick as a tree comes and takes it out again.
const R = Math.round
const radius = 40
const heavy = 99
// How fast it sinks, and how long it lies there before she is asked to fetch it.
const sinking = 250
const rests = 13
const paw = { down: 1.3, up: 1.7 }

const glass = still(2 * radius + 2, 2 * radius + 2, ({ ctx, d, disk }, w, h) => {
  const c = radius + 1
  disk(ink, c, c, radius)
  disk('#17505f', c, c, radius - 1)
  disk('#1f6f78', c - 1, c - 2, radius - 4)
  disk('#2f7f97', c - 3, c - 6, radius - 10)
  // The world stands on its head in it: gravel above, lamplight below.
  for (let v = -31; v < -12; v += 3) {
    const half = Math.sqrt(33 * 33 - v * v)
    for (let u = -half; u < half; u += 5) d(gravel[1 + ((R(u) & 6) >> 1)], c + u + (v & 1), c + v, 4, 2)
  }
  for (const [y, wide] of [
    [22, 30],
    [25, 24],
    [28, 14],
  ])
    d('#d6a066', c - wide / 2, c + y, wide, 2)
  // Light along its left edge, and the bright window every glass has.
  for (let a = 2.3; a < 4.2; a += 0.02)
    d('#b7e3d0', c + R(36 * Math.cos(a)), c + R(36 * Math.sin(a)), 2, 2)
  for (let a = -0.4; a < 0.9; a += 0.03) d('#5fb3ae', c + R(37 * Math.cos(a)), c + R(37 * Math.sin(a)))
  ctx.globalAlpha = 0.9
  for (let n = 0; n < 11; n++) d('#eefaf0', c - 24 + (n >> 1), c - 20 + n, 9 - (n >> 1))
  d('#eefaf0', c - 25, c - 4, 3, 7)
})

/** How deep the ball hangs at a distance from its middle, counted from its lowest point. */
const belly = (u) => radius - Math.sqrt(Math.max(0, radius * radius - u * u))
const feelers = [-36, -28, -18, -8, 0, 8, 18, 28, 36]
const touches = (w, x, y) =>
  y > floorOf(9) &&
  feelers.some((u) => {
    const v = R(y - belly(u))
    return w.plane.filled(R(x + u), v, v + 1, false, wet)
  })

const roofOf = (it) => (it.roof ??= it.land.things.find((one) => one.name === 'castle-roof'))
const inHerSight = (it, w) => isWet(w, it.x, it.y - radius)

/** Lets it fall in under the hole of the lid. */
export function sink(land, w, sunk) {
  const it = land.state.ball
  Object.assign(it, {
    act: 'falls',
    sunk,
    x: across(sunk.notch),
    y: floorOf(3),
    speed: 60,
    for: 0,
    wetted: false,
  })
}

function falls(it, w, dt) {
  const goal = it.y > surface ? sinking : 520
  it.speed += Math.max(-900 * dt, Math.min(700 * dt, goal - it.speed))
  if (!it.wetted && it.y > surface) {
    it.wetted = true
    if (inHerSight(it, w)) {
      w.noise('splash', it.x, surface, { size: 2.4, range: 1400 })
      const from = { x: it.x, y: surface, wide: 34 }
      w.puff({
        ...from,
        vy: -150,
        spread: 90,
        count: 26,
        gravity: 320,
        size: 2,
        colors: ['#d5f2dc', '#5fb3ae'],
      })
    }
  }
  const roof = roofOf(it)
  const top = roof && roof.y - roof.h
  const over = roof && !roof.broken && Math.abs(roof.x - it.x) < 16
  for (let n = R((it.part = (it.part ?? 0) + it.speed * dt)); n > 0; n--) {
    it.part -= 1
    if (over && !roof.broken && it.y >= top) {
      smash(w, roof)
      w.set(it.land, it.sets, true, true)
      it.speed = 40
      strike(it, w, 0.5)
      it.air = { t: 0, x: it.x, y: it.y + 60 }
      break
    }
    if (touches(w, it.x, it.y + 1)) return lands(it, w)
    it.y++
  }
  // Air it has taken along.
  if (w.ticks % 5 === 0 && inHerSight(it, w))
    w.puff({
      x: it.x,
      y: it.y - 60,
      vy: -40,
      spread: 20,
      wide: 30,
      count: 2,
      gravity: -60,
      life: 0.9,
      size: 2,
      colors: ['#b7e3d0'],
    })
  watched(it, w)
}

// Seen from the desk: the picture goes along with it for as long as it falls.
function watched(it, w) {
  if (!inHerSight(it, w) || Math.abs(w.hero.x - it.x) < 280) return
  w.glance(it.x, Math.max(it.y - 60, floorOf(12)), 1.5)
}

function strike(it, w, hard) {
  if (!inHerSight(it, w)) return
  if (!w.reduced && Math.abs(w.hero.x - it.x) < 1100) w.shake = Math.max(w.shake, hard)
  w.call('thud', it.x, it.y, { weight: heavy, w: 2 * radius, h: 2 * radius }, 900)
  w.noise('giant', it.x, it.y, { range: 1500 })
}

function lands(it, w) {
  it.act = 'rests'
  it.for = 0
  it.y = R(it.y)
  strike(it, w, 0.35)
  if (!inHerSight(it, w)) return
  const colors = [gravel[2], gravel[3], gravel[4]]
  w.puff({
    x: it.x,
    y: it.y - 2,
    vy: -90,
    spread: 130,
    wide: 40,
    count: 30,
    gravity: 190,
    drag: 2,
    life: 1.1,
    size: 2,
    colors,
  })
}

function rested(it, w, dt) {
  it.for += dt
  if (it.for > rests && !it.sunk.back) it.sunk.back = true
  // The paw comes as soon as the cat has hers in the water.
  if (it.sunk.back && it.land.state.cat.paw === 2) {
    it.act = 'paw'
    it.for = 0
    it.low = it.y
    if (inHerSight(it, w)) w.noise('whoosh', it.x, it.y - 160, { size: 2, range: 900 })
  }
}

function taken(it, w, dt) {
  it.for += dt
  const u = Math.max(0, it.for - paw.down) / paw.up
  it.y = it.low - R(u * u * (it.low - floorOf(-4)))
  if (u >= 1) it.act = null
}

function rising(it, w, dt) {
  const { air } = it
  air.t += dt
  air.y -= 95 * dt
  if (air.y < surface) {
    w.noise('bubble', air.x, surface, { size: 3, range: 900 })
    w.puff({
      x: air.x,
      y: surface,
      vy: -90,
      spread: 90,
      wide: 30,
      count: 22,
      gravity: 260,
      size: 2,
      colors: ['#d5f2dc', '#5fb3ae'],
    })
    it.air = null
  }
}

const kind = {
  always: true,
  layer: 4,
  start(it) {
    const { state } = it.land
    state.ball = it
    it.act = it.air = it.sunk = null
    ;(state.inTank ??= []).push((b, glassy, w) => {
      if (!it.act) return
      const [x, y] = small(glassy, it.x, it.y).map(R)
      b.disk('#d5f2dc', x, y - 2, 2)
      b.d('#5fb3ae', x, y - 1, 2, 2)
      if (it.act === 'paw') b.d(coats.cream.P, x - 1, glassy.y - 34, 3, y - glassy.y + 31)
    })
  },
  step(it, w, dt) {
    if (it.air) rising(it, w, dt)
    if (it.act === 'falls') falls(it, w, dt)
    else if (it.act === 'rests') rested(it, w, dt)
    else if (it.act === 'paw') taken(it, w, dt)
  },
  // She can stand on it, and nobody is ever under it: from the side it lets her pass.
  floor(it, x, w) {
    if (it.act !== 'rests' || x < it.land.state.line) return null
    const u = x - it.x
    return Math.abs(u) < radius - 4 ? it.y - 2 * radius + belly(u) : null
  },
  paint(it, b, w, t) {
    if (it.air) bubble(it.air, b, w, t, it)
    if (!it.act) return
    onSide(b, it, wet, [it.x - 44, it.x + 44], () => {
      const whole = () => {
        glass(b.ctx, it.x, it.y + 1)
        if (it.act === 'paw') limb(it, b)
      }
      // From behind the edge of the roof, where the rim of the tank must be.
      if (it.act === 'paw' || it.y < floorOf(12)) underRoof(b, w, [it.x - 42, it.x + 42], whole)
      else whole()
      emit(b.ctx, it.x, it.y - radius, 70, 0x8fd6e0, 0.5)
    })
  },
}

function bubble(air, b, w, t, it) {
  onSide(b, it, wet, [air.x - 60, air.x + 60], () => {
    const wobble = w.reduced ? 0 : Math.sin(t * 5) * 3
    const [x, y] = [R(air.x), R(air.y)]
    const [r, s] = [R(38 + wobble), R(25 - wobble)]
    b.ctx.globalAlpha = 0.35
    b.disk('#5fb3ae', x, y, r, s)
    b.ctx.globalAlpha = 1
    for (let a = 0; a < 6.28; a += 0.025) b.d('#d5f2dc', x + r * Math.cos(a), y + s * Math.sin(a))
    b.d('#eefaf0', x - r * 0.6, y - s * 0.5, 10, 2)
    for (let n = 0; n < 7; n++)
      b.disk('#b7e3d0', x + 44 * Math.sin(n * 2.4), y + 24 + n * 9, 3 - (n >> 2))
  })
}

// It reaches in from above and has it between its toes.
function limb(it, b) {
  const { d } = b
  const down = Math.min(1, it.for / paw.down)
  const grip = it.y - 2 * radius + 26
  const from = floorOf(-6)
  const tip = it.for < paw.down ? R(from + (grip - from) * (1 - (1 - down) ** 2)) : grip
  const { P, V, g, C } = coats.cream
  for (let u = -30; u < 30; u += 2) {
    const top = floorOf(0)
    const bottom = tip + R(6 * Math.sqrt(Math.max(0, 1 - ((((u + 30) % 15) - 7.5) / 8) ** 2))) - 4
    const x = R(it.x + u)
    const edge = Math.abs(u + 1) > 27
    d(edge ? ink : u < -14 ? V : P, x, top, 2, bottom - top)
    // Darker below the elbow, as on the small one, and white rings of fur.
    if (!edge && bottom - 34 > top) d(u < -8 ? C : g, x, bottom - 34 - R(3 * Math.sin(u)), 2, 32)
    d(ink, x, bottom - 1, 2, 2)
  }
  for (const u of [-16, -1, 14]) d(ink, it.x + u, tip - 12, 1, 12)
}

export const ball = (options) => ({
  kind,
  id: 'ball',
  x: 0,
  y: 0,
  w: 2 * radius,
  h: 2 * radius,
  free: true,
  ...options,
})
