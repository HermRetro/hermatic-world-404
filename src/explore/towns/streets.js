import { contour } from '@hermretro/hermatic-engine/physics/collision'
import { buildTrail } from '../expansions/index.js'
import { localNews } from '../life/voices.js'
import { blocks } from './blocks.js'

// The back room shares the floor of the business. Its keeper leaves a
// trace of a much older trade after the street mechanism is restored.
const memories = {
  dye: ['Unroll the indigo cloth', 'An embroidered map of the fair before the flood.'],
  dispatch: ['Read the returned mail', 'Every letter is addressed to a cloud.'],
  pit: ['Open the seed chest', 'A forest asleep in a handful of soil.'],
  cistern: ['Open the rain gauge', 'The last dry day is marked with a little sun.'],
  wool: ['Turn the spindle', 'There is a golden strand in every fleece.'],
  foundry: ['Test the tiny sun', 'A warm spot moves across the factory roof.'],
  charcoal: ['Brush away the soot', 'Underneath, an imprint of a giant foot.'],
  binding: ['Turn back the endpaper', 'An entire town lives in the margin.'],
}

export function layStreets(s, connect) {
  const town = s.town
  if (!town) return
  const left = s.left + town.start
  const decks = [],
    houses = [],
    people = [],
    animals = [],
    keys = []
  const gate = 'passage-' + s.id
  const record = 'recovered-' + s.id
  const ground = (name) => (name ? decks.find((w) => w.trail === name) : s.floor)
  function span(name, skin, points, secret = null) {
    const w = contour(
      points.map(([x, y]) => [x + left, y + town.base]),
      {
        id: s.id + '-' + name,
        site: s,
        support: s.floor,
        trail: name,
        skin,
        secret,
      },
    )
    decks.push(w)
    s.path.geometry.push(w)
    return w
  }
  function house(key, name, x, street, door, kind, from, to) {
    const floor = ground(street)
    const u = left + x
    const y = s.floor.surface(u)
    const high = floor.surface(u + door)
    const rise = y - high
    const memory = memories[key]
    const side = from < 0 ? 1 : -1
    const a = memory && side < 0 ? -380 : -236,
      z = memory && side > 0 ? 380 : 236
    const rib = kind === 'cage' ? 0 : kind === 'spiral' ? 71 : kind === 'ship' ? 37 : 54
    const cap = rise + 102
    const roofline = [
      [a, cap - 23],
      [-194, cap - 23],
      [door - 68, cap + rib * 0.55],
      [door, cap + rib],
      [door + 79, cap],
      [197, cap - 23],
      [z, cap - 23],
    ]
    const p = {
      id: 'town-' + key,
      plan: key,
      site: s,
      x: u,
      y,
      name,
      trade: key,
      town: true,
      balcony: floor,
      street: floor,
      side,
      left: u + a,
      right: u + z,
      ceiling: y - cap - rib,
      roofline,
      doors: [],
      floors: [],
      levels: [{ left: kind === 'cage' ? -201 : -151, right: 150, rise, kind, from, to, name: street }],
      memory,
      gate,
      record,
      keeper: side * 64,
      errand: side * 174,
      station: side * 106,
    }
    const sill = (street, dx, low, end, v) => {
      const w = contour(
        [
          [u + low, v],
          [u + end, v],
        ],
        { site: s, id: p.id + '-' + p.floors.length, trail: name, house: p, y: v },
      )
      p.floors.push(w)
      p.doors.push({ place: p, floor: w, road: street, x: u + dx, outside: u + dx, altitude: v })
    }
    sill(s.floor, 0, a, z, y)
    sill(floor, door, p.levels[0].left, p.levels[0].right, high)
    s.homes ??= []
    s.homes.push(p)
    houses.push(p)
  }
  function worker(lane, x, end, who, holds, text) {
    const key = 'visit-' + s.id + '-' + x
    people.push({ ground: ground(lane), start: left + x, end: left + end, who, holds, text, key })
  }
  function pet(lane, at, kind, radius) {
    animals.push({ ground: ground(lane), at: town.start + at, kind, radius })
  }
  function hoist(x, name, low = null) {
    const a = ground(low),
      b = ground(name)
    connect(s, left + x, a, b)
  }
  function secret(lane, x, name, text, skin, points) {
    const bridge = span(textures[skin], skin, points, gate)
    town.device = { ground: ground(lane), x: left + x, name, text, gate, bridge }
  }
  keys.push(gate, record)
  const street = { span, worker, pet, house, hoist, secret }
  if (town.extension) buildTrail(town, street, left, gate)
  else blocks[s.id](street)
  Object.assign(town, { decks, houses, people, animals, keys, gate, record, left })
}

