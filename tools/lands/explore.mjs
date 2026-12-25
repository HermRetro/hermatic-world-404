// Finds out where she can really get to in a land, by letting her real body try.
//
//   node tools/lands/explore.mjs burrows                       from the first campfire, or
//                                                              the longest floor of the first room
//   node tools/lands/explore.mjs burrows --from=-3000,850      from a place in the world
//   node tools/lands/explore.mjs burrows --from left           from an opening at that edge
//        [--each]                  and then from a floor of every room she did not get to
//        [--gear umbrella,key]     what she has: handheld, cable, umbrella, key, fork, lens, ink, flag, or `all`
//        [--found marsh/bell]      what she has done or found before, by its name in a save
//        [--kept '{"t":24}']       what the land remembers (`land.kept`)
//        [--change '{"channel":2}'] what is different in it now
//        [--on gate,flood]         signals that are set from the beginning
//        [--shut]                  nothing she uses does anything: only what `--on` names is open
//        [--seconds 200]           so long it may take at most
//        [--picture out.png]       the land with everything she reached
//        [--bench explore]         tests/lands/benches/explore.js
//
// From every place where she can stand, hang or swim she tries short pieces of movement through walk(),
// and goes on from wherever that takes her until nothing is new. A lever she can reach is pulled, a lift
// is ridden, a door is used, in a second world with the real rules; what they change is open from then on.
// Moving things, turning pages and rising water count as being in every state they have been seen in, and crates
// as being there and not there. What she can lift she carries to whatever weighs it or waits for it.
// The report names the rooms she got into, the things she could not reach, places she cannot leave, what she got
// only by taking something for granted, and what was not tried at all.
import { parseArgs } from 'node:util'
import { air, solid, colOf, rowOf } from '../../src/lands/kit/tiles.js'
import { beginnings } from './beginnings.mjs'
import { hauling, waiting } from './haul.mjs'
import { homeward } from './homeward.mjs'
import { report } from './journey.mjs'
import { narrow } from './narrow.mjs'
import { bodily, tops } from './poses.mjs'
import { loose, prober, scenery } from './prober.mjs'
import { load, started } from './read.mjs'
import { search } from './search.mjs'
import { staging } from './stages.mjs'
import { wiresOf } from './specs.mjs'
import { viewer } from './views.mjs'
import { ceilings, goals, stand } from './walker.mjs'
import { gearIn, gears, savedAs } from './gear.mjs'
import { open, reopen } from './world.mjs'

export { report }

/**
 * `found` is what she has done or found before, by its name in a save, and `also` are more places where she
 * comes in. `deeds` are what only somebody who thinks would do: `{ at: [col, row], needs, gives }`, see through.mjs.
 * Whoever wants an answer although the time ran out asks for it with `partly`: then `ranOut` is set, and what was
 * not reached or cannot be left may only not have been tried.
 * @param {any} def a land
 * @param {{ from?: string | number[], also?: number[][], gear?: string[], found?: string[], on?: string[],
 *   kept?: any, change?: any, deeds?: any[], shut?: boolean, each?: boolean, seconds?: number, partly?: boolean }} options
 */
