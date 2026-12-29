import * as warren from '../living/warren.js'
import { drop } from '../ascent.js'
import { litBy } from '../hollows/travel.js'
import { defaultMovement, heroSize, integrate } from '@hermretro/hermatic-engine/physics/collision'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import { remember, useTools } from '../adventure/tools.js'
import { signatures, impression } from './cuts.js'

export const current = (g) => (g.under ? g.site.passages.find((c) => c.id === g.under) : null)
export const mouthAt = (g) =>
  g.site.mouths.find((p) => g.hero.ground === p.ground && Math.abs(p.x - g.hero.x) <= 24)
export const open = (g, cut, p) =>
  !p.lock ||
  g.finds.has(impression(cut.id)) ||
  (p.lock === 'ink'
    ? g.finds.has('ink-bridge')
    : p.lock === 'bell' || p.lock === 'prism'
      ? false
      : g.finds.has(p.lock))

export function recover(site, save, x) {
  if (!site || !save.foot) return
  const finds = Array.isArray(save.finds) ? save.finds : []
  const ledge = site.highways.find(
    (w) =>
      w.id === save.foot &&
      w.trail === save.trail &&
      x >= w.left &&
      x <= w.right &&
      (!w.secret || finds.includes(w.secret)),
  )
  if (ledge) return ledge
  for (const cut of site.passages) {
    if (cut.name !== save.trail || !finds.includes(impression(cut.id))) continue
    return cut.steps.find((w) => {
      // A boot can still be supported just beyond a solid lip.
      const margin = w.solid ? heroSize.half - 0.001 : 0
      return (
        (!w.secret || finds.includes(w.secret)) &&
        w.id === save.foot &&
        w.site === site &&
        x >= w.left - margin &&
        x <= w.right + margin
      )
    })
  }
}

export function vent(g, cut) {
  const h = g.hero
  if (!h.ground || h.ground.index !== 0 || g.shaft) return
  return cut.mouths.find((p) => Math.abs(p.x - h.x) <= 28)
}

// An unlocked route can always be followed in either direction. A light
// shaft is a real length of travel, with the same x above and below.
export function descendInto(g, input) {
  if (!input.drop || input.jump || input.use || g.room || g.climb) return false
  const p = mouthAt(g)
  if (!p || !open(g, p.cut, p)) return false
  remember(g, impression(p.cut.id))
  if (p.cut.id === 'hush') remember(g, 'house')
  g.under = p.cut.id
  g.shaft = { index: p.cut.mouths.findIndex((q) => q.x === p.x), up: false, start: g.hero.y, age: 0 }
  g.checkpoint = { ground: p.ground, x: g.hero.x }
  return true
}

export function waterHeight(g, cut) {
  if (!cut?.pool) return Infinity
  if (cut.id !== 'tide' || !g.finds.has('empty-tide')) return cut.pool.top
  const t = g.reduced ? 1 : clamp((g.time - (g.foundAt['empty-tide'] ?? -10)) / 3, 0, 1)
  return cut.pool.top + t * 221
}
export function insideWater(g, cut = current(g)) {
  const top = waterHeight(g, cut)
  if (!cut?.pool || g.hero.y < top || cut.bed.surface(g.hero.x) <= top + 2) return null
  return { top }
}
// The camera, simulation and painted lip must agree on which floors
// remain above water. Solid stone continues underwater.
export function footholds(g, cut) {
  const top = waterHeight(g, cut)
  return cut.steps.filter(
    (w) =>
      (!w.secret || g.finds.has(w.secret)) &&
      (!g.hero.dropping || w !== g.checkpoint.ground) &&
      (!w.index || w.solid || w.top < top),
  )
}

