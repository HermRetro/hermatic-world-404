import assert from 'node:assert/strict'
import { test } from 'node:test'
import { slow } from '../helpers/slow.mjs'
import { brush } from '../../src/art/brush.js'
import { tint } from '../../src/lands/kit/paint/raster.js'
import { palette } from '../../src/explore/scenery/palettes.js'
import { facade } from '../../src/explore/life/houses.js'
import { walkInputs, jumpInputs } from '../../tools/walk-world.mjs'
import * as routes from '../../src/explore/routes.js'
import { checkpoint, restore } from '../../tools/atlas/walk-state.mjs'
import { wander, step, prompt, saveWalk, returnToPath, rate } from '../../src/explore/walk.js'
import { keeperAt, panelProgress, panelKey } from '../../src/explore/life/household.js'
import { soffit } from '../../src/explore/life/joinery.js'
import { heroSize } from '@hermretro/hermatic-engine/physics/collision'
import { dwellings, roomKey } from '../../src/explore/life/places.js'
import { chambers } from '../../src/explore/life/buried.js'
import { ways } from '../../src/explore/life/ways.js'
import { population } from '../../src/explore/life/people.js'
import { hearth } from '../../src/explore/life/wares.js'
import { fixtureOffset } from '../../src/explore/life/neighbours.js'
import { stopAt, rounds, offer, roadPerson } from '../../src/explore/life/actions.js'
import { pages } from '../../src/explore/life/journal.js'

const { districts, lake } = routes

function start(s, x, finds = [], floor = s.floor, extra = {}) {
  let save = JSON.stringify({
    id: s.id,
    x: x - s.left,
    foot: floor.id,
    trail: floor.trail,
    finds,
    ...extra,
  })
  return wander({
    getItem: () => save,
    setItem: (_, v) => {
      save = v
    },
  })
}
function ticks(g, n = rate, input = {}) {
  for (let i = 0; i < n; i++) step(g, input)
}
const use = (g) => step(g, { use: true })
const center = (w) => (w.left + w.right) / 2
function jump(g, w, to = center(w)) {
  const h = g.hero
  const gap = to - h.x
  if (Math.abs(gap) > 85) {
    const aim = gap > 0 ? Math.min(to - 72, h.ground.right - 9) : Math.max(to + 72, h.ground.left + 9)
    if (Math.abs(h.x - aim) > 10) walkInputs(g, aim)
  }
  jumpInputs(g, { from: h.ground, deck: w, end: to }, true)
}
function reload(g) {
  saveWalk(g)
  const next = wander(g.storage)
  assert.ok(next.hero.ground === g.hero.ground, g.trail + ' restored on ' + next.hero.ground?.id)
  assert.deepEqual(next.finds, g.finds)
  return next
}
function visit(p, finds = []) {
  const g = start(p.site, p.x, finds)
  assert.equal(prompt(g)?.name, p.name, p.id)
  assert.equal(use(g), 'enter')
  assert.ok(g.doorTime > 0)
  use(g)
  ticks(g)
  assert.ok(g.hero.ground === p.floors[0])
  return g
}
function travelStorey(g, p, i, up) {
  const run = p.levels[i]
  const start = up ? run.from : run.to
  const end = up ? run.to : run.from
  walkInputs(g, p.x + start)
  const floor = g.hero.ground
  assert.ok(floor === p.floors[up ? i : i + 1], p.name + ' unrequested climb')
  assert.equal(prompt(g)?.key, up ? 'W' : 'S', p.name + ' landing')
  const go = up ? { upTap: true } : { drop: true }
  step(g, go)
  ticks(g, 44)
  assert.ok(g.room.flight, p.name)
  const mid = restore(routes, JSON.parse(JSON.stringify(checkpoint(routes, g, {}))))
  assert.equal(mid.room.flight.f, g.room.flight.f)
  assert.ok(reload(g).hero.ground === floor)
  step(g, up ? { drop: true } : { upTap: true })
  ticks(g, 100)
  assert.ok(g.hero.ground === floor && !g.room.flight, p.name + ' reverse')
  step(g, go)
  ticks(g, 420)
  ticks(mid, 420)
  assert.ok(
    g.hero.ground === p.floors[up ? i + 1 : i] && mid.hero.ground === g.hero.ground,
    p.name + ' crossing',
  )
  assert.equal(g.hero.x, p.x + end)
  assert.ok(reload(g).hero.ground === g.hero.ground)
}
test('Every home, work area, keepsake and street exit can be visited on foot without jumping', () => {
  for (const p of dwellings) {
    const g = visit(p)
    assert.equal(p.doors.length, p.levels.length ? 2 : 1, p.name)
    walkInputs(g, p.x + p.station)
    assert.equal(use(g), 'model')
    const find = () => {
      if (p.screen) {
        const edge = p.screen[0]
        walkInputs(g, p.x + edge - Math.sign(edge) * 23)
        assert.equal(offer(g)?.kind, 'uncover', p.name)
        assert.equal(use(g), 'chime')
        ticks(g, 90)
        assert.ok(reload(g).finds.has('alcove-' + p.id))
      }
      walkInputs(g, p.x + p.findX)
      assert.equal(prompt(g)?.name, p.prize, p.name)
      use(g)
      assert.ok(reload(g).finds.has(roomKey(p)))
      assert.ok(pages(g).flat().includes(p.prize))
      assert.notEqual(offer(g)?.kind, 'take')
    }
    if (p.findFloor === p.floors[0]) find()
    for (let i = 0; i < p.levels.length; i++) {
      travelStorey(g, p, i, true)
      if (!i) {
        const side = reload(g)
        walkInputs(side, p.doors[1].x)
        step(side, { drop: true })
        ticks(side, 80)
        assert.ok(side.hero.ground === p.doors[1].floor, p.name + ' fell through gallery')
        assert.equal(use(side), 'leave', p.id)
        ticks(side)
        assert.ok(side.hero.ground === p.balcony)
        const again = reload(side)
        assert.equal(use(again), 'enter')
        ticks(again)
        assert.ok(again.hero.ground === p.doors[1].floor)
      }
      if (p.findFloor === g.hero.ground) find()
    }
    for (let i = p.levels.length - 1; i >= 0; i--) travelStorey(g, p, i, false)
    walkInputs(g, p.x)
    assert.equal(use(g), 'leave', p.name)
    assert.ok(g.hero.ground === p.site.floor)
    assert.equal(g.hero.x, p.x)
  }
})