export function explore(
  def,
  {
    from,
    also = [],
    gear = [],
    found = [],
    kept = {},
    change = {},
    on = [],
    deeds = [],
    shut = false,
    each = false,
    seconds: given = 200,
    partly = false,
  } = {},
) {
  // The same walk is more seconds of work on a slower computer: with SLOWNESS=3 it may take three times as long.
  const seconds = given * Number(process.env.SLOWNESS ?? 1)
  const begun = spent()
  const { w, land } = open(def, gear, found)
  reopen(w, land, { found: [...w.found], kept, change })
  const { cols, rows, owner } = land.sheet
  const count = cols * rows

  const views = viewer(w, land, gear.includes('handheld'))
  const stages = staging(land, views)
  const signals = new Set(on)
  // All the work in steps of the world. Unlike seconds they are the same on a busy computer.
  const tally = { steps: 0 }
  const probe = prober(w, land, gear, views, { kept, change }, tally)
  const late = () => spent() - begun > seconds

  // What she could stand, hang or swim in (1), and the middle of whatever she should come to (2).
  const goal = new Uint8Array(count)
  // The same for whoever has been turned over, once somebody has.
  let over = null
  const asked = new Set()
  // What could hold her on the old page only, for whoever has the handheld.
  const past = new Uint8Array(count)
  // Every square that is open on some page, so that she could pass there.
  const airy = new Uint8Array(count)
  const scene = {
    stages: [],
    soaked: new Uint8Array(count),
    turns: new Uint8Array(count),
    shut: (i) => !airy[i],
    enter: stages.enter,
    strayed: stages.strayed,
  }

  // The floors of every page that has shown, asked with nothing around but the ground.
  function survey() {
    Object.assign(w, { boxes: [], floors: [], ropes: [], pools: [], columns: null })
    for (const view of views.list) {
      if (asked.has(view)) continue
      asked.add(view)
      views.show(view)
      const list = goals(w, land, view.now)
      const above = over && ceilings(w, land, view.now)
      for (let i = 0; i < count; i++) {
        if (owner[i] < 0) continue
        if (list[i]) goal[i] ||= 1
        if (above?.[i]) over[i] = 1
        if (!(view.now.bits[i] & solid)) airy[i] = 1
      }
      if (!view.then) continue
      const old = goals(w, land, view.then, true)
      for (let i = 0; i < count; i++) {
        if (owner[i] < 0) continue
        if (old[i] && !list[i]) past[i] = 1
        if (!(view.then.bits[i] & solid)) airy[i] = 1
      }
    }
  }

  // Squares to stand, hang or swim in count when she was there, the middle of a thing when she touched it, and
  // a bed under water when she swam over it.
  const got = (i) => reached[i] || ((goal[i] === 2 || scene.soaked[i]) && brushed[i])
  // Whatever could carry her is worth a leap wherever it has been, until it has.
  const perches = new Map()
  const rode = new Set()
  const missing = (i, turned = false, old = false) =>
    (old && past[i] && !glimpsed[i]) ||
    (turned ? over && over[i] && !overhead[i] : goal[i] && !got(i)) ||
    (perches.has(i) && !rode.has(perches.get(i)))
  const seek = search(w, land, {
    scene,
    gear: gear.filter((name) => gears.includes(name)),
    missing,
    late,
    touched: (i) => goal[i] === 2,
    rode: (it) => rode.add(it),
    tally,
  })
  const { nodes, reached, overhead, glimpsed, brushed } = seek

  function indexAt(x, y) {
    const c = colOf(x) - land.col0
    const r = rowOf(y) - land.row0
    return c < 0 || c >= cols || r < 0 || r >= rows ? -1 : r * cols + c
  }

  function arrange() {
    const seen = probe.settle([...signals])
    // Some signals follow from others.
    if (!shut) for (const name of seen.on) signals.add(name)
    const { stages: list, marks, soaked, turns } = stages.arrange(seen)
    Object.assign(scene, { stages: list, soaked, turns })
    const before = asked.size
    survey()
    for (const it of land.things)
      if (bodily(it) && !loose(it) && !rode.has(it))
        for (const [x, y] of (seen.poses.get(it.id) ?? []).flatMap(tops)) {
          const i = indexAt(x, y - 1)
          if (i >= 0 && airy[i] && !perches.has(i)) perches.set(i, it)
        }
    return { marks, opened: asked.size > before }
  }

  // ---- what she finds on the way

  const met = new Set()
  // Those that were really there when she came to them.
  const had = new Set()
  const handled = new Map()
  // How often things of one kind were tried without anything coming of it. Once is luck, six times is a habit.
  const dull = new Map()
  const enough = 6
  // Signals that are only on for a while, those a thing says it sets although trying it did not do that, places
  // outside the land where something took her, and what a thing wants out of her pocket.
  const told = { brief: new Map(), given: new Map(), away: new Map(), needs: new Map() }
  // What a thing puts down beside itself, like the far post of a ride, is a new one every time.
  const nameOf = (it) => (it.fresh ? it.homeX + ',' + it.homeY + ' ' + it.w + ' by ' + it.h : it.id)
  const middleOf = (it) => indexAt(it.homeX, it.homeY - it.h / 2)
  const spotsOf = (it) => [[it.x, it.y], ...(probe.spots.get(it.id) ?? [])]

  function near(it) {
    const reach = it.kind.use ? (it.reach ?? it.kind.reach ?? 14) : 6
    return spotsOf(it).some(([x, y]) => {
      const c0 = Math.max(0, colOf(x - it.w / 2 - reach) - land.col0)
      const c1 = Math.min(cols - 1, colOf(x + it.w / 2 + reach) - land.col0)
      const r0 = Math.max(0, rowOf(y - it.h - reach) - land.row0)
      const r1 = Math.min(rows - 1, rowOf(y + reach) - land.row0)
      for (let r = r0; r <= r1; r++)
        for (let c = c0; c <= c1; c++) if (brushed[r * cols + c]) return true
      return false
    })
  }
  // The nearest place she can stand, on one side of it (a door may only open from there) or on any.
  function beside(it, way, most) {
    let best = null
    let gap = most
    const spots = it.aboard ? spotsOf(it) : [[it.x, it.y]]
    for (const node of nodes) {
      if (node.kind !== stand || (node.ride && !it.aboard)) continue
      // What is only there today answers nobody who looks through the handheld, and the other way round.
      if (node.old ? it.era !== 'then' : it.era === 'then' && gear.includes('handheld')) continue
      for (const [x, y] of spots) {
        if ((node.x - x) * way < 0) continue
        const away = Math.abs(node.x - x) + Math.max(0, y - it.h - node.y, node.y - y)
        if (away >= gap) continue
        gap = away
        // As far from it as she is there, wherever it is now.
        best = it.aboard ? { ...node, x: it.x + node.x - x, y: it.y + node.y - y } : node
      }
    }
    return best
  }
  function placesBy(it) {
    const far = it.hang || it.mouth ? 90 + (it.reach ?? 0) : 40
    const list = [-1, 1]
      .map((way) => ({ way, at: beside(it, way, far + it.w / 2) }))
      .filter((one) => one.at)
    if (list.length) return list
    // Only touched in a jump: she takes hold of it up there.
    const at = beside(it, 0, 1200)
    return at ? [{ way: 0, at: { ...at, x: it.x, y: it.y + 30 } }] : []
  }

  /** Sets signals for good. True if one of them is new. */
  function add(names) {
    const before = signals.size
    for (const name of names) signals.add(name)
    return signals.size > before
  }

  /** Tries out whatever she has come to. True if that opened anything. */
  function handle() {
    let news = false
    for (const it of [...land.things]) {
      const name = nameOf(it)
      if (!met.has(name) && !near(it)) continue
      met.add(name)
      // Come to is as good as touched in its middle, however big it is.
      const middle = middleOf(it)
      if (middle >= 0 && goal[middle] === 2) brushed[middle] = 1
      if (shut || late() || !probe.ready(it, [...signals])) continue
      had.add(name)
      const lacks = probe.lacks(it)
      if (lacks.length) told.needs.set(it, lacks)
      if ((dull.get(it.kind) ?? 0) >= enough && !wiresOf(it).sets.length) continue
      for (const { way, at } of placesBy(it)) {
        // What did not answer is asked again once something has changed.
        if ((handled.get(name + way) ?? -1) >= signals.size) continue
        const one = probe.handle(it, at, [...signals])
        handled.set(name + way, one.mute ? signals.size : Infinity)
        // Held up there only to try it, she comes to stand where she was held, and that is no way of hers.
        const places = one.places.filter(({ x }) => way || Math.abs(x - at.x) > 24)
        const came = add(one.sets) || one.moved || places.length > 0 || one.away.length > 0
        news ||= came
        dull.set(it.kind, came ? -Infinity : (dull.get(it.kind) ?? 0) + 1)
        for (const signal of one.brief) told.brief.set(signal, it)
        for (const signal of one.given) told.given.set(signal, it)
        for (const place of one.away) told.away.set(it, place)
        for (const place of places) news = !seek.arrive(place, at.n).known || news
      }
    }
    return news
  }

  // What she won by a deed, among it what belongs to the whole world. The deeds are done once she has been at
  // the place and has what it takes.
  const won = new Set()
  const done = new Set()
  const lacking = ({ needs: wanted = [] }) =>
    wanted.filter(
      (name) => !signals.has(name) && !won.has(name) && !w.found.has(name) && !w.found.has('on:' + name),
    )
  const been = ([c, r]) =>
    [0, -1, 1].some((dr) => [0, -1, 1].some((dc) => brushed[(r + dr) * cols + c + dc]))
  function think() {
    let news = false
    const next = () => deeds.find((one) => !done.has(one) && been(one.at) && !lacking(one).length)
    // One may hold what another needs, wherever they stand in the list.
    for (let deed = next(); deed; deed = next()) {
      done.add(deed)
      const { gives = [] } = deed
      for (const name of gives) won.add(name)
      news = add(gives.filter((name) => !/[:/]/.test(name))) || news
    }
    return news
  }

  // What trying does not show: that she can solve a riddle, or hold something open for herself.
  const granted = new Map()
  const held = new Map()
  function trust(list, kept) {
    const fresh = [...list].filter(([name]) => !signals.has(name))
    for (const [name, it] of fresh) kept.set(name, it)
    return add(fresh.map(([name]) => name))
  }

  // ---- the whole way

  arrange()
  const { setOut, floorsOf } = beginnings(def, land, w.plane, goal)
  // What she can touch is worth a leap, unless it moves about.
  for (const it of land.things) {
    if ((!it.kind.use && !it.kind.touch) || spotsOf(it).length > 2) continue
    const i = middleOf(it)
    if (i >= 0 && airy[i]) goal[i] = 2
  }
  views.show(scene.stages[0].view)
  const starts = []
  const begins = []
  // Where there is no room for her.
  const blocked = []
  for (const place of [from, ...also].map(setOut)) {
    const at = seek.begin(place)
    if (!at) blocked.push(place)
    if (!at || at.known) continue
    starts.push(at.n)
    begins.push(place)
  }
  const loads = hauling(w, land, {
    scene,
    probe,
    missing: (i) => goal[i] === 1,
    walked: seek,
    late,
    patience: seconds / 15,
    spent,
    tally,
  })
  const mine = (it) => met.has(it.id)
  const carry = () =>
    add(
      loads.haul(
        land.things.filter((it) => loose(it) && met.has(it.id)),
        waiting(land),
        signals,
      ),
    )

  /** Goes on from a floor she did not get to, if there is one she can stand on. */
  function another() {
    if (!each) return false
    for (const n of def.rooms.keys()) {
      views.show(scene.stages[0].view)
      for (const place of floorsOf(n, (i) => got(i) || refused.has(i))) {
        const at = seek.begin(place)
        if (!at || at.known) {
          refused.add(indexAt(place.x, place.y - 1))
          continue
        }
        starts.push(at.n)
        begins.push(place)
        return true
      }
    }
    return false
  }
  const refused = new Set()
  const guess = () => trust(told.given, granted) || trust(told.brief, held)

  while (!late()) {
    seek.roam()
    if (!over && nodes.some((node) => node.turned)) {
      over = new Uint8Array(count)
      asked.clear()
      survey()
    }
    if (!handle() && !think() && !(!shut && carry())) {
      probe.calm()
      if (seek.insist()) continue
      if (!(!shut && guess())) {
        if (another()) continue
        break
      }
    }
    // Whatever moved or opened may lead on from places she has already been to.
    const { marks, opened } = arrange()
    const winds = seek.pushers.filter((it) => it.when !== undefined)
    if (winds.length) stages.cover(marks, winds.map(around))
    seek.wake(marks, opened)
    loads.wake(marks, opened)
  }
  // Trying things out has moved them about.
  if (handled.size) arrange()
  const { lost, back } = homeward(seek, { count, late })(starts)
  // Only now: the ways home take their time as well.
  const ranOut = late()
  // What there is no time for is left out, it is no reason to stop.
  const lucky = narrow(seek, { late, starts })
  if (ranOut && !partly)
    throw Error(
      def.id + ': ' + seconds + ' seconds were not enough to go everywhere, give it more (`seconds`)',
    )
  views.show(null)
  return {
    def,
    land,
    gear,
    starts: begins,
    blocked,
    nodes,
    links: seek.links,
    reached,
    overhead,
    over,
    brushed,
    goal,
    lost,
    back,
    // Leaps that lead on only from the last pixels of the ground: `{ from, to, behind }`.
    narrow: lucky,
    signals: [...signals],
    // Those among them that a thing only promises, and those that go off without her.
    granted,
    held,
    needs: told.needs,
    away: told.away,
    ways: [...seek.ways.values()],
    pages: views.hidden(),
    views: views.list,
    had: land.things.filter((it) => had.has(nameOf(it))),
    won: [...won],
    // What she never came to do: `{ deed, been, lacking }`.
    undone: deeds
      .filter((deed) => !done.has(deed))
      .map((deed) => ({ deed, been: been(deed.at), lacking: lacking(deed) })),
    loads: loads.carried,
    cutShort: loads.cutShort(),
    waits: waiting(land)
      .filter(mine)
      .filter(
        (it) => !loads.given.has(it) && ![it.sets, it.over].flat().some((name) => signals.has(name)),
      ),
    ranOut,
    missed: land.things.filter((it) => !it.fresh && !met.has(it.id) && !scenery(it)),
    rooms: roomsOf(def, land, got, goal),
    seconds: spent() - begun,
    steps: tally.steps,
  }
}

