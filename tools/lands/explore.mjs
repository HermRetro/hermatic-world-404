// Finds out where she can really get to in a land, by letting her real body try.
//
//   node tools/lands/explore.mjs burrows                       from the first campfire, or
//                                                              the longest floor of the first room
//   node tools/lands/explore.mjs burrows --from=-3000,850      from a place in the world
//   node tools/lands/explore.mjs burrows --from left           from an opening at that edge
//        [--gear umbrella,cable]   what she carries (it can also be `all`)
//        [--on gate,flood]         signals that are set from the beginning
//        [--shut]                  nothing she uses does anything: only what `--on` names is open
//        [--picture out.png]       the land with everything she reached
//        [--bench explore]         tests/lands/benches/explore.js
//
// From every place where she can stand, hang or swim she tries short pieces of movement through walk(),
// and goes on from wherever that takes her until nothing is new. A lever she can reach is pulled, a lift
// is ridden, a door is used, in a second world with the real rules; what they change is open from then on.
// Moving things count as being everywhere along their way, and crates as being there and not there.
// The report names the rooms she got into, the things she could not reach, and places she cannot leave.
// Where water or anything else in a land turns her over (`two: true`, `overturns: true` on a kind), every
// square counts twice: once for whoever stands in it and once, behind all others, for whoever hangs there.
// The old page it knows only as ground to walk on (`--gear handheld`).
import { parseArgs } from 'node:util'
import { createWorld } from '../../src/lands/kit/world.js'
import {
  solid,
  ledge,
  water,
  climb,
  colOf,
  rowOf,
  leftOf,
  topOf,
  size,
} from '../../src/lands/kit/tiles.js'
import { outdoors } from '../../src/lands/road/ground.js'
import * as travel from '../../src/lands/stops/index.js'
import { load, placeName, started } from './read.mjs'
import { circles } from './check.mjs'
import { walker, counted, goals, stand, hang, swim, palms } from './walker.mjs'
import { prober, loose } from './prober.mjs'

const everything = ['handheld', 'cable', 'umbrella']
// How far one leap can carry her, in squares: up, to each side, and further to the side for every square she
// falls. The second is for tools in her hands, for wind and for springs.
const bare = { up: 6, across: 11, drift: 0.8 }
const blown = { up: 16, across: 34, drift: 1.5 }

/**
 * @param {any} def a land
 * @param {{ from?: string | number[], gear?: string[], on?: string[], shut?: boolean }} options
 */