test('Each exterior paints the sill, latch and full landing at the collision coordinates, day and night', (t) => {
  const page = slow()
  t.after(page.end)
  const b = brush(page.screen.getContext('2d'))
  for (const p of [...districts.values()].flatMap((s) => s.homes ?? []))
    for (const night of [false, true]) {
      const g = { night, finds: new Set() }
      page.copies.length = 0
      facade(b, g, p, 0)
      const [stamp, left, top] = page.copies[0]
      const at = (x, y) => stamp.pixels[(Math.round(y - p.y) - top) * stamp.width + x - p.x - left]
      const { rim, light } = palette(p.site, night)
      // Town galleries are continuous streets drawn separately across shops.
      const landings = p.town ? [] : [p.balcony, ...(p.stoop ?? [])]
      for (const w of landings) {
        for (let x = w.left; x <= w.right; x++) assert.equal(at(x, w.top), tint(rim), w.id + ' at ' + x)
      }
      for (const gate of p.doors) {
        assert.equal(at(gate.x, gate.altitude - 3), tint(light), p.name + ' sill')
        assert.equal(at(gate.x + 10, gate.altitude - 23), tint(light), p.name + ' latch')
      }
      g.finds.add('open-' + p.id)
      page.copies.length = 0
      facade(b, g, p, 4)
      assert.ok(page.copies[0][0] === stamp, p.name + ' reuses the static building')
    }
})

test('Street approaches keep to the road and the outside steps reach their own roof', () => {
  for (const p of dwellings) {
    for (const direction of [-1, 1]) {
      const g = start(p.site, p.x + direction * 115)
      walkInputs(g, p.x)
      assert.ok(g.hero.ground === p.site.floor, p.name + ' approach')
      assert.equal(prompt(g)?.name, p.name)
    }
    if (!p.stoop) continue
    const g = start(p.site, p.stoop[0].left - 22)
    for (const ledge of p.stoop) jump(g, ledge)
    jump(g, p.balcony, p.balcony.left + 13)
    const door = p.doors[1]
    walkInputs(g, door?.x ?? center(p.balcony))
    assert.ok(reload(g).hero.ground === p.balcony, p.name)
    if (door) {
      assert.equal(use(g), 'enter')
      ticks(g)
      assert.ok(g.hero.ground === door.floor, p.name)
      assert.equal(use(g), 'leave')
      ticks(g)
    } else assert.notEqual(prompt(g)?.name, p.name)
    step(g, { drop: true })
    ticks(g)
    assert.ok(g.hero.ground === p.site.floor, p.name + ' walk down')
  }
})

