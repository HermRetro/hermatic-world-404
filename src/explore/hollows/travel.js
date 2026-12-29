import { defaultMovement, integrate } from '@hermretro/hermatic-engine/physics/collision'
import { remember, useTools } from '../adventure/tools.js'
import { sections, proofs, routeOpen } from './paths.js'

export const chamber = (g) => sections.get(g.hollow)
export const farWall = (g) =>
  g.hollow === 'bazaar' && !g.finds.has('low-bell') ? 1211 : chamber(g).width
export const level = (r, key) => r.floors.find((w) => w.key === key)
export const unlocked = (g, p) =>
  !p.needs || (p.needs === 'night' ? g.night || g.finds.has('market-seen') : g.finds.has(p.needs))
export function opening(g) {
  const h = g.hero
  if (
    !h.ground ||
    g.room ||
    g.trip ||
    g.shaft ||
    g.reading ||
    g.activity ||
    g.doorTime ||
    g.swing ||
    g.cable ||
    g.climb ||
    g.iris
  )
    return
  if (g.hollow)
    return chamber(g).doors.find(
      (p) => p.foot === h.ground.key && Math.abs(h.x - p.x) <= 23 && unlocked(g, p),
    )
  return g.site.apertures?.find(
    (p) => h.ground === p.outside && Math.abs(h.x - p.at) <= 22 && unlocked(g, p),
  )
}

export function restoreHollow(site, save) {
  const r = sections.get(save?.hollow)
  if (!r || !site || !Number.isFinite(save.x) || save.trail !== r.name) return
  const flags = new Set(Array.isArray(save.finds) ? save.finds : [])
  if (
    (r.id === 'sign' && !flags.has('backstage')) ||
    (r.id === 'past' && !flags.has('splice')) ||
    (r.id === 'bazaar' && !flags.has('market-seen'))
  )
    return
  const w = site.sectionFloors.find(
    (v) =>
      v.hollow === r.id &&
      v.id === save.foot &&
      v.site === site &&
      save.x >= v.left &&
      save.x <= v.right &&
      routeOpen({ finds: flags }, v),
  )
  if (w?.kind === 'raft') return r.car[flags.has('head-water') && !save.drained ? 148 : 0]

  return w
}

export function cross(g, dt, stand, arrive) {
  const a = g.iris
  a.age += g.reduced ? 1 : dt
  if (!a.changed && a.age >= 0.26) {
    a.changed = true
    const r = sections.get(a.id),
      p = r.doors[a.index]
    g.seen.add(p.site.id)
    const w = g.hollow ? p.outside : level(r, p.foot)
    g.hero = stand(w, g.hollow ? p.at : p.x, g.hero.dir)
    g.under = w.cut?.id ?? null
    g.hollow = w.hollow ?? null
    if (g.hollow === 'bazaar') remember(g, 'market-seen')
    if (w.cut) remember(g, 'imprint-' + w.cut.id)
    g.echo = g.beam = g.speech = g.skip = g.bounce = null
    g.flying = g.releaseKite = false
    g.piston = g.aside = g.misprint = null
    g.coast = g.print = 0
    g.warp++
    arrive(g, p.site)
  }
  if (a.age >= 0.52) g.iris = null
}
export function knock(g, p) {
  g.iris = { age: 0, id: p.id, index: sections.get(p.id).doors.indexOf(p), changed: false }
}

// Integrate the water height so belts and falling water can change speed
// without changing phase, even if the bell reverses mid-stroke.
export function millTurns(g, t) {
  if (!g.flow || g.reduced) return g.finds.has('head-water') && !g.drained ? t : 0
  const elapsed = t - g.flow.at
  const u = Math.max(0, Math.min(1, elapsed / 4))
  const full = 4 * u ** 3 * (1 - u / 2) + Math.max(0, elapsed - 4)
  return g.flow.turns + (elapsed - full) * (g.flow.from / 148) + (g.drained ? 0 : full)
}

