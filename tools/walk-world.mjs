import { ascents, crossings, districts, grainRoute, lake, spawn } from '../src/explore/routes.js'
import { step } from '../src/explore/walk.js'
import { controls } from '../src/native/input.mjs'

// Keep a single itinerary for the simulation and packaged desktop player.
// Start on foot. Cross each connection out and back, and visit both ends of
// every road. The caller supplies actual movement and boarding inputs.
export function circuit(go, cross, climb, jump) {
  const travelled = new Set()
  const visited = new Set()
  const road = (ground) => (ground.trail ? (ground.west ?? ground) : ground.site.path)
  // A boarding point may be several deliberate jumps away from the road.
  // Rehearse those approaches too, including the descent to the same road.
  const approaches = [...districts.values()].flatMap((site) =>
    site.steps
      .filter((f) => !f.gallery)
      .map(({ deck, steps, side }) => ({
        deck,
        steps: [...steps].reverse(),
        start: center(steps.at(-1)),
        end: side < 0 ? deck.left + 17 : deck.right - 17,
      })),
  )
  // The west coach and the middle carriage are reached over gaps.
  // Jump back across the same gaps so a missed return fails the run.
  const train = districts.get('sleeper')
  const [coach, roof] = train.walks
  approaches.push(
    { deck: coach, from: train.floor, start: train.left + 212, end: train.left + 331 },
    { deck: roof, from: coach, start: train.left + 519, end: train.left + 633 },
  )
  // Cross the broken chute west from the belfry. The continuous abbey
  // span goes straight across the lake boundary without a boarding input.
  for (let i = grainRoute.length - 1; i > 0; i--) {
    const from = grainRoute[i],
      deck = grainRoute[i - 1]
    if (deck.east !== from) approaches.push({ from, deck, start: from.left + 13, end: deck.right - 13 })
  }
  const shore = districts.get('shore')
  approaches.push({ deck: shore.spring.ground, start: shore.spring.x, end: shore.spring.x })
  function tour(place, start) {
    if (visited.has(place)) return
    visited.add(place)
    const stops = crossings.flat().filter((s) => road(s.ground) === place)
    if (place.sites) go(place.left + 65)
    for (const s of stops.sort((a, b) => a.x - b.x)) {
      if (travelled.has(s)) continue
      go(s.x)
      cross(s, true)
      travelled.add(s)
      travelled.add(s.to)
      tour(road(s.to.ground), s.to.x)
      cross(s.to, false)
    }
    for (const a of approaches) {
      if (road(a.from ?? a.deck.support) !== place || visited.has(road(a.deck))) continue
      go(a.start)
      jump(a, true)
      tour(road(a.deck), a.end)
      jump(a, false)
    }
    for (const r of ascents)
      if (road(r.bottom.ground) === place) {
        go(r.bottom.x)
        climb(r)
      }
    if (place.sites) go(place.right - 65)
    go(start)
  }
  tour(lake.path, spawn)
  for (const site of districts.values())
    for (const deck of site.walks)
      if (!visited.has(road(deck))) throw Error('Unvisited walk: ' + deck.trail)
  return travelled.size
}

// Rehearse at the desktop player's 60 Hz input cadence. Only the keys
// in the returned list move the traveller in the actual game.
function recorder(g, inspect) {
  const actions = []
  // Both players keep a directional tap for six ticks. A single short
  // correction in midair changes the takeoff for every following jump.
  const controller = controls()
  const buttons = (keys) => ({
    left: !!(keys & 1),
    right: !!(keys & 2),
    jump: !!(keys & 4),
    down: !!(keys & 16),
  })
  function frame(keys) {
    const press = keys & ~actions.at(-1)?.keys
    if (actions.at(-1)?.keys === keys) actions.at(-1).frames++
    else actions.push({ frames: 1, keys })
    const held = buttons(keys)
    for (let n = 0; n < 2; n++) {
      step(g, controller.read(held, n ? {} : buttons(press)))
      inspect?.(g)
    }
  }
  return { frame, actions }
}

function center(w) {
  return (w.left + w.right) / 2
}