test('Saves on former shelves, accidental stair passes and jumps all stay on the intended storey', () => {
  for (const p of dwellings) {
    const previous = start(p.site, p.x, [], p.floors[0], { house: p.id, foot: p.id + '-99' })
    assert.ok(previous.hero.ground === p.floors[0], p.name + ' old loft fallback')
    for (const floor of p.floors) {
      const g = start(p.site, center(floor), [], floor, { house: p.id })
      step(g, { jump: true, held: true })
      let apex = g.hero.y
      for (let i = 0; i < 140; i++) {
        step(g, { held: true })
        apex = Math.min(apex, g.hero.y)
      }
      assert.ok(g.hero.ground === floor && apex < floor.top - 45, p.name + ' jump')
      const clearance = p.y - apex + heroSize.height
      for (let u = floor.left - p.x - heroSize.half; u <= floor.right - p.x + heroSize.half; u++) {
        assert.ok(-soffit(p, u) >= clearance + 12, p.name + ' headroom at ' + u)
      }
    }
    for (const l of p.levels.slice(0, 1)) {
      const g = visit(p)
      ticks(g, 340, l.from < 0 ? { left: true } : { right: true })
      assert.ok(!g.room.flight && g.hero.ground === p.floors[0])
      assert.ok(Math.abs(g.hero.x - p.x) > Math.abs(l.from), p.name)
    }
  }
})

test('Residents walk to a second workplace, pause for a visitor and respect reduced motion', () => {
  for (const p of dwellings) {
    const g = visit(p)
    const wait = 4 + Math.abs(p.keeper % 5) * 0.5
    const journey = Math.abs(p.errand - p.keeper) / 36
    const past = (t) => ticks(g, Math.round(t * rate))
    // Start at a known phase, independent of time spent walking through the door.
    g.room.workTime = 0
    past(wait + journey / 2)
    const middle = keeperAt(g, p)
    assert.ok(middle.motion && Math.abs(middle.x - (p.errand + p.keeper) / 2) < 12, p.name)
    past(journey / 2 + 0.1)
    assert.equal(keeperAt(g, p).x, p.errand, p.name)
    walkInputs(g, p.x + p.errand)
    assert.equal(offer(g)?.kind, 'talk', p.name)
    assert.equal(use(g), 'talk')
    assert.equal(g.speech.at, p.x + p.errand)
    ticks(g, rate * 5)
    assert.equal(keeperAt(g, p).x, p.errand)
    walkInputs(g, p.x)
    past(3 + journey)
    assert.equal(keeperAt(g, p).x, p.keeper, p.name)
    g.reduced = true
    const held = g.room.workTime
    ticks(g, rate * 7)
    assert.equal(g.room.workTime, held)
  }
})

test('Closed screens stop walking and old saves, then open in place and stay open on return', () => {
  for (const p of dwellings.filter((p) => p.screen)) {
    const [edge, kind] = p.screen
    const side = Math.sign(edge)
    const stop = p.x + edge - side * 12
    const load = (finds) => start(p.site, p.x + p.findX, finds, p.findFloor, { house: p.id })
    const g = load([])
    assert.equal(g.hero.x, stop, p.name)
    ticks(g, 80, side > 0 ? { right: true } : { left: true })
    assert.equal(g.hero.x, stop, p.name)
    assert.ok(!g.finds.has(roomKey(p)))
    assert.equal(offer(g)?.kind, ['silk', 'reeds'].includes(kind) ? 'uncover' : undefined, p.name)
    const active = load(['open-' + p.id])
    assert.equal(use(active), 'chime', p.name)
    assert.ok(active.finds.has(panelKey(p)))
    ticks(active, 24)
    assert.ok(panelProgress(active, p) > 0 && panelProgress(active, p) < 1)
    ticks(active, 90)
    assert.equal(panelProgress(active, p), 1)
    walkInputs(active, p.x + p.findX)
    const back = reload(active)
    assert.equal(offer(back)?.kind, 'take', p.name)
    assert.equal(panelProgress(back, p), 1)
    assert.equal(load([roomKey(p)]).hero.x, p.x + p.findX)
    const reduced = load(['open-' + p.id])
    reduced.reduced = true
    use(reduced)
    assert.equal(panelProgress(reduced, p), 1)
  }
})

