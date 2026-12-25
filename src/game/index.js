import { trueEnding } from './completion.js'
import { interact } from '../trails/districts/play.js'
import { rules, lands, landPack } from '../stream/rules.js'
import { sail } from '../stream/crossing.js'
import { worldState, advanceWorld } from '../nature/simulation.js'
import { deviceFor, operate, search, createMachines } from '../trails/hollow/play.js'
import { hollow, chamber, bridge } from '../trails/regions/lantern-hollow.js'
import { bellRope } from '../trails/bells.js'
import { moveOnTerrain } from './physics.js'
import { clamp } from '@hermretro/hermatic-engine/core/math'
import {
  ledges,
  camps,
  nearest,
  start,
  summit,
  regionAt,
  regions,
  cartridges,
  nearbyShafts,
  nearbyLocations,
  spawnX,
  spawnY,
  coinX,
  coinY,
  cabinCoin,
  poolCoin,
  poolX,
} from '../trails/atlas.js'

import { entrance, fixture, combination } from '../interiors/places.js'
import { enter, useFixture, panScope } from '../interiors/visit.js'

export const step = 1 / 120
export { complete, percent } from './completion.js'
function spawn(ground) {
  return {
    x: ground === start ? spawnX : ground.x,
    y: ground === start ? spawnY : ground.y,
    vx: 0,
    vy: 0,
    dir: 1,
    ground,

    buffer: 0,
    landing: 0,
    climbing: null,
    ladderStart: null,
    lastFloor: ground === start ? spawnY : ground.y,
  }
}
export function newGame() {
  return {
    hero: spawn(start),
    world: worldState(),
    coins: new Set(),
    carts: new Set(),
    fires: new Set([start.id]),
    seen: new Set(
      ledges
        .filter((p) => Math.abs(p.x - spawnX) < 125 && Math.abs(p.y - spawnY) < 130)
        .map((p) => p.id),
    ),
    room: null,
    away: null,
    journey: null,
    // The land she is in, or null on the old trails, and what lives there.
    land: null,
    wild: null,
    // What a save knows about the lands, until they are there to read it.
    country: undefined,
    logbook: undefined,
    sailing: false,
    machines: createMachines(),
    errands: new Set(),
    errandChanged: false,
    discoveries: new Set(),
    dials: combination.map((v, i) => (v + 1 + (i % 2)) % 3),
    quiet: 0,
    checkpoint: start,
    atCamp: start,
    saveAge: Infinity,
    // Whether the last attempt to save failed.
    unsaved: false,
    // So long she has yet to be shown that, in seconds.
    warning: 0,
    // How often somebody has started over. A save of an earlier round is given up.
    round: 0,
    phase: 'playing',
    started: false,
    notice: '',
    duration: 0,
    bells: 0,
    restored: false,
    secret: false,
    region: start.region,
    trail: '',
    warp: 0,
  }
}

function announce(g, label) {
  g.notice = label
  g.duration = 1.7
}
function arrive(g, p) {
  g.sailing = false
  g.away = null
  g.room = null
  g.quiet = 0
  g.hero = spawn(p)
  g.atCamp = null
  g.saveAge = Infinity
  g.warp++
  g.region = p.region
  g.trail = p.trail
  g.land = null
  g.phase = 'playing'
}
export function respawn(g) {
  const camp = g.checkpoint
  if (g.wild) lands().interrupt(g.wild)
  if (camp.land) {
    arrive(g, start)
    return lands().visit(g, camp)
  }
  arrive(g, camp)
  g.atCamp = camp
  if (camp !== start) {
    const { x, y } = camp.fire
    Object.assign(g.hero, { x, y, lastFloor: y, ground: nearest(x, camp.trail) })
  }
}
// A lift hangs a little before the end of its walk. Whoever has run to the end is still beside it.
const reaches = ({ kind }) => (kind === 'lift' ? 40 : 23)
export function nearbyAccess(h) {
  if (!h.ground) return null
  return nearbyShafts(h.x - 40, h.x + 40).find(
    (s) => Math.abs(s.x - h.x) < reaches(s) && (h.ground === s.top || h.ground === s.bottom),
  )
}
// Down is for sitting as well: it only opens what is right where she stands.
const doorway = 20
// What a press has done already is not for her hands and feet as well.
const answered = { use: false, drop: false, upTap: false }
export function action(g) {
  if (g.away) return rules().prompt(g)
  if (g.room) return fixture(g)?.label ?? null
  const choice = roadAction(g)
  return choice ? choice.label : g.wild ? lands().prompt(g) : null
}

// The key over the scenery and the touch button follow the same choice as Use.
export function roadAction(g) {
  if (!g.land) return outdoorAction(g, { use: true, down: g.hero.downFor > 0 })
}

/**
 * Which of Up and Down she has a use for beside E, for whoever plays with fingers. Off the old road, or with
 * something in her hands, she may need any key at any moment: that is `all`.
 */