export function waterLift(g, time = g.time) {
  if (!g.finds.has('head-water')) return 0
  const target = g.drained ? 0 : 148
  if (!g.flow || g.reduced) return target
  const t = Math.max(0, Math.min(1, (time - g.flow.at) / 4))
  return Math.round(g.flow.from + (target - g.flow.from) * t * t * (3 - 2 * t))
}
export function reservoir(g) {
  if (g.hollow !== 'mill') return null
  const top = 815 - waterLift(g),
    h = g.hero
  return h.x >= 408 && h.x <= 686 && h.y >= top ? { top } : null
}
const stroke = 5
function cagePosition(a, t, end) {
  const u = Math.max(0, Math.min(1, (t - a.start) / stroke))
  const ease = (v) => v * v * (3 - 2 * v)
  // There is a shallow inspection stop halfway along a full crossing.
  // Starting from a saved stop only takes the remaining leg.
  const fraction =
    a.from !== 0 && a.from !== 137
      ? ease(Math.min(1, u * 2))
      : u < 0.43
        ? ease(u / 0.43) / 2
        : u > 0.57
          ? 0.5 + ease((u - 0.57) / 0.43) / 2
          : 0.5
  return Math.round(a.from + (end - a.from) * fraction)
}
// The cage can be saved during a crossing, including at its brief stop.
// Store elapsed stroke time, never the wall clock. An older save without
// travel data stays parked where it was, ready for the next bell.
export function cageSave(g, ground) {
  const a = g.piston
  if (ground.kind !== 'cage' || a?.up == null || g.time - a.start >= stroke) return
  return { up: a.up, from: a.from, elapsed: g.time - a.start }
}
export function restoreCage(w, leg) {
  if (w.kind !== 'cage') return null
  if (
    typeof leg?.up === 'boolean' &&
    Number.isInteger(leg.from) &&
    leg.from >= 0 &&
    leg.from <= 137 &&
    Number.isFinite(leg.elapsed) &&
    leg.elapsed >= 0 &&
    leg.elapsed < stroke
  ) {
    const a = { up: leg.up, from: leg.from, start: -leg.elapsed }
    if (cagePosition(a, 0, a.up ? 137 : 0) * 3 === w.shift) return a
  }
  return { hold: w.shift / 3 }
}
export function deck(g, time = g.time) {
  const r = chamber(g)
  if (r.id === 'mill') return r.car[waterLift(g, time)]
  if (r.id === 'mount') {
    const a = g.piston
    if (!a) return r.car[0]
    if (a.hold != null) return r.car[a.hold]
    const end = a.up ? r.car.length - 1 : 0
    return r.car[cagePosition(a, time, end)]
  }
}
export function available(g) {
  const car = deck(g)
  return car ? [...chamber(g).floors, car] : chamber(g).floors
}
export function ledges(g) {
  return available(g).filter((w) => routeOpen(g, w) && w.id !== g.skip && w.kind !== g.skip)
}
export const drafts = {
  mill: [[167, 62, 737, -147, 'head-water']],
  tree: [
    [264, 44, 1040, 99],
    [1138, 40, 738, 339, 'pollen'],
  ],
  mount: [
    [180, 60, 1060, 378],
    [1200, 62, 911, 160],
    [708, 42, 648, 46, 'iris'],
  ],
}

