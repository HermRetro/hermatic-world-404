import { wildlifeArt } from './nature/fauna.js'
import { emit } from './lighting/lights.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { brush, ink, cream, peach } from './brush.js'
import { floorAt, regionAt, nearbyShafts, lakeStart, lakeEnd } from './atlas.js'
import { crystalRoof, spike, sheltered } from './cave-mouths.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
const R = Math.round,
  S = Math.sin,
  C = Math.cos,
  abs = Math.abs
// World coordinates also drive the phases so revisiting a clearing never restarts it.
export function stag({ line, disk, d }, x, y, time, visitor, speed = 0, white = false, ground = null) {
  const coat = white ? '#e4f5f8' : '#c37859',
    shade = white ? '#88a5c2' : '#8e4d50'
  const pace = clamp(speed / 119, 0, 1)
  const stride = time * (pace > 0.5 ? 17 : 7)
  const bend = clamp((abs(visitor - x) - 54) / 55, 0, 1) * (0.5 + 0.5 * S(time * 0.89))
  const lift = R(3 * pace * Math.max(0, S(stride)))
  for (let j = 0; j < 4; j++) {
    const a = x + 4 + (j % 2) * 17 + Math.floor(j / 2) * 4
    // Diagonal pairs alternate contact. Plant each hoof on its own slope.
    const step = stride + (j === 1 || j === 2 ? Math.PI : 0)
    const hoof = R(a + (j < 2 ? -3 : 2) + S(step) * Math.min(6, speed * 0.11))
    const foot = (ground ? ground(hoof) : y) - R(Math.max(0, C(step)) * 5 * pace)
    line(j < 2 ? shade : coat, a, y - 19 - lift, hoof, foot - 3, 2)
    d(ink, hoof, foot - 1, 3)
  }
  y -= lift
  disk(shade, x + 15, y - 20, 15, 7)
  disk(coat, x + 15, y - 22, 15, 5)
  for (let i = 0; i < 6; i++) d(peach, x + 5 + i * 3, y - 24 + (i % 2) * 2, 2)
  line(cream, x + 27, y - 21, x + 31, y - 25 - 3 * pace, 2)
  const u = x - 5 - 9 * bend - 6 * pace
  const grass = ground && bend ? ground(R(u) - 6) : y
  const v = y - 36 + (30 + grass - y) * bend + 5 * pace
  line(shade, x + 1, y - 21, u - 1, v, 5)
  line(coat, x + 2, y - 22, u, v, 4)
  disk(coat, u, v, 6, 4)
  disk(peach, u - 5, v + 2, 3, 2)
  d(ink, u - 7, v + 1, 2, 2)
  d(ink, u - 2, v - 1, 2, 2)
  line(coat, u + 2, v - 3, u + 7, v - 8 + S(time * 3), 2)
  for (const side of [-1, 1]) {
    line('#edb282', u + side, v - 3, u + side * 5, v - 13)
    line('#edb282', u + side * 4, v - 9, u + side * 9, v - 12)
  }
}
export function kingfisher({ d }, x, y, t, h, flying = false) {
  const distance = Math.hypot(h.x - x, (h.y ?? y) - y)
  const alarm = clamp((72 - distance) / 55, 0, 1)
  const wing = Math.round(S(t * 24) * 5)
  const a = x + (h.x < x ? 1 : -1) * alarm * 39,
    b = y - alarm * (44 + S(t * 5) * 8)
  d('#142044', a - 5, b - 9, 10, 8)
  d('#53bdc7', a - 5, b - 11, 8, 4)
  d('#fff1bf', a - 4, b - 10, 2, 2)
  d(ink, a - 11, b - 8, 8, 2)
  d('#ffa85b', a - 4, b - 6, 5, 5)
  d('#2d83a7', a + 1, b - 6, 6, 3)
  d('#244568', a + 5, b - 4, 5, 2)
  if (alarm || flying) for (let j = 0; j < 8; j++) d('#63dceb', a + j, b - 7 + (j * wing) / 6, 2, 3)
}
// A pair of finches forage on the canopy walk. Keep the escape direction
// through a pass, then wait for the deck to clear before coming back.
const flights = new WeakMap()
function finches({ d, line }, { hero, world }, t) {
  const home = -1945
  const now = world.ticks / 120
  const distance = Math.hypot(hero.x - home, hero.y - floorAt(home, 'Pine Crown'))
  let flight = flights.get(world)
  if (world.reduced) {
    flights.delete(world)
    flight = undefined
  } else if (!flight && distance < 56 + Math.min(25, abs(hero.vx) * 0.14)) {
    flight = { start: now, side: hero.x < home ? 1 : -1, back: Infinity }
    flights.set(world, flight)
  } else if (flight && now - flight.start > 1.6 && distance > 108 && !Number.isFinite(flight.back)) {
    flight.back = now
  }
  if (flight && now - flight.back > 1.1) {
    flights.delete(world)
    flight = undefined
  }
  for (let i = 0; i < 2; i++) {
    const perch = home + 22 * i
    const side = flight?.side ?? (i ? -1 : 1)
    const refuge = perch + side * (109 + 13 * i)
    const returning = flight && now >= flight.back
    const age = flight ? now - (returning ? flight.back : flight.start) - i * 0.12 : 0
    const p = clamp(age / (returning ? 0.94 : 0.68), 0, 1)
    const progress = returning ? 1 - p : p
    const hop = S(Math.PI * progress)
    const x = R(perch + (refuge - perch) * progress)
    const y = floorAt(x, 'Pine Crown') - R((65 + 12 * i) * hop)
    const dir = returning ? -side : side
    const phase = t + i * 2
    const peck = hop < 0.01 ? R(Math.max(0, S(phase * 3)) ** 5 * 3) : 0
    d(ink, x - 2, y - 3, 1, 3)
    d(ink, x + 2, y - 3, 1, 3)
    d('#9e4b45', x - dir * 7 - 2, y - 6, 6, 2)
    d('#bb5a4d', x - 5, y - 8, 10, 7)
    d(peach, x - 4, y - 6, 8, 5)
    d('#d64d44', x + dir * 3 - 3, y - 11 + peck, 6, 6)
    d(ink, x + dir * 4, y - 10 + peck, 2, 2)
    d(cream, x + dir * 7 - 1, y - 8 + peck, 3, 2)
    if (hop > 0.01) line('#ffae6c', x, y - 6, x - dir * 6, y - 8 + 6 * S(phase * 31), 3)
  }
}