function descend(g) {
  for (let i = 0; i < 6 && g.hero.ground !== g.room.place.cave.bed; i++) {
    step(g, { drop: true })
    ticks(g, 150)
  }
  assert.ok(
    g.hero.ground === g.room.place.cave.bed,
    g.trail + ' could not descend from ' + g.hero.ground?.id,
  )
}
test('Wildlife ranges clear both the hearth and the people along a full patrol', () => {
  for (const s of districts.values()) {
    const ranges = population(s)
    function clear(x, who, floor = s.floor) {
      for (const r of ranges)
        assert.ok(
          r.ground !== floor || x < r.left - 16 || x > r.right + 16,
          s.id + ' ' + r.kind + ' at ' + r.home + ' crosses ' + who,
        )
    }
    for (const p of s.homes ?? []) for (const d of p.doors) clear(d.x, p.name, d.road)
    for (const r of s.locals) for (let x = r.start; x <= r.end; x++) clear(x, r.who, r.ground)
    for (const scene of stopAt(s)) {
      const [at, kind, person] = scene
      if (kind === 'camp') clear(s.left + at + fixtureOffset(person) + hearth, 'hearth')
      if (!person) continue
      const hero = { x: s.left - 100, y: 0 }
      for (let time = 0; time < 16; time += 0.1) clear(roadPerson({ time, hero }, s, scene).x, person)
    }
  }
})

test('Atlas rewind keeps the shop and passage on the original terrain', () => {
  const p = chambers.find((c) => c.clue === 'down').home
  const g = visit(p)
  const back = () => restore(routes, JSON.parse(JSON.stringify(checkpoint(routes, g, {}))))
  assert.ok(back().room.place === p)
  walkInputs(g, p.hatch)
  descend(g)
  const restored = back()
  assert.ok(restored.room.lower === p.cave && restored.hero.ground === p.cave.bed)
})