export function explore(def, { from, gear = [], on = [], shut = false } = {}) {
  const w = createWorld(outdoors())
  w.travel = travel
  w.restore(gear.map((name) => 'gear:' + name))
  const land = w.raise(def)
  const { cols, rows, bits } = land.sheet
  const { col0, row0 } = land
  const count = cols * rows
  if (!def.page) w.plane.filled = counted(land, w.plane.filled)

  const signals = new Set(on)
  const probe = prober(w, land, gear)
  const sides = land.things.some((it) => it.two || it.kind.overturns) ? 2 : 1
  const states = count * sides
  const goal = new Uint8Array(states)
  goal.set(goals(w, land))
  if (sides > 1) goal.set(goals(w, land, true), count)
  const reached = new Uint8Array(states)
  const brushed = new Uint8Array(count)
  const known = new Int32Array(states * 3).fill(-1)
  const nodes = []
  const links = []
  let self = -1
  let stage = 0

  const indexAt = (x, y) => {
    const c = colOf(x) - col0
    const r = rowOf(y) - row0
    return c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c
  }
  const middleOf = (it) => indexAt(it.homeX, it.homeY - it.h / 2)
  const link = (n) => {
    if (self >= 0 && n >= 0) links[self].add(n)
  }
  /** Notes a place, new or not, and that there is a way to it from where she set out. */
  function meet(kind, h) {
    const square = indexAt(h.x, kind === hang ? h.y - palms : h.turned ? h.y : h.y - 1)
    // Out of the land.
    if (square < 0) return { n: -1, known: true }
    const i = h.turned && sides > 1 ? square + count : square
    const key = i * 3 + kind
    const old = known[key]
    if (old >= 0) {
      link(old)
      return { n: old, known: true }
    }
    known[key] = nodes.length
    reached[i] = 1
    link(nodes.length)
    const at = h.ground?.x === undefined ? null : h.ground
    nodes.push({
      n: nodes.length,
      i,
      kind,
      x: Math.round(h.x),
      // Afloat she is between two pixels, and has to stay in the square she was met in.
      y: kind === swim ? Math.floor(h.y) : Math.round(h.y),
      low: h.low,
      turned: !!h.turned,
      stage,
      ride: at,
      leapt: false,
      glided: false,
      insisted: false,
    })
    links.push(new Set())
    fresh.push(nodes.length - 1)
    return { n: nodes.length - 1, known: false }
  }
  function brush(h) {
    for (const up of [1, 18, 33]) {
      const i = indexAt(h.x, h.turned ? h.y + up : h.y - up)
      if (i >= 0) brushed[i] = 1
    }
  }
  const legs = walker(w, land, {
    meet,
    link,
    brush,
    tools: gear.length > 0,
    page: gear.includes('handheld'),
    over: sides > 1,
  })

  // The open squares that one leap from a place could possibly pass, nearest first. This is what keeps the
  // search short: nothing is tried from where there is nothing to be had.
  const passed = new Int32Array(states)
  let marked = 0
  function envelope(node, far = false) {
    if (far ? node.far : node.envelope) return far ? node.far : node.envelope
    const windy = pushers.some(
      (it) => Math.abs(it.x - node.x) < it.w / 2 + 260 && Math.abs(it.y - node.y) < it.h + 260,
    )
    const { up, across, drift } = far || windy ? blown : bare
    const start = node.i >= count ? 1 : 0
    // Where she set out, and on the other side where she can first have been turned over.
    const from = [null, null]
    from[start] = [node.i % cols, Math.floor((node.i % count) / cols)]
    const list = [node.i]
    const mark = ++marked
    passed[node.i] = mark
    for (const i of list) {
      const half = i >= count ? 1 : 0
      const c = i % cols
      const [c0, r0] = from[half]
      for (const next of [c ? i - 1 : -1, c + 1 < cols ? i + 1 : -1, i - cols, i + cols]) {
        if (next < half * count || next >= (half + 1) * count) continue
        if (passed[next] === mark || bits[next % count] & solid) continue
        const lower = Math.floor((next % count) / cols) - r0
        const fallen = half ? -lower : lower
        if (fallen < -up || Math.abs((next % cols) - c0) > across + Math.max(0, fallen) * drift) continue
        passed[next] = mark
        list.push(next)
      }
      if (sides < 2 || !turners[i % count]) continue
      const other = half ? i - count : i + count
      if (passed[other] === mark) continue
      from[1 - half] ??= [c, Math.floor((i % count) / cols)]
      passed[other] = mark
      list.push(other)
    }
    return (node[far ? 'far' : 'envelope'] = Int32Array.from(list))
  }

  // ---- where everything stands

  let stages = []
  let pools = []
  let stands = new Map()
  const pushers = land.things.filter((it) => it.kind.push)
  const turners = new Uint8Array(count)

  // Marks every square that boxes or pools cover or touch.
  function cover(marks, boxes, mark = 1) {
    for (const b of boxes) {
      const c1 = Math.min(cols - 1, colOf(b.right) - col0 + 1)
      const r1 = Math.min(rows - 1, rowOf(b.bottom) - row0 + 1)
      for (let r = Math.max(0, rowOf(b.top) - row0 - 1); r <= r1; r++)
        for (let c = Math.max(0, colOf(b.left) - col0 - 1); c <= c1; c++) marks[r * cols + c] = mark
    }
    return marks
  }
  /**
   * Everything solid in every state it has been seen in, as a few pictures of the land: all at rest;
   * what opens open; then what moves at each of its stops; and what she can carry carried away.
   * Answers with the squares around everything that is different from the last time.
   */
  function arrange() {
    const seen = probe.settle([...signals])
    pools = seen.pools
    if (sides > 1) {
      cover(
        turners,
        land.things
          .filter((it) => it.kind.overturns)
          .map((it) => ({
            left: it.x - it.w / 2,
            right: it.x + it.w / 2,
            top: it.y - it.h,
            bottom: it.y,
          }))
          .concat(pools.filter((pool) => pool.thing?.two)),
      )
    }
    // Some signals follow from others.
    if (!shut) for (const name of seen.on) signals.add(name)
    const solids = land.things
      .filter((it) => it.kind.box)
      .map((it) => {
        const list = seen.poses.get(it.id) ?? [[]]
        const open = list.find((one) => !one.length)
        const stops = open ? [open] : loose(it) ? [list[0], []] : list
        return { it, rest: list[0], stops, varied: list.length > 1 || loose(it) }
      })
    const picture = (choose) => {
      const boxes = []
      const varied = new Uint8Array(count)
      for (const one of solids) {
        const list = choose(one)
        boxes.push(...list)
        // Every state has a number of its own, so two pictures can be told apart square by square.
        const state = 2 + one.stops.indexOf(list)
        if (one.varied) cover(cover(varied, one.rest, state), list, state)
      }
      return { boxes, varied, falls: new Map() }
    }
    const most = Math.max(0, ...solids.map((one) => (one.varied ? one.stops.length : 0)))
    const stop = (n) => (one) => one.stops[Math.min(n, one.stops.length - 1)]
    stages = [picture((one) => one.rest), ...Array.from({ length: most }, (_, n) => picture(stop(n)))]
    for (const [n, one] of stages.entries()) one.n = n
    return changes(solids)
  }

  function changes(solids) {
    const now = new Map(pools.map((pool) => ['pool ' + pool.left + ',' + pool.top, [pool]]))
    for (const { it, rest, stops } of solids) now.set(it.id, [...rest, ...stops.flat()])
    const placed = (list = []) => list.map((b) => [b.left, b.top, b.right, b.bottom]).join(' ')
    const marks = new Uint8Array(count)
    for (const name of new Set([...now.keys(), ...stands.keys()]))
      if (placed(now.get(name)) !== placed(stands.get(name)))
        cover(cover(marks, now.get(name) ?? []), stands.get(name) ?? [])
    stands = now
    return marks
  }
  // As far as one stretch of walking can take her, or she would go through a gate at its end.
  const close = (b, at) =>
    b.left < at.x + 1000 &&
    b.right > at.x - 1000 &&
    b.top < at.y + 900 &&
    b.bottom > at.y - (sides > 1 ? 900 : 260)

  function enter(one, at) {
    stage = one.n
    legs.take(one.falls)
    w.boxes = one.boxes.filter((b) => close(b, at))
    w.pools = pools
    w.awake = pushers.filter(
      (it) => Math.abs(it.x - at.x) - it.w / 2 < 700 && Math.abs(it.y - at.y) - it.h < 700,
    )
  }

  function expand(n, how, far = false) {
    const node = nodes[n]
    self = n
    const seen = new Set()
    // What she stands on is where she met it, first of all.
    const own = node.ride ? stages[node.stage] : null
    for (const one of own ? [own, ...stages] : stages) {
      // Only where something near her is different is a picture worth another try.
      let sum = 0
      for (const i of envelope(node, far)) sum = (Math.imul(sum, 31) + one.varied[i % count]) | 0
      if (seen.has(sum) || (one.n && !sum && one !== own)) continue
      seen.add(sum)
      if (node.ride && one.n !== node.stage) {
        carry(node, one)
        continue
      }
      enter(one, node)
      how(node)
    }
  }
  // Standing on something that moves, she is taken along to wherever it goes.
  function carry(node, one) {
    const own = (list) => list.boxes.find((b) => b.thing === node.ride)
    const was = own(stages[node.stage])
    const now = own(one)
    if (!was || !now) return
    const at = { ...node, x: node.x + now.left - was.left, y: node.y + now.top - was.top }
    enter(one, at)
    const h = legs.body(at)
    if (h) meet(stand, h)
  }

  // ---- the search

  const umbrella = gear.includes('umbrella')
  const leap = (at) => legs.leap(at)
  const leapHard = (at) => legs.leap(at, true)
  let fresh = []
  let later = []
  let last = []
  // Squares to stand, hang or swim in count when she was there, the middle of a thing when she touched it.
  const got = (i) => (goal[i] === 2 ? brushed[i] : reached[i])
  const missing = (i) => goal[i] && !got(i)
  const wanted = (node, want, far = false) => envelope(node, far).some(want)

  /**
   * Goes on from every new place, first on foot, then in leaps where there is anything left to find, and
   * under the umbrella only when nothing else leads on.
   */
  function roam() {
    while (fresh.length || later.length || last.length) {
      if (fresh.length) {
        const n = fresh.shift()
        expand(n, legs.stroll)
        later.push(n)
        continue
      }
      if (!later.length) {
        const n = last.shift()
        if (nodes[n].glided || !wanted(nodes[n], missing, true)) continue
        nodes[n].glided = true
        expand(n, legs.glide, true)
        continue
      }
      const n = later.shift()
      if (umbrella) last.push(n)
      if (nodes[n].leapt || !wanted(nodes[n], missing)) continue
      nodes[n].leapt = true
      expand(n, leap)
    }
  }

  // Whatever is still missing gets a second, stubborn look from the places nearest to it.
  // Not for long where it is only a square or two at the end of a floor.
  const patience = 20
  const stubborn = new Uint8Array(states)
  function insist() {
    const before = nodes.length
    for (const patch of patches(land.sheet, (i) => missing(i) && !stubborn[i], sides)) {
      for (const i of patch) stubborn[i] = 1
      const inside = new Set(patch)
      const tries = patch.length > 2 || patch.some((i) => goal[i] === 2) ? patience : 4
      const seats = []
      for (const node of nodes) {
        const near = !node.insisted ? envelope(node).findIndex((i) => inside.has(i)) : -1
        if (near >= 0) seats.push({ node, near })
      }
      for (const { node } of seats.sort((a, b) => a.near - b.near).slice(0, tries)) {
        if (!patch.some(missing)) break
        node.insisted = true
        expand(node.n, leapHard)
      }
    }
    return nodes.length > before
  }

  // ---- what she finds on the way

  const met = new Set()
  const handled = new Set()
  // What a thing puts down beside itself, like the far post of a ride, is a new one every time.
  const nameOf = (it) => (it.fresh ? it.homeX + ',' + it.homeY + ' ' + it.w + ' by ' + it.h : it.id)
  function near(it) {
    const reach = it.kind.use ? (it.reach ?? it.kind.reach ?? 14) : 6
    const c0 = Math.max(0, colOf(it.x - it.w / 2 - reach) - col0)
    const c1 = Math.min(cols - 1, colOf(it.x + it.w / 2 + reach) - col0)
    const r0 = Math.max(0, rowOf(it.y - it.h - reach) - row0)
    const r1 = Math.min(rows - 1, rowOf(it.y + reach) - row0)
    for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (brushed[r * cols + c]) return true
    return false
  }
  // The nearest place she can stand, on one side of it (a door may only open from there) or on any.
  function beside(it, way, most, turned = false) {
    let best = null
    let gap = most
    for (const node of nodes) {
      if (node.kind !== stand || node.turned !== turned || node.ride || (node.x - it.x) * way < 0)
        continue
      const away = Math.abs(node.x - it.x) + Math.max(0, it.y - it.h - node.y, node.y - it.y)
      if (away >= gap) continue
      gap = away
      best = node
    }
    return best
  }
  function placesBy(it) {
    const far = it.hang || it.mouth ? 90 + (it.reach ?? 0) : 40
    const list = [-1, 1]
      .map((way) => ({ way, at: beside(it, way, far + it.w / 2) }))
      .filter((one) => one.at)
    if (list.length) return list
    const hanging = beside(it, 0, far + it.w / 2, true)
    if (hanging) return [{ way: 0, at: hanging }]
    // Only touched in a jump: she takes hold of it up there.
    const at = beside(it, 0, 1200)
    return at ? [{ way: 0, at: { ...at, x: it.x, y: it.y + 30 } }] : []
  }

  /** Tries out whatever she has come to. True if that opened anything. */
  function handle() {
    let news = false
    for (const it of land.things) {
      const name = nameOf(it)
      if (!met.has(name) && !near(it)) continue
      met.add(name)
      // Come to is as good as touched in its middle, however big it is.
      brushed[middleOf(it)] = 1
      if (shut || !probe.ready(it, [...signals])) continue
      for (const { way, at } of placesBy(it)) {
        if (handled.has(name + way)) continue
        handled.add(name + way)
        const { sets, moved, places } = probe.handle(it, at, [...signals])
        for (const signal of sets) {
          news ||= !signals.has(signal)
          signals.add(signal)
        }
        news ||= moved
        self = at.n
        stage = 0
        for (const place of places) news = !meet(place.kind, place).known || news
      }
    }
    return news
  }

  // ---- and back again

  /** The places from which nothing she can do leads to `seed`, a list of places. */
  function returning(seed) {
    const back = []
    const home = []
    const squares = new Uint8Array(states)
    const there = (i) => squares[i] > 0
    const spread = (list) => {
      for (const n of list) {
        if (home[n]) continue
        home[n] = true
        squares[nodes[n].i] = 1
        if (back[n]) list.push(...back[n])
      }
    }
    const connect = (n) => {
      for (const to of links[n]) (back[to] ??= []).push(n)
      if ([...links[n]].some((to) => home[to])) spread([n])
    }
    for (const n of nodes.keys()) connect(n)
    spread([...seed])
    // The places without a way home that could have one, the likeliest first.
    const waiting = (tried, far) =>
      nodes
        .filter((node) => !home[node.n] && !node[tried])
        .map((node) => ({ node, near: envelope(node, far).findIndex(there) }))
        .filter((one) => one.near >= 0)
        .sort((a, b) => a.near - b.near)
        .map((one) => one.node)
    const attempt = (list, tried, how, far) => {
      for (const node of list) {
        if (home[node.n]) continue
        node[tried] = true
        const before = nodes.length
        expand(node.n, how, far)
        for (let n = before; n < nodes.length; n++) {
          expand(n, legs.stroll)
          connect(n)
        }
        connect(node.n)
      }
    }
    // Every leap may lead to a new place, from which the next one gets her home.
    const all = (tried, how, far = false) => {
      for (let list; (list = waiting(tried, far)).length;) attempt(list, tried, how, far)
    }
    all('leapt', leap)
    if (umbrella) all('glided', legs.glide, true)
    attempt(waiting('insisted', false).slice(0, patience * 3), 'insisted', leapHard, false)
    return nodes.filter((node) => !home[node.n])
  }

  // Home is where she started, or the greatest part of the land if the start is only a way in.
  function lostPlaces() {
    const lost = returning([0])
    if (lost.length < nodes.length / 2) return { lost, back: true }
    const group = circles(links.map((list) => [...list]))
    const sizes = new Map()
    for (const one of group) sizes.set(one, (sizes.get(one) ?? 0) + 1)
    const [largest] = [...sizes].sort((a, b) => b[1] - a[1])[0]
    return { lost: returning([...group.keys()].filter((n) => group[n] === largest)), back: false }
  }

  const begun = performance.now()
  arrange()
  for (const it of land.things) {
    if (!it.kind.use && !it.kind.touch) continue
    const i = middleOf(it)
    if (i >= 0 && !(bits[i] & solid)) goal[i] = 2
  }
  const start = beginning(def, land, w.plane, from, goal)
  enter(stages[0], start)
  const h = legs.body(start)
  if (!h) throw Error(def.id + ': she cannot stand at ' + start.x + ',' + start.y)
  meet(start.kind ?? stand, h)
  for (let round = 0; round < 24; round++) {
    roam()
    if (!handle()) {
      if (insist()) continue
      break
    }
    // Whatever moved or opened may lead on from places she has already been to.
    const marks = arrange()
    if (land.things.some((it) => it.kind.push && it.when !== undefined))
      cover(marks, pushers.filter((it) => it.when !== undefined).map(around))
    for (const node of nodes) {
      if (!wanted(node, (i) => marks[i % count])) continue
      node.leapt = node.glided = node.insisted = false
      fresh.push(node.n)
    }
    for (const i of stubborn.keys()) if (marks[i % count]) stubborn[i] = 0
  }
  // Trying things out has moved them about.
  if (handled.size) arrange()
  const { lost, back } = lostPlaces()
  return {
    def,
    land,
    start,
    nodes,
    links,
    reached,
    brushed,
    goal,
    lost,
    back,
    signals: [...signals],
    missed: land.things.filter((it) => !it.fresh && !met.has(it.id)),
    rooms: roomsOf(def, land, got, goal),
    seconds: (performance.now() - begun) / 1000,
  }
}