export function currents(g) {
  const vents = (drafts[g.hollow] ?? []).filter(([, , , , needs]) => !needs || g.finds.has(needs))
  if (g.hollow === 'mill' && g.drained) return [[368, 50, 876, 153]]
  if (g.hollow === 'tree' && g.night) return [...vents, [763, 38, 937, 212]]
  return vents
}
export const stamps = [
  { key: 'foot', mark: 0, x: 443, y: 243 },
  { key: 'arch', mark: 1, x: 660, y: 209 },
  { key: 'post', mark: 2, x: 913, y: 166 },
]
// The perforations on each original give its place in the print run.
// Their order runs against the direction of the climb.
export const order = [2, 0, 1]
export function litBy(g, x, y, r = 17) {
  const b = g.beam
  return b?.at === g.time && Math.abs(b.y - y) <= r && (b.x - x) * (b.end - x) <= 0
}
export function resident(g) {
  const h = g.hero
  if (!h.ground || g.iris) return
  const at = (x, k) => h.ground.key === k && Math.abs(h.x - x) < 32
  const has = (k) => g.finds.has(k)
  if (g.hollow === 'bazaar' && at(415, 'bed')) {
    const words = !g.night
      ? 'I sort the letters by day. Come back after dark.'
      : has('missing-star')
        ? 'A letter arrived today. It has your handwriting.'
        : !has('low-bell')
          ? 'Two bells under Drowned City. Ring the dry one last.'
          : !has('dead-letter')
            ? 'An envelope in the dry press. Try your glass.'
            : !has('night-parcel')
              ? 'This is for the street they cut from the film.'
              : !has('letterpress')
                ? 'Ring the roofs in print order. Count the pinholes.'
                : !has('printed-letter')
                  ? 'Catch the print above the old rooftops.'
                  : !has('homecoming')
                    ? 'The return address is a bell in the missing town.'
                    : !has('addressed')
                      ? 'Read the paper in the light at the Author’s Crossing.'
                      : 'Try the same light on the first number after dark.'
    return {
      x: 415,
      name: 'Night post',
      words,
      grant: g.night && has('dead-letter') ? 'night-parcel' : null,
    }
  }
  if (g.hollow === 'bazaar' && at(843, 'lantern'))
    return {
      x: 843,
      name: 'Weather seller',
      words: !has('mill-impression')
        ? 'The mill sends its letters up the left flue.'
        : !has('orchard-impression')
          ? 'Moths read blue light in the heartwood at night.'
          : !has('peak-impression')
            ? 'The summit casts a shadow you can ring.'
            : 'Three stamps. One envelope. Find the old projector.',
    }
  if (g.hollow === 'tree' && at(328, 'market'))
    return {
      x: 328,
      name: 'Shell keeper',
      words: has('pollen')
        ? 'At night the moths return to the west comb.'
        : 'Follow the seeds. They need a sail.',
    }
  if (g.hollow === 'mount' && at(933, 'bed'))
    return {
      x: 933,
      name: 'Miner',
      words: !has('cage-light')
        ? 'Send some light into the seam as the cage climbs.'
        : has('iris')
          ? 'Sound carries across the glass.'
          : 'The birds bank against the wind. Fly with them.',
    }
  if (g.hollow === 'mill' && at(909, 'beam'))
    return {
      x: 909,
      name: 'Millwright',
      words: g.drained
        ? 'There’s a flash of silver deep below the raft.'
        : has('mill-impression')
          ? 'Another toll will reverse the current.'
          : has('head-water')
            ? 'The highest stamp needs a little light.'
            : 'The brass reed below used to sing. Then the flood.',
    }
  if (g.hollow === 'past' && at(1134, 'bed'))
    return {
      x: 1134,
      name: 'Projectionist',
      words: !has('night-parcel')
        ? 'They moved the post office under the night laundry.'
        : !proofs.every(has)
          ? 'Three missing prints. Ask the weather seller.'
          : !has('letterpress')
            ? 'Strike each rooftop once, in the order of the holes.'
            : !has('printed-letter')
              ? 'Fresh paper rolls out just above the tower.'
              : 'Our postmark is older than the paper it is on.',
    }
}
export function hint(g) {
  const p = opening(g)
  if (p) return { key: 'E', name: g.hollow ? (p.outside.trail ?? p.site.name) : p.name, up: true }
  const who = resident(g)
  if (who) return { key: 'E', name: who.name, up: true }
  if (g.hero.ground?.kind === 'cap') return { key: 'W + Space', name: 'Spring', up: true }
}