export function pads(g) {
  const { hero: h, wild, away, room } = g
  if (away) return { up: away.zone.id === 'drowned', down: false, all: false }
  if (room) return { up: false, down: false, all: false }
  const all = !!g.land || !!wild?.gear.full() || !!(h.looking || h.hold || h.ride)
  const climbs = !!(nearbyAccess(h) && h.ground.ascent)
  return {
    up: all || climbs || !!wild?.gear.has('umbrella') || !!lands()?.canWait(g),
    down: !!wild,
    all,
  }
}

// Resolve the prompt and its effect together. Directional controls can still
// reach a side trail while Use enters an overlapping seasonal doorway.
function outdoorAction(g, input) {
  const pressed = input.use || input.drop || input.upTap
  const thing = lands()?.offer(g, input)
  if (thing) return thing
  const h = g.hero
  // Ropes and ladders need both her hands.
  const full = !!g.wild?.carried
  const only = input.drop && !input.use && !input.upTap && !input.up
  const here = (x) => !only || Math.abs(h.x - x) <= doorway
  const device = pressed && deviceFor(g, input)
  // Through the rope bridge her own feet take her, once the lands are there: a tap drops, holding sits.
  const own = only && g.wild && device?.id === bridge.id
  if (device && !own && !(full && device.goal) && here(device.x ?? h.x))
    return { device, label: device.label, run: () => operate(g, device) }
  const passage = g.trail !== hollow && nearbyAccess(h)
  const shaft = full && passage?.kind === 'ladder' ? null : passage
  const along = shaft && (h.ground === shaft.top ? input.drop : input.upTap || input.up)
  if (along && !input.use && here(shaft.x))
    return shaft.kind === 'tunnel' ? board(g, h.ground) : climbing(h, shaft)
  if (!pressed || (g.trail === hollow && !input.use && !input.upTap)) return
  const boat = input.use && sail(g)
  if (boat) return emptyHanded(g, boat)
  const gate = entrance(g)
  if (gate && here(gate.outside))
    return emptyHanded(g, { gate, label: 'Enter', run: () => enter(g, gate) })
  if (g.trail === hollow) return
  if (shaft && input.use && shaft.kind !== 'tunnel') return climbing(h, shaft)

  const work = input.use && interact(g)
  if (work) return work
  const p = h.ground
  // On a crate, a cart or the rock of a land she is not at any of these places.
  if (!p || p.land || p.x === undefined || Math.abs(h.x - p.x) > 32 || !here(p.x)) return
  if (p === summit && g.carts.size < 3) return check(g, p, 'Cartridges ' + g.carts.size + '/3')
  if (p.requiresBells && g.bells !== 3) return check(g, p, 'Bells ' + Number(!!g.bells) + '/2')
  if (p === summit) return { tower: p, label: g.restored ? 'Finish' : 'Restore', run: () => finish(g) }
  if (p.bell && !(g.bells & p.bell))
    return {
      rope: bellRope(p),
      label: 'Ring',
      run() {
        g.bells |= p.bell
        h.dir = Math.sign(bellRope(p).x - h.x) || h.dir
        announce(g, g.bells === 3 ? 'Bell Tower open' : 'Bells 1/2')
        return 'bell'
      },
    }
  if (p.door !== null && !input.use) return board(g, p)
}

// E finds the ride at an old mouth by itself, like everything of the lands. Down and Up mean it as well.
const board = (g, place) => lands()?.boarding(g, place)

// Houses and boats have no room for what she carries on her head: it waits outside.
function emptyHanded(g, choice) {
  return {
    ...choice,
    run() {
      g.wild?.gear.tools.carry.lay(g.hero)
      return choice.run()
    },
  }
}

function check(g, tower, message) {
  return {
    tower,
    label: 'Check',
    run() {
      announce(g, message)
      return 'locked'
    },
  }
}

function finish(g) {
  g.restored = true
  g.secret = trueEnding(g)
  g.phase = 'won'
  g.hero.vx = g.hero.landing = 0
  g.hero.dir = -1
  return 'win'
}

export { speed } from '@hermretro/hermatic-engine/physics/collision'