// Wind and springs act on a stretch around them.
const around = (it) => ({
  left: it.x - it.w / 2 - 32,
  right: it.x + it.w / 2 + 32,
  top: it.y - it.h - 32,
  bottom: it.y + 32,
})
const beside8 = [-1, 0, 1].flatMap((dr) => [-1, 0, 1].map((dc) => [dc, dr])).filter(([a, b]) => a || b)

/** Squares that lie together, as lists. */
function patches({ cols, rows }, want, sides = 1) {
  const count = cols * rows
  const seen = new Uint8Array(count * sides)
  const list = []
  for (let first = 0; first < count * sides; first++) {
    if (seen[first] || !want(first)) continue
    seen[first] = 1
    const patch = [first]
    for (const i of patch) {
      const c = i % cols
      for (const [dc, dr] of beside8) {
        const next = i + dr * cols + dc
        if (c + dc < 0 || c + dc >= cols || next < 0 || next >= count * sides) continue
        if (Math.floor(next / count) !== Math.floor(first / count)) continue
        if (seen[next] || !want(next)) continue
        seen[next] = 1
        patch.push(next)
      }
    }
    list.push(patch)
  }
  return list
}

/** Every room with how much of it she could stand, hang or swim in, and how much of that she reached. */
function roomsOf(def, land, got, goal) {
  const { owner } = land.sheet
  return def.rooms.map((room, n) => {
    let all = 0
    let been = 0
    for (let i = 0; i < goal.length; i++) {
      if (owner[i % owner.length] !== n || !goal[i]) continue
      all++
      if (got(i)) been++
    }
    return { room, all, been }
  })
}