export function wildlife(ctx, g, t, x, y, W, H) {
  const art = brush(ctx),
    { d, line, disk } = art
  const visible = (a) => a > x - 65 && a < x + W + 65
  const hero = g.hero
  wildlifeArt(art, g, t, x, y, W, H, stag, kingfisher)
  if (x < -1760 && x + W > -2100 && y < -210 && y + H > -420) finches(art, g, t)
  if (visible(260)) {
    const u = t % 7.3
    if (u < 0.84) {
      const a = 286 - u * 46,
        b = 288 - 21 * S((u * Math.PI) / 0.84)
      disk('#c86d5d', a, b, 5, 2)
      d(peach, a - 3, b - 1, 6)
      d(ink, a - 3, b)
      d('#e19369', a + 4, b - 2, 2, 5)
    } else if (u < 2.2) {
      const w = (u - 0.84) * 15
      d('#e7ad91', 247 - w, 288 + w * 0.23, w * 2)
      d('#a48494', 247 - w * 0.64, 290 + w * 0.27, w * 1.28)
    }
  }
  for (const s of nearbyShafts(x - 65, x + W + 65)) {
    // The old submerged wharf shaft is lined all the way to the lake.
    if (s.kind !== 'ladder' || s.bottom.style !== 'sunken-wharf' || !visible(s.x)) continue
    const n = s.bottom.y - s.top.y
    d('#101630', s.x - 11, s.top.y + 1, 22, n - 2)
    for (let j = 10; j < n; j += 58) {
      d('#d59367', s.x - 15, s.top.y + j, 3, 4)
      disk('#ffb55926', s.x - 14, s.top.y + j, 6)
    }
  }
  for (let a = Math.floor(x / 20) * 20; a < x + W + 15; a += 20) {
    const c = g.world.zones[regionAt(a)]
    if (a >= lakeStart && a < lakeEnd) continue
    if (c.event === 'bloom' || (a < 0 && c.darkness > 0.4 && a % 100 === 0)) {
      const y = floorAt(a),
        height = 6 + S(a) * 3
      const bright = c.event === 'bloom' ? c.power : c.darkness * 0.47
      d('#55b39b', a, y - height, 2, height)
      disk('#5398ab', a, y - height, 5, 2)
      disk('#98fbea', a - 1, y - height - 1, 4, 2)
      if (a % 60 === 0) emit(ctx, a, y - height, 46, cool, bright)
    }
    const b = floorAt(a),
      reach = clamp(1 - Math.hypot(hero.x - a, hero.y - b) / 35, 0, 1)
    if (a > 3920 && a < 6150) {
      const k = (1 + S(t * 2.1 + a)) * (c.event === 'bloom' ? 2.4 : 1)
      if (a % 60 === 0) emit(ctx, a, b - 8, 48, cool, 0.38 + k * 0.21)
      disk('rgba(77,209,222,' + 0.07 * k + ')', a, b - 9, 9)
      d('#86d4dc', a, b - 8, 2, 8)
      d('#a7fff4', a - 2, b - 10, 6, 3)
      if (a % 80 === 0 && !g.world.reduced) {
        const p = (t * 0.29 + a * 0.017) % 1
        const top = crystalRoof(a, b) + spike(a)
        if (p < 0.35) d('#84cde1', a, top + (b - top - 12) * (p / 0.35) ** 2, 1, 3)
      }
    } else if (a > 6240) {
      if (g.restored && a > 8240)
        for (let j = 0; j < 4; j++) {
          const u = a + 11 * S(t + j + a),
            v = b - 153 + 22 * S(a * 0.02 + t + j)
          d(j % 2 ? '#f7cd94' : '#a8f4e7', u, v, 2, 2)
        }
    } else {
      const wind = S(t * 1.8 + a * 0.04) * 2 + c.wind * 3 + reach * hero.dir * 4
      for (let j = 0; j < 3; j++) {
        const root = floorAt(a + j * 3)
        const v = root - 6 - 5 * S(j + a)
        line('#a36361', a + j * 3, root, a + j * 3 + wind, v)
        d(j % 2 ? peach : '#f98c79', a + j * 3 + wind - 1, v - 1, 3 - c.night * 2, 2 + c.night)
      }
      if (sheltered(a)) continue
      const leaf = b - 210 + Math.min(209, (((t * 22 + a * 31) % 261) + 261) % 261)
      d('#da8569', a + (leaf < b - 1 ? 9 * S(t + a) + c.wind * 7 : 0), leaf, 3, 1)
    }
  }
}