test('All ten vaults open by their own rule. Every stamp can be collected and every shaft climbed out', () => {
  for (const c of chambers) {
    const p = c.home
    const locked = visit(p)
    walkInputs(locked, p.hatch)
    if (c.clue !== 'down') {
      step(locked, { drop: true })
      ticks(locked)
      assert.ok(locked.hero.ground === p.floors[0], c.id + ' opened early')
    }
    const g = visit(p, ['prism', 'bell', 'belfry', 'postmark'])
    if (['graphite', 'light', 'seed', 'ticking'].includes(c.clue)) {
      walkInputs(g, p.x + p.station)
      assert.equal(use(g), 'model')
    }
    g.night = true
    if (['light', 'prism'].includes(c.clue)) {
      walkInputs(g, p.hatch - c.dir * 66)
      step(g, { slot: 2 })
    }
    walkInputs(g, p.hatch)
    if (['ticking', 'bell', 'choir'].includes(c.clue)) step(g, { slot: 1 })
    if (c.clue !== 'down') assert.ok(g.finds.has(c.open), c.id + ' stayed locked')
    descend(g)
    assert.ok(g.finds.has(c.open))
    const tunnel = reload(g)
    walkInputs(g, center(c.islands[0]))
    for (const w of c.islands) {
      jump(g, w)
      if (w === c.altar) break
    }
    assert.equal(prompt(g)?.name, 'Recover the stamp', p.id)
    assert.equal(use(g), 'chime')
    const found = reload(g)
    assert.ok(found.finds.has(c.mark))
    returnToPath(found)
    assert.ok(found.room.lower === c)
    for (const [i, house] of c.houses.entries()) {
      const journey = reload(tunnel)
      // The bakery and the tackle shop share the whole bread run.
      walkInputs(journey, house.hatch)
      for (const w of c.ledges.slice(i * 4, i * 4 + 4).reverse()) jump(journey, w)
      jump(journey, house.floors[0], house.hatch)
      assert.ok(journey.room.place === house && !journey.room.lower)
      walkInputs(journey, house.x)
      assert.equal(use(journey), 'leave')
      assert.equal(journey.hero.x, house.x)
    }
  }
})
test('Hidden outdoor paths stay intangible until discovered. Each can then be traversed by ordinary jumps', () => {
  for (const w of ways) {
    const s = w.site
    const g = start(s, w.signal, ['prism', ...chambers.map((c) => c.mark)])
    const f = w.steps[0]
    const floor =
      s.id === 'crystal-caverns' ? s.walks.find((a) => a.trail === 'Magnetic Shelf') : s.floor
    const x = floor === s.floor ? center(f) : s.left + 2760
    const before = start(s, x, [], floor)
    step(before, { jump: true, held: true })
    ticks(before, 140, { held: true })
    assert.ok(before.hero.ground === floor, s.id + ' invisible landing')
    use(g)
    if (s.id === 'still') {
      assert.ok(!g.finds.has(w.key))
      step(g, { slot: 2 })
    }
    assert.ok(g.finds.has(w.key), s.id + ' trigger not found')
    const follow = start(s, x, [...reload(g).finds], floor)
    for (const r of w.steps) {
      jump(follow, r)
      if (r === w.goal) {
        walkInputs(follow, center(r))
        assert.equal(prompt(follow)?.name, w.prize)
        use(follow)
        assert.ok(reload(follow).finds.has(w.mark))
      }
    }
  }
})
test('Residents and deliveries on both sides of the threshold are within reach', () => {
  for (const s of districts.values()) {
    for (const [at, kind, person] of stopAt(s)) {
      if (!person) continue
      const g = start(s, s.left + at)
      g.reduced = true
      assert.equal(offer(g)?.person, person, s.id + ' ' + kind + ' ' + at)
      assert.ok(use(g), s.id + ' ' + at)
      ticks(g, 42)
      reload(g)
    }
  }
  let letter = start(lake, 6838)
  assert.equal(use(letter), 'mail')
  for (const [, id, , name] of rounds) {
    assert.ok(letter.finds.has(id))
    const p = dwellings.find((h) => h.name === name)
    letter = visit(p, [...letter.finds])
    walkInputs(letter, p.x + p.station)
    assert.equal(prompt(letter)?.name, 'Deliver letter')
    assert.equal(use(letter), 'mail')
  }
  assert.ok(reload(letter).finds.has('nightpost'))
})
test('A real bite, the handcar, ring toss and field journal respond to the player', () => {
  const fish = start(lake, 1146)
  use(fish)
  use(fish)
  assert.ok(!fish.finds.has('catch'))
  use(fish)
  ticks(fish, Math.ceil((fish.activity.bite - fish.time) * rate))
  assert.equal(use(fish), 'chime')
  assert.ok(fish.finds.has('catch'))
  const s = districts.get('mines')
  const g = start(s, s.left + 1829)
  use(g)
  ticks(g, 180)
  assert.ok(g.hero.x > s.left + 1840 && g.hero.x < s.left + 2008)
  use(g)
  assert.ok(!g.activity)
  const midway = start(lake, 3325, ['sluices'], lake.fair.quay)
  assert.equal(prompt(midway)?.name, 'Ring toss')
  use(midway)
  ticks(midway, 83)
  assert.equal(use(midway), 'chime')
  const book = reload(midway)
  step(book, { journal: true })
  const t = book.time
  ticks(book, 48, { right: true })
  assert.equal(book.time, t)
  assert.ok(pages(book).flat().includes('Brass ring'))
  use(book)
  assert.equal(book.page, null)
})
test('The restored high current carries the kite from either tower to the Air Post', () => {
  for (const left of [true, false]) {
    const site = left ? districts.get('twilight-ruins') : lake
    const g = start(
      site,
      left ? site.left + 1186 : 4156,
      ['signal', 'kite', 'belfry'],
      left ? site.platforms.find((w) => w.id === 'lantern-deck') : site.floor,
    )
    step(g, { slot: 3 })
    ticks(g, 490, { holdTool: true })
    assert.ok(g.hero.y < -508)
    for (let i = 0; i < 3200 && Math.abs(g.hero.x - 6260) > 14; i++)
      step(g, { holdTool: true, left, right: !left })
    ticks(g, 170)
    assert.equal(g.hero.ground?.id, 'post-deck')
    assert.equal(use(g), 'mail')
    assert.ok(reload(g).finds.has('flight'))
  }
})
test('The fair can be drained, relit from the ticket scaffolding and left on foot', () => {
  const g = start(lake, 2294, ['bell'])
  step(g, { drop: true })
  ticks(g)
  assert.ok(g.hero.ground === lake.fair.landing)
  assert.equal(step(g, { slot: 1 }), 'sluices')
  ticks(g, 660)
  walkInputs(g, 2424)
  ticks(g, 162, { right: true })
  ticks(g, 215)
  assert.equal(g.trail, 'Lost Fairground')
  const floor = start(lake, 2910, ['bell', 'sluices'], lake.fair.floor)
  assert.equal(use(floor), 'prism')
  walkInputs(floor, 2985)
  for (const [id, x] of [
    ['counter', 3050],
    ['ticket-sill', 3126],
    ['ticket-roof', 3062],
    ['pier-cap', 3133],
    ['awning-east', 3064],
    ['lantern', 2972],
  ])
    jumpInputs(
      floor,
      { from: floor.hero.ground, deck: lake.platforms.find((w) => w.id === id), end: x },
      true,
    )
  assert.equal(step(floor, { slot: 2 }), 'carousel')
  assert.ok(reload(floor).finds.has('carousel'))
  const returner = start(lake, 1979, ['bell'], lake.fair.landing)
  for (const [id, x] of [
    ['elbow', 2023],
    ['flange', 2098],
    ['spout', 2171],
    [lake.id, 2230],
  ])
    jumpInputs(
      returner,
      {
        from: returner.hero.ground,
        deck: lake.platforms.find((w) => w.id === id) ?? lake.floor,
        end: x,
      },
      true,
    )
  assert.ok(returner.hero.ground === lake.floor)
})