/** Where she sets out: a place, an edge of the land, a campfire, or the first floor there is. */
function beginning(def, land, plane, from, goal) {
  const { cols, rows, bits } = land.sheet
  const { col0, row0 } = land
  const drop = (x, y) => {
    let c = colOf(x) - col0
    let r = rowOf(y - 1) - row0
    if (c < 0 || c >= cols || r < 0) throw Error(x + ',' + y + ' is outside of ' + def.id)
    const floor = (row) => bits[(row + 1) * cols + c] & (solid | ledge)
    while (r + 1 < rows && !floor(r) && !(bits[r * cols + c] & (water | climb))) r++
    const kind = bits[r * cols + c] & water ? swim : bits[r * cols + c] & climb ? hang : stand
    const place = { x: Math.round(x), y: topOf(row0 + r + 1), kind }
    if (kind !== stand) return place
    // Natural ground rolls a little above and below its squares.
    const { filled, boards } = plane
    for (const v of Array.from({ length: 25 }, (_, n) => place.y - 12 + n))
      if (filled(place.x, v, v + 1) || boards(place.x, v)) return { ...place, y: v }
    return place
  }
  if (Array.isArray(from)) return drop(...from)
  if (from && /^-?[\d.]+,/.test(from)) return drop(...from.split(',').map(Number))
  const spots = [...goal.keys()].filter((i) => goal[i] === 1 && i < cols * rows)
  const place = (i) => drop(leftOf(col0 + (i % cols)) + size / 2, topOf(row0 + Math.floor(i / cols) + 1))
  if (from) {
    const edge = {
      left: (i) => i % cols,
      right: (i) => cols - 1 - (i % cols),
      top: (i) => i,
      bottom: (i) => -i,
    }[from]
    if (!edge) throw Error('--from takes x,y or left, right, top, bottom')
    return place(spots.sort((a, b) => edge(a) - edge(b))[0])
  }
  const fire = land.things.find((it) => it.kind.camp || /camp|fire/.test(it.name))
  if (fire) return drop(fire.homeX, fire.homeY)
  // The middle of the longest floor in the first room.
  let long = []
  let run = []
  for (const i of spots.filter((one) => land.sheet.owner[one] === 0)) {
    run = run.at(-1) === i - 1 && i % cols ? [...run, i] : [i]
    if (run.length > long.length) long = run
  }
  return place(long[long.length >> 1])
}