// The lower cove reverses the sequence. Drop through its boardwalk to
// reach the lift and jump from the blowhole to get back to the coast.
export function jumpInputs(g, { deck, steps, end, start, from }, entering) {
  const { actions, frame } = recorder(g)
  const h = g.hero
  const target = entering ? deck : (from ?? deck.support)
  function settle(expected) {
    for (let n = 0; n < 8; n++) frame(0)
    if (h.ground !== expected)
      throw Error(
        deck.trail + ' missed ' + expected.id + ' at ' + (h.x - deck.site.left) + ' on ' + h.ground?.id,
      )
  }
  if (!from && entering === deck.below) {
    frame(16)
    for (let n = 0; !h.ground && n < 90; n++) frame(0)
    settle(target)
  } else {
    for (const w of [...(steps ?? []), target]) {
      const x = w === target ? (!entering && from ? start : end) : center(w)
      for (let n = 0; n < 90; n++) {
        const dx = x - h.x
        frame(4 | (Math.abs(dx) < 4 ? 0 : dx < 0 ? 1 : 2))
        if (h.ground) break
      }
      settle(w)
    }
  }
  return actions
}

// Use the same ordinary jumps for the keyboard run and the packaged
// player, from either end of a road.
export function walkInputs(g, target, inspect) {
  const { frame, actions } = recorder(g, inspect)
  const h = g.hero
  const dir = Math.sign(target - h.x)
  const toward = dir > 0 ? 2 : 1
  function walk(to) {
    for (let n = 0; (to - h.x) * dir > 4; n++) {
      if (n > 60 * 120)
        throw Error(
          g.site.id + ' stopped at ' + (h.x - g.site.left) + ' walking to ' + (to - g.site.left),
        )
      frame(toward)
    }
    for (let n = 0; n < 6 || !h.ground; n++) {
      if (n > 100) throw Error('No footing at ' + h.x)
      frame(0)
    }
  }
  const between = (x) => (x - h.x) * dir > 0 && (target - x) * dir > 0
  if (!g.trail) {
    const obstacles = g.site.path.sites.flatMap((s) => s.obstacles)
    if (dir < 0) obstacles.reverse()
    for (const ridge of obstacles) {
      const steps = dir > 0 ? ridge.pieces : [...ridge.pieces].reverse()
      const lip = dir > 0 ? ridge.left : ridge.right
      if (!between(lip)) continue
      walk(lip - dir * 25)
      for (const w of steps) {
        const center = (w.left + w.right) / 2
        if ((center - target) * dir > 0 && (target < w.left || target > w.right)) break
        if (w.top > h.y) break
        const goal = target >= w.left && target <= w.right ? target : center
        for (let n = 0; n < 65; n++) {
          frame(4 | ((goal - h.x) * dir > 4 ? toward : 0))
          if (h.ground) break
        }
        for (let n = 0; n < 4; n++) frame(0)
        if (h.ground !== w)
          throw Error(
            w.site.id +
              ' missed ' +
              (w.left - w.site.left) +
              ' on approach ' +
              dir +
              ' at ' +
              (h.x - w.site.left) +
              ' on ' +
              h.ground?.id,
          )
      }
    }
  }
  walk(target)
  return actions
}

// Leave the key up between jumps. On the way down a tap releases one
// platform and gravity chooses the next one. The intermediate stops
// let desktop replays check the actual feet, even after a reload.
export function climbInputs(g, route, up, visit = false) {
  const { actions, frame } = recorder(g)
  const landings = []
  function rest() {
    const { ground, x, y } = g.hero
    landings.push({ index: actions.length - 1, ground, x, y })
    if (visit && ground === route.lookout.resting) {
      const { end, side } = route.lookout
      actions.push(...walkInputs(g, end - side * 9))
      if (g.hero.ground !== route.lookout) throw Error('Missed outlook on ' + route.name)
      landings.push({ index: actions.length - 1, ...g.hero })
      actions.push(...walkInputs(g, route.bottom.x))
      if (g.hero.ground !== ground) throw Error('Missed return on ' + route.name)
    }
  }
  if (up) {
    for (const shelf of [...route.ledges, route.cap]) {
      const x = (shelf.left + shelf.right) / 2
      for (let i = 0; i < 70; i++) {
        const dx = x - g.hero.x
        frame(4 | (Math.abs(dx) < 5 ? 0 : dx < 0 ? 1 : 2))
        if (g.hero.ground) break
      }
      for (let i = 0; i < 8; i++) frame(0)
      const goal = shelf === route.cap ? route.top.ground : shelf
      if (g.hero.ground !== goal) throw Error('Missed ' + route.name + ' at ' + shelf.top)
      rest()
    }
  } else {
    do {
      const before = g.hero.ground
      frame(16)
      for (let i = 0; !g.hero.ground && i < 90; i++) frame(0)
      if (!g.hero.ground || g.hero.ground === before) throw Error('Stuck descending ' + route.name)
      for (let i = 0; i < 10; i++) frame(0)
      rest()
    } while (g.climb)
    if (g.hero.ground !== route.bottom.ground) throw Error('Missed base of ' + route.name)
  }
  return { actions, landings }
}