test('The street tools open the belfry updraft, then the lantern can send the signal', () => {
  const bell = start(lake, 853)
  assert.equal(use(bell), 'bell')
  const kite = start(lake, 3895, [...bell.finds])
  assert.equal(use(kite), 'kite')
  const ruins = districts.get('twilight-ruins')
  const g = start(
    ruins,
    ruins.left + 1186,
    [...kite.finds, 'prism'],
    ruins.walks.find((w) => w.trail === 'Bell Tower'),
  )
  assert.equal(step(g, { slot: 1 }), 'belfry')
  step(g, { slot: 3 })
  ticks(g, 460, { holdTool: true })
  assert.ok(g.hero.y < -360)
  ticks(g, 6, { left: true })
  ticks(g, 114)
  assert.equal(g.hero.ground?.id, 'lantern-deck')
  assert.equal(step(g, { slot: 2 }), 'signal')
  assert.ok(reload(g).finds.has('signal'))
})

test('Every workshop has reachable walls and room for its own job, keeper and hatch', () => {
  const jobs = new Set()
  for (const p of dwellings) {
    const g = visit(p)
    assert.ok(
      p.floors.every((w) => w.left >= p.left && w.right <= p.right),
      p.name + ' overhang',
    )
    if (p.cave) assert.ok(p.hatch - 33 >= p.left && p.hatch + 33 <= p.right, p.name + ' hatch')
    walkInputs(g, p.x + p.keeper)
    assert.equal(offer(g).kind, 'talk', p.name)
    assert.equal(use(g), 'talk', p.name)
    assert.equal(g.speech.at, p.x + p.keeper)
    assert.ok(g.speech.text)
    walkInputs(g, p.x + p.station)
    const job = offer(g)
    assert.equal(job.kind, 'help', p.name)
    assert.ok(!jobs.has(job.name), p.name + ' repeats ' + job.name)
    jobs.add(job.name)
    assert.equal(use(g), 'model', p.name)
    assert.equal(g.activity.at, p.x + p.station)
    assert.equal(g.speech.at, p.x + p.station)
    assert.ok(reload(g).finds.has('open-' + p.id))
  }
})