const count = (n, one, many = one + 's') => n + ' ' + (n === 1 ? one : many)

/** Where a square of the land is, in the words of read.mjs. */
function placeOf({ land }, i) {
  const { cols, owner } = land.sheet
  if (i >= owner.length) return placeOf({ land }, i - owner.length) + ', upside down'
  const c = i % cols
  const r = Math.floor(i / cols)
  const room = land.def.rooms[owner[i]]
  if (!room) return 'column ' + c + ', row ' + r + ' of the land'
  const name = room.at + (room.name ? ' ' + room.name : '')
  return placeName(name, c - room.at[0] * 40, r - room.at[1] * 20, [c, r])
}

/** The findings in plain sentences. */
export function report(result) {
  const { land, start, signals, rooms, missed, lost, seconds } = result
  const { cols } = land.sheet
  const at = (x, y) => (rowOf(y) - land.row0) * cols + colOf(x) - land.col0
  const lines = []
  const alive = rooms.filter((one) => one.all)
  const been = alive.filter((one) => one.been)
  lines.push(
    'starts at ' + start.x + ',' + start.y + ' (' + placeOf(result, at(start.x, start.y - 1)) + ')',
  )
  if (signals.length) lines.push('signals set: ' + signals.join(', '))
  lines.push(
    'reached ' + been.length + ' of ' + count(alive.length, 'room') + ' in ' + seconds.toFixed(1) + ' s',
  )
  for (const { room, all, been } of alive) {
    const name = '  room ' + room.at + (room.name ? ' ' + room.name : '')
    if (!been) lines.push(name + ': never reached')
    else lines.push(name + ': ' + Math.round((100 * been) / all) + '%')
  }
  if (missed.length) lines.push('things out of reach:')
  for (const it of missed) {
    const i = at(it.homeX, it.homeY - 4)
    lines.push(
      '  ' + it.name + ' at ' + placeOf(result, i) + ' (' + Math.round(it.homeX) + ',' + it.homeY + ')',
    )
  }
  const ledges = beyond(result)
  if (ledges.length) lines.push('ground out of reach:')
  for (const list of ledges) lines.push('  ' + placeOf(result, list[0]) + ' (' + squares(list) + ')')
  if (!result.back)
    lines.push(
      'there is no way back to where she started, so this is seen from the greatest part of the land',
    )
  const traps = clusters(result, lost)
  if (traps.length) lines.push('places without a way back:')
  for (const list of traps) lines.push('  ' + placeOf(result, list[0].i) + ' (' + squares(list) + ')')
  return lines.join('\n')
}