const climbing = (h, shaft) => ({
  label: shaft.kind === 'lift' ? 'Ride' : null,
  run: () => climb(h, shaft),
})
function climb(h, shaft) {
  if (shaft.kind === 'ladder') h.ladderStart = { x: h.x, y: h.y, rungY: shaft.bottom.y - 5 }
  h.x = shaft.x
  h.climbing = h.ground === shaft.top ? shaft.bottom : shaft.top
  h.ground = null
  h.vx = h.buffer = 0
}
function move(g, input) {
  const h = g.hero
  if (h.climbing) {
    const goal = h.climbing
    const delta = goal.y - h.y
    h.vy = Math.sign(delta) * 155
    const travel = clamp(delta, -155 * step, 155 * step)
    if (g.room) h.x += travel * g.room.slope
    h.y = h.lastFloor = h.y + travel
    if (h.y === goal.y) {
      h.ground = goal.ground ?? goal
      h.climbing = null
      h.ladderStart = null
      h.vy = 0
      if (g.room) {
        g.room.floor = goal
        g.discoveries.add(goal.id)
        return
      }
      if (goal.via) g.discoveries.add(goal.via)
      g.trail = goal.trail
      if (g.trail === hollow) {
        const area = chamber(h)
        if (area) g.discoveries.add(area.id)
        g.duration = 0
        return
      }
      announce(g, goal.trail || regions[h.ground.region].name)
    }
    return
  }
  moveOnTerrain(g, input, step)
}
export function visibleCoin(g, item) {
  return (
    item.coin && !g.coins.has(item.id) && item !== cabinCoin && (item !== poolCoin || g.quiet >= 1.25)
  )
}
function atFire(camp, trail, x) {
  // The original lakeside clearing includes the 404 spawn beside the fire.
  return (
    camp.trail === trail &&
    (camp === start ? x >= start.left && x < start.x + 35 : Math.abs(x - camp.fire.x) < 28)
  )
}
function discover(g) {
  const h = g.hero
  const still = h.ground && !g.trail && Math.abs(h.x - poolX) < 100 && !h.vx
  g.quiet = clamp(g.quiet + (still ? step : -step * 4), 0, 5)
  g.region = regionAt(h.x)
  let event
  for (const item of nearbyLocations(h.x - 125, h.x + 125)) {
    const dx = Math.abs(h.x - item.x),
      dy = Math.abs(h.y - item.y)
    if (dx < 125 && dy < 130) g.seen.add(item.id)
    if (visibleCoin(g, item)) {
      const inReach =
        item === poolCoin
          ? still && g.quiet >= 2.1
          : Math.abs(h.x - coinX(item)) < 21 && Math.abs(h.y - coinY(item) + 15) < 43
      if (inReach) {
        g.coins.add(item.id)
        event = 'coin'
      }
    }
    if (
      dx < 21 &&
      dy < 36 &&
      item.cart >= 0 &&
      !g.carts.has(item.cart) &&
      (!item.requiresBells || g.bells === 3)
    ) {
      g.carts.add(item.cart)
      announce(g, cartridges[item.cart].name + ', ' + g.carts.size + '/' + cartridges.length)
      event = 'cart'
    }
  }
  // Leaving the fire arms a new visit. Spawning, waiting or jumping in place doesn't save.
  if (g.atCamp && !atFire(g.atCamp, g.trail, h.x)) g.atCamp = null
  const p = h.ground && !g.atCamp && camps.find((camp) => atFire(camp, g.trail, h.x))
  if (p) {
    g.seen.add(p.id)
    g.atCamp = p
    g.checkpoint = p
    g.fires.add(p.id)
    if (p !== start) lands()?.restAt(g, p.fire)
    announce(g, 'Checkpoint')
    return 'camp'
  }
  return event
}
/** Sets out what lives around her before the first picture, as far as it has arrived. */
export const present = (g) => {
  if (!g.wild && !g.room && !g.away) lands()?.awaken(g, landPack)
}
export function advance(g, input) {
  if (g.phase === 'won') return
  if (g.sailing) return sail(g).run()
  // Resolve before the world clock can change a conditional entrance.
  const requested = input.use || input.drop || input.upTap || input.up
  const target = !g.room && !g.away && !g.land && requested ? outdoorAction(g, input) : null
  if (!g.started) {
    const moving = input.left || input.right || input.jump || input.drop || input.upTap || input.up
    if (!moving && !(input.use && (g.room ? fixture(g) : target))) return
    g.started = true
  }
  advanceWorld(g)
  lands()?.near(g, landPack)
  g.duration = Math.max(0, g.duration - step)
  g.saveAge += step
  if (g.away) {
    const event = rules().exploreFrontier(g, input)
    if (event === 'repair' && trueEnding(g)) {
      g.secret = true
      g.phase = 'won'
      return 'win'
    }
    return event
  }
  if (g.land) return lands().explore(g, input, step)
  if (g.room) {
    if (g.room.scope !== null) return panScope(g, input, step) ?? lands()?.looking(g, step)
    if (input.use || input.upTap || input.drop) {
      const event = useFixture(g, input)
      if (event === 'scope') lands()?.lookAt(g)
      if (event) return event
    }
    move(g, input)
    return
  }
  const event = target?.run?.()
  // Down that has already opened something is neither a tap nor a seat.
  if (target?.run && input.drop) g.hero.downFor = 1
  if (event) return event
  // Until the lands have arrived she walks along the old lines.
  if (!g.wild) {
    move(g, input)
    return discover(g)
  }
  const riding = !!g.hero.ride
  const happened = lands().explore(g, target?.run ? { ...input, ...answered } : input, step)
  if (g.land) return happened
  if (riding && !g.hero.ride) announce(g, g.trail || regions[g.region].name)
  if (g.hero.climbing) move(g, input)
  if (g.trail === hollow) return search(g) ?? happened
  return (!g.hero.climbing?.via && discover(g)) || happened
}