// Seconds of work so far. On a busy computer the clock on the wall goes on without it.
function spent() {
  const { user, system } = process.cpuUsage()
  return (user + system) / 1e6
}

// Wind and springs act on a stretch around them.
const around = (it) => ({
  left: it.x - it.w / 2 - 32,
  right: it.x + it.w / 2 + 32,
  top: it.y - it.h - 32,
  bottom: it.y + 32,
})

/**
 * Every room with how much of it she could stand, hang or swim in, and how much of that she reached,
 * and whether it is only sky she never came into.
 */
function roomsOf(def, land, got, goal) {
  const { owner } = land.sheet
  return def.rooms.map((room, n) => {
    let all = 0
    let been = 0
    for (let i = 0; i < owner.length; i++) {
      if (owner[i] !== n || !goal[i]) continue
      all++
      if (got(i)) been++
    }
    return { room, all, been, sky: !been && all > 0 && onlySky(land, n) }
  })
}

// Whether a room holds nothing but air. What she could stand on there is the roof of the room below it.
function onlySky(land, n) {
  const { cols, owner } = land.sheet
  const pages = [...land.pages.values()]
  const within = ({ homeX, homeY }) =>
    owner[(rowOf(homeY - 1) - land.row0) * cols + colOf(homeX) - land.col0] === n
  return (
    owner.every((one, i) => one !== n || pages.every((page) => page.bits[i] === air)) &&
    !land.things.some((it) => !scenery(it) && within(it))
  )
}