const squares = (list) => count(list.length, 'square')

/** Ground she never came to in rooms she did, the largest first. A square or two is not worth a word. */
function beyond({ land, rooms, goal, reached }) {
  const { owner } = land.sheet
  const seen = new Set([...rooms.keys()].filter((n) => rooms[n].been))
  return patches(
    land.sheet,
    (i) => goal[i] === 1 && !reached[i] && seen.has(owner[i % owner.length]),
    goal.length / owner.length,
  )
    .filter((list) => list.length > 2)
    .sort((a, b) => b.length - a.length)
}

/** The places she cannot leave, as groups that hang together. */
function clusters({ links }, lost) {
  const inside = new Set(lost.map((node) => node.n))
  const near = new Map(lost.map((node) => [node.n, [...links[node.n]].filter((to) => inside.has(to))]))
  for (const [n, list] of near)
    for (const to of list) if (!near.get(to).includes(n)) near.get(to).push(n)
  const seen = new Set()
  const by = new Map(lost.map((node) => [node.n, node]))
  const groups = []
  for (const node of lost) {
    if (seen.has(node.n)) continue
    const group = [node.n]
    seen.add(node.n)
    for (const n of group)
      for (const to of near.get(n))
        if (!seen.has(to)) {
          seen.add(to)
          group.push(to)
        }
    groups.push(group.map((n) => by.get(n)))
  }
  return groups.sort((a, b) => b.length - a.length)
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      bench: { type: 'string' },
      from: { type: 'string' },
      gear: { type: 'string', default: '' },
      on: { type: 'string', default: '' },
      shut: { type: 'boolean' },
      picture: { type: 'string' },
    },
  })
  const list = (text) => text.split(',').filter(Boolean)
  const { def } = await load(values.bench ?? positionals[0], !!values.bench)
  const result = explore(def, {
    from: values.from,
    gear: values.gear === 'all' ? everything : list(values.gear),
    on: list(values.on),
    shut: values.shut,
  })
  console.log(def.id + ' ' + report(result))
  if (values.picture) {
    const { planOf } = await import('./plan.mjs')
    planOf(def, { result }).save(values.picture)
    console.log('picture: ' + values.picture)
  }
}

if (started(import.meta)) await main()