const textures = {
  silk: 'Flying Colours',
  rope: 'Return Line',
  root: 'The Nursery',
  hull: 'Lifeboat',
  hay: 'Last Load',
  brass: 'Planetary Gear',
  timber: 'Lost Timber',
  paper: 'Overleaf',
}

export function streetSave(s, save, x) {
  return s?.town?.decks.find(
    (w) =>
      w.id === save.foot &&
      w.trail === save.trail &&
      x >= w.left &&
      x <= w.right &&
      (!w.secret || (Array.isArray(save.finds) && save.finds.includes(w.secret))),
  )
}

export function backRoom(g, p) {
  return p.memory && !g.finds.has(p.gate) && g.room.floor === p.floors[0]
}
export function shopBounds(g, p) {
  if (!backRoom(g, p)) return g.room.floor
  return { left: p.x - 236, right: p.x + 236 }
}

// A resident who stops to greet a stationary visitor must be close
// enough to answer on the very same step. Pausing holds the previous
// stride, so leave one pixel for rounding at the edge of the range.
const talkingDistance = 32

// Position and interaction use the same clock. Pausing the clock leaves
// the courier on the exact plank where the conversation started.
export function workerPosition(g, r) {
  const span = r.end - r.start
  const speed = r.holds ? 35 : 27
  const leg = span / speed
  const visit = r.destination
  const rest = visit ? 10 : 3
  const period = leg * 2 + rest + 4
  const phase = g.reduced ? 0 : (g.time - (g.waiting?.[r.key] ?? 0) + (Math.abs(r.start) % 7)) % period
  const returning = phase >= leg + rest
  const distance = Math.max(0, Math.min(leg, returning ? leg * 2 + rest - phase : phase))
  const inside = visit && phase > leg && !returning
  const ground = inside ? visit.floor : r.ground
  const stop = inside ? Math.min(phase - leg, leg + rest - phase, 3) : 0
  const direction = inside && visit.x - visit.place.x > 0 ? -1 : 1
  const dist = inside ? Math.min(80, Math.abs(visit.x - visit.place.x) * 0.6 + 32) : 0
  const x = r.start + Math.round(distance * speed + (direction * dist * stop) / 3)
  const y = ground.surface(x)
  const paused =
    g.speech?.speaker === r.key || (g.hero.ground === ground && Math.abs(g.hero.x - x) < talkingDistance)
  const moving = inside ? stop < 3 : distance > 0 && distance < leg
  const dir = inside ? direction * (phase < leg + rest / 2 ? 1 : -1) : returning ? -1 : 1
  return {
    x,
    y,
    ground,
    dir,
    resting: inside ? stop === 3 : !moving,
    step: !paused && moving ? Math.floor(Math.abs(x - r.start) / 4) % 4 : undefined,
    paused,
  }
}

export function streetOffer(g) {
  const h = g.hero,
    p = g.room?.place
  const town = g.site.town
  const task = streetTask(g, town, h, p)
  if (task) return task
  for (const r of g.site.locals ?? []) {
    if (r.ground !== h.ground && r.destination?.floor !== h.ground) continue
    const pos = workerPosition(g, r)
    if (pos.ground !== h.ground || Math.abs(pos.x - h.x) > talkingDistance) continue
    if (g.site.stops.some((a) => a.ground === h.ground && Math.abs(a.x - h.x) < 34)) continue
    const found = town?.people.includes(r) && g.finds.has(town.gate)
    return {
      kind: 'local',
      name: 'Talk',
      at: pos.x,
      key: r.key,
      text: localNews(g, r.key) ?? (found ? town.device.text : r.text),
    }
  }
}
function streetTask(g, town, h, p) {
  if (!town) return
  if (p) {
    if (
      p.memory &&
      g.finds.has(p.gate) &&
      h.ground === p.floors[0] &&
      (h.x - p.x) * p.side > 305 &&
      !g.finds.has(p.record)
    )
      return { kind: 'record', name: p.memory[0], text: p.memory[1], key: p.record }
    return
  }
  const d = town.device
  if (town.extension && h.ground === d.bridge && !g.finds.has(town.record)) {
    const [x, name, text] = town.extension.prize
    if (Math.abs(h.x - town.left - x) < 27) return { kind: 'record', name, text, key: town.record }
  }
  if (h.ground === d.ground && Math.abs(h.x - d.x) < 27 && !g.finds.has(d.gate))
    return { kind: 'restore', name: d.name, text: d.text, key: d.gate }
}