function impressions(g, kite) {
  const h = g.hero,
    at = h.ground?.key
  const rang = g.echo?.at === g.time,
    has = (k) => g.finds.has(k)
  switch (g.hollow) {
    case 'mill':
      if (rang && Math.hypot(h.x - 775, h.y - 780) < 124) {
        g.flow = { from: waterLift(g), turns: millTurns(g, g.time), at: g.time }
        g.drained = remember(g, 'head-water') ? false : !g.drained
      }
      if (g.drained && h.y > 860 && litBy(g, 578, 873, 26)) remember(g, 'silver-fry')
      if (at === 'cup' && has('head-water') && litBy(g, 64, -100)) remember(g, proofs[0])
      break
    case 'tree':
      if (kite && Math.abs(h.x - 264) < 53 && h.y > 305 && h.y < 491) remember(g, 'pollen')
      if (at === 'hive' && has('pollen') && g.night && litBy(g, 50, 204)) remember(g, proofs[1])
      if (at === 'den' && Math.abs(h.x - 209) < 21) remember(g, 'fox-den')
      break
    case 'mount':
      if (
        rang &&
        Math.abs(h.x - 246) < 91 &&
        h.y > 476 &&
        (!g.piston || g.piston.hold != null || deck(g).shift === (g.piston.up ? 411 : 0))
      ) {
        // Ring on the cage to depart or at either end to call it back.
        const w = deck(g)
        const riding = w === h.ground
        const up = riding ? w.shift < 411 : h.y < 730
        if (riding || w.shift !== (up ? 411 : 0)) {
          const stop = g.reduced && w === h.ground && w.shift === 0 ? 69 : up ? 137 : 0
          g.piston = g.reduced ? { hold: stop } : { start: g.time, up, from: w.shift / 3 }
        }
      }
      if (h.ground?.kind === 'cage' && litBy(g, 319, 727, 30)) remember(g, 'cage-light')
      if (at === 'wing' && litBy(g, 781, 373)) remember(g, 'iris')
      if (at === 'eye' && rang && Math.abs(h.x - 160) < 115) remember(g, proofs[2])
      if (at === 'peak' && kite && Math.abs(h.x - 318) < 46) remember(g, 'west-wind')
      break
    case 'past': {
      if (at === 'paper' && Math.abs(h.x - 821) < 37) remember(g, 'printed-letter')
      if (at === 'screen' && litBy(g, 306, 277)) remember(g, 'negative-print')
      const plate = stamps.find((p) => at === p.key && Math.abs(h.x - p.x) < 69)
      if (rang && plate && !has('letterpress')) {
        if (!has('night-parcel') || !proofs.every(has)) {
          g.misprint = {
            at: g.time,
            plate: plate.mark,
            reason: has('night-parcel') ? 'proof' : 'parcel',
          }
        } else {
          if (plate.mark !== order[g.print]) {
            g.print = 0
            g.misprint = { at: g.time, plate: plate.mark, reason: 'order' }
          }
          if (plate.mark === order[g.print]) {
            g.print++
            g.misprint = null
          }
          if (g.print === 3) remember(g, 'letterpress')
        }
      }
      break
    }
    case 'bazaar':
      if (has('low-bell') && at === 'press' && litBy(g, 1660, 263)) remember(g, 'dead-letter')
      break
    case 'sign':
      if (rang && at === 'cross' && h.x > 1190) remember(g, 'lit-zero')
      if (has('lit-zero') && at === 'balcony' && h.x < 260) remember(g, 'missing-star')
  }
}
// Give the keeper a little room as the walker draws alongside. Keep the
// chosen side through a turn in place. A pass-through releases the pose.
function makeRoom(g, who, dt) {
  if (!who && !g.aside) return
  if (who && g.aside?.at !== who.x)
    g.aside = { at: who.x, dx: 0, side: Math.sign(who.x - g.hero.x) || g.hero.dir }
  const a = g.aside
  const distance = (a.at - g.hero.x) * a.side
  if (distance < -3 && Math.abs(g.hero.vx) < 15) a.side *= -1
  const target = who ? a.side * Math.max(0, 30 - Math.max(0, (a.at - g.hero.x) * a.side)) : 0
  const speed = g.reduced ? 60 : dt * 184
  a.dx += Math.min(speed, Math.max(-speed, target - a.dx))
  if (!who && !a.dx) g.aside = null
}
export function explore(g, input, dt, arrive, save) {
  const h = g.hero,
    r = chamber(g)
  if (g.reduced && g.piston?.up != null)
    g.piston = { hold: h.ground?.kind === 'cage' ? h.ground.shift / 3 : deck(g).shift / 3 }
  if (
    g.speech &&
    (g.time >= g.speech.until || Math.abs(h.x - g.speech.at) > 82 || Math.abs(h.y - g.speech.floor) > 55)
  )
    g.speech = null
  const who = resident(g)
  makeRoom(g, who, dt)
  const contact = input.use && who
  if (contact) {
    if (contact.grant && remember(g, contact.grant)) save(g)
    g.speech = {
      at: contact.x,
      floor: h.ground.surface(contact.x),
      began: g.time,
      text: contact.words,
      until: g.time + 4.8,
    }
    return 'card'
  }
  const print = g.print,
    count = g.finds.size,
    drained = g.drained
  const event = useTools(g, input)
  const kite = g.equipped === 'kite' && (input.tool || input.holdTool || input.slot === 3)
  impressions(g, kite)
  const x = h.x
  const previous = h.ground,
    moving = deck(g)
  if (h.ground?.shift != null) {
    h.ground = moving
    h.y = h.lastFloor = h.ground.top
  }
  const w = h.ground,
    water = reservoir(g)
  if (moving && g.checkpoint.ground.kind === moving.kind) {
    g.checkpoint.ground = moving
    g.checkpoint.y = moving.top
  }
  if (!kite) g.releaseKite = false
  if (input.drop && kite) g.releaseKite = true
  if (input.drop && w && !w.bed) {
    g.skip = w.kind === 'raft' || w.kind === 'cage' ? w.kind : w.id
    h.ground = null
    h.vy = 54
    h.coyote = h.buffer = 0
  }
  if (g.skip) {
    const skip = r.floors.find((v) => v.id === g.skip) ?? deck(g)
    if (h.y > skip.surface(h.x) + 4) g.skip = null
  }
  const pace = { ...defaultMovement, coyoteTime: 0.095 }
  if (w?.kind === 'cap' && input.up) pace.jumpSpeed = 559
  const draft =
    kite &&
    !water &&
    !input.drop &&
    !input.down &&
    !g.skip &&
    !g.releaseKite &&
    currents(g).find(([a, span, base, top]) => Math.abs(x - a) <= span && h.y <= base && h.y >= top)
  g.flying = !!(draft || (!water && kite && !g.releaseKite && !h.ground && h.vy >= 0))
  if (draft) {
    h.ground = null
    h.coyote = 0
    h.vy = Math.max(-175, (draft[3] - h.y) * 5, Math.min(0, h.vy) - 2100 * dt)
    pace.gravity = 0
  } else if (g.flying) {
    h.vy = Math.min(h.vy, 61)
    pace.gravity = 180
  }
  if (w && water && !input.down) h.ground = null
  // The stock one-way sweep tests still ledges. Include the space a
  // rising platform crossed since the last tick when landing from above.
  if (
    moving &&
    !w &&
    !g.skip &&
    h.vy >= 0 &&
    h.y > moving.top &&
    x >= moving.left &&
    x <= moving.right
  ) {
    const prior = deck(g, g.time - dt)
    if (h.y <= prior.top) h.y = moving.top
  }
  integrate(h, input, dt, ledges(g), { left: 12, right: farWall(g) - 12 }, water, pace)
  g.stride += Math.abs(h.x - x)
  if (h.ground && w !== h.ground) {
    g.skip = null
    arrive(g, h.ground.site)
  } else if (
    count !== g.finds.size ||
    drained !== g.drained ||
    print !== g.print ||
    (w?.kind === 'cage' && previous !== w && (w.shift === 0 || w.shift === 411 || g.reduced))
  ) {
    save(g)
  }
  if (count !== g.finds.size || g.print > print) return 'chime'
  if (event) return event
  if (!w && h.ground) return 'land'
  if (w && !h.ground && h.vy < 0) return 'jump'
}