// Bring the car up to speed over a short length of cable and brake by
// the same amount at the other end. Integrate the two ramps analytically
// so the deck, feet and camera can share one height, including on rewind.
function winch(g, cut, dt, arrive) {
  const h = g.hero
  const car = g.shaft
  const p = cut.mouths[car.index]
  const dest = car.up
    ? p.ground
    : cut.steps.find((w) => w.index === 0 && w.left <= p.x && w.right >= p.x)
  const target = dest.surface(p.x)
  const distance = target - car.start
  const ramp = 0.24
  const speed = car.up ? 218 : 271
  const duration = Math.abs(distance) / speed + ramp
  const t = (car.age = Math.min(duration, car.age + dt))
  const left = duration - t
  const length =
    t < ramp
      ? (t * t) / (2 * ramp)
      : left < ramp
        ? duration - ramp - (left * left) / (2 * ramp)
        : t - ramp / 2
  const y = car.start + Math.sign(distance) * speed * length
  h.ground = null
  h.x += clamp(p.x - h.x, -156 * dt, 156 * dt)
  h.vx = h.buffer = h.landing = h.coyote = 0
  h.dropping = false
  h.vy = (y - h.y) / dt
  h.lastFloor = h.y = y
  if (left > 0) return
  h.x = p.x
  h.lastFloor = h.y = target
  h.vy = 0
  h.ground = dest
  g.shaft = null
  if (car.up) g.under = null
  arrive(g, p.site)
  return 'land'
}

const pace = { ...defaultMovement, coyoteTime: 0.095 }
const slide = { ...pace, speed: 287 }

export function deeper(g, cut, dt, input, arrive, save) {
  const h = g.hero
  const exit = vent(g, cut)
  if (exit && input.upTap) {
    g.shaft = { index: cut.mouths.indexOf(exit), up: true, start: h.y, age: 0 }
    g.checkpoint = { ground: h.ground, x: h.x }
  }
  if (g.shaft) return winch(g, cut, dt, arrive)
  const ground = h.ground,
    x = h.x
  const n = g.finds.size
  const event = useTools(g, input)
  if (cut.id === 'nursery') warren.updateBelow(g, cut)
  if (
    cut.id === 'tide' &&
    g.echo?.at === g.time &&
    Math.hypot(x - cut.start - 822, h.y - cut.datum + 22) < 103
  )
    remember(g, 'empty-tide')
  if (
    cut.id === 'zero' &&
    g.echo?.at === g.time &&
    Math.hypot(x - cut.start - 706, h.y - cut.datum + 166) < 102
  )
    remember(g, 'homecoming')
  if (
    cut.id === 'tide' &&
    waterHeight(g, cut) > cut.datum + 172 &&
    g.echo?.at === g.time &&
    Math.hypot(x - cut.start - 1265, h.y - cut.datum - 176) < 96
  )
    remember(g, 'low-bell')
  if (
    cut.id === 'nursery' &&
    g.echo?.at === g.time &&
    Math.abs(x - cut.start - 1814) < 98 &&
    h.y > cut.datum + 60
  )
    remember(g, 'mole-run')
  if (cut.id === 'flour' && g.finds.has('head-water') && h.ground?.index === 3)
    remember(g, 'mill-delivery')
  if (cut.mark) {
    const u = cut.start + cut.mark,
      y = cut.bed.surface(u)
    const lit =
      g.beam?.at === g.time && Math.abs(g.beam.y - y + 22) < 21 && (g.beam.x - u) * (g.beam.end - u) <= 0
    const near = Math.hypot(u - h.x, y - h.y) < (cut.id === 'choir' ? 128 : 40)
    const solved =
      (cut.id === 'hush' && near) ||
      (cut.id === 'choir' && near && g.echo?.at === g.time) ||
      (cut.id === 'margin' && lit)
    if (solved) remember(g, 'seal-' + cut.id)
    if (signatures.every((id) => g.finds.has('seal-' + id))) remember(g, 'zero')
  }
  if (g.finds.size !== n) save(g)
  if (ground?.index > 0 && input.drop && !input.jump && !input.use) {
    g.checkpoint = { ground, x }
    drop(h)
    h.dropping = true
    h.vy = 54
  }
  const water = insideWater(g, cut)
  const shapes = footholds(g, cut)

  const bounds = { left: cut.left + 17, right: cut.right - 17 }
  const move = ground && cut.id === 'ice' && input.down ? slide : pace
  integrate(h, input, dt, shapes, bounds, water, move)
  if (water) {
    h.y = Math.min(h.y, cut.bed.surface(h.x) - 1)
    h.lastFloor = h.y
    h.ground = null
    h.dropping = false
    if (cut.id === 'whale' && input.down && (input.left || input.right))
      h.vx = Math.sign(h.vx) * Math.min(175, Math.abs(h.vx) + 19)
  }
  g.stride += Math.abs(h.x - x)
  const site = g.site.path.sites.find((s) => h.x < s.right)
  if (site !== g.site) {
    g.site = site
    g.seen.add(site.id)
  }
  if (h.ground && h.ground !== ground) {
    h.dropping = false
    arrive(g, h.ground.site)
    if (!ground) return 'land'
  }

  if (!event && ground && h.vy < 0 && !water) return 'jump'
  return event
}