async function main() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      bench: { type: 'string' },
      change: { type: 'string', default: '{}' },
      each: { type: 'boolean' },
      found: { type: 'string', default: '' },
      from: { type: 'string' },
      gear: { type: 'string', default: '' },
      kept: { type: 'string', default: '{}' },
      on: { type: 'string', default: '' },
      picture: { type: 'string' },
      seconds: { type: 'string', default: '200' },
      shut: { type: 'boolean' },
    },
  })
  const list = (text) => text.split(',').filter(Boolean)
  const gear = gearIn(values.gear)
  const loaded = await load(values.bench ?? positionals[0], !!values.bench)
  const { def, source } = loaded
  const result = explore(def, {
    from: values.from,
    gear,
    found: list(values.found).map(savedAs),
    kept: JSON.parse(values.kept),
    change: JSON.parse(values.change),
    on: list(values.on),
    shut: values.shut,
    each: values.each,
    seconds: Number(values.seconds),
    partly: true,
  })
  const [shut] = result.blocked
  if (shut) throw Error(def.id + ': she cannot stand at ' + shut.x + ',' + shut.y)
  console.log(def.id + ' ' + report(result, source))
  if (values.picture) {
    const { planOf } = await import('./plan.mjs')
    planOf(def, { ...loaded, result }).save(values.picture)
    console.log('picture: ' + values.picture)
  }
}

if (started(import.meta)) await main()