export function awaken(g, dt) {
  if (g.room) return
  const h = g.hero
  const id = g.site.id
  const at = (x) => g.site.left + x
  const has = (k) => g.finds.has(k)
  if (
    id === 'unfinished' &&
    g.trail === 'The Author’s Crossing' &&
    has('ink-bridge') &&
    litBy(g, at(6496), -49)
  ) {
    remember(g, 'paper-flight')
    if (has('printed-letter') && has('homecoming')) remember(g, 'addressed')
  }
  if (
    id === 'sunset-lake' &&
    g.night &&
    has('addressed') &&
    h.ground === g.site.floor &&
    litBy(g, at(796), g.site.floor.surface(at(796)) - 21, 32)
  )
    remember(g, 'backstage')
  if (
    id === 'marsh' &&
    g.trail === 'Wingspan' &&
    Math.abs(h.x - at(1410)) < 56 &&
    h.ground &&
    Math.abs(h.vx) < 1
  ) {
    g.watch = (g.watch ?? 0) + dt
    if (g.watch > 1.25) remember(g, 'feed-chick')
  } else g.watch = 0
  if (
    id === 'silent' &&
    g.trail === 'Night Laundry' &&
    g.echo?.at === g.time &&
    Math.abs(h.x - at(7055)) < 130
  )
    remember(g, 'rain-barrel')
  if (id === 'crystal-caverns' && litBy(g, at(3310), g.site.floor.surface(at(3310)) - 23, 31))
    remember(g, 'weather-glass')
  const branch = g.site.foxBranch
  if (branch) {
    // The fox finishes a run even when the visitor backs away. It waits
    // near the rope, then looks back. A westbound approach reverses it.
    const x = h.x - branch.left
    const last = branch.right - branch.left - 24
    if (x < -420 || x > last + 420) g.fox = null
    else {
      const f = (g.fox ??= x > (last + 24) / 2 ? { offset: last - 23, dir: -1 } : { offset: 47, dir: 1 })
      if (!f.running && Math.abs(h.y - branch.surface(h.x)) < 96 && Math.abs(x - f.offset) < 88) {
        if (f.offset > 24 && f.offset < last) f.running = true
      }
      if (f.running) {
        f.offset = clamp(f.offset + f.dir * (g.reduced ? last : 183 * dt), 24, last)
        if (f.offset === 24 || f.offset === last) {
          f.running = false
          f.dir *= -1
        }
      }
    }
  }
  if (
    g.site.id === 'marsh' &&
    Math.abs(h.x - g.site.left - 675) < 56 &&
    h.ground === g.site.floor &&
    Math.abs(h.vx) < 1
  ) {
    g.hush = (g.hush ?? 0) + dt
    if (g.hush > 1.65) remember(g, 'bird')
  } else g.hush = 0
  if (g.site.id === 'frames' && g.beam?.at === g.time) {
    const x = g.site.left + 2586
    if (Math.abs(g.beam.y - g.site.floor.surface(x) + 20) < 40 && (g.beam.x - x) * (g.beam.end - x) <= 0)
      remember(g, 'splice')
  }
  for (const p of g.site.mouths) {
    if (open(g, p.cut, p) || Math.abs(h.x - p.x) > 254) continue
    const near = p.ground === h.ground || Math.abs(p.y - h.y) < 54
    const beam = g.beam
    const lit =
      beam?.at === g.time && Math.abs(beam.y - p.y + 22) < 39 && (beam.x - p.x) * (beam.end - p.x) <= 0
    const rang = near && g.echo?.at === g.time && Math.hypot(h.x - p.x, h.y - p.y) < 134
    if (p.lock === 'house' && lit) remember(g, 'house')
    if ((p.lock === 'bell' && rang) || (p.lock === 'prism' && lit)) remember(g, impression(p.cut.id))
  }
}
