import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts } from '../../src/explore/routes.js'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { wander, step, saveWalk, prompt } from '../../src/explore/walk.js'
import { workerPosition } from '../../src/explore/towns/streets.js'
import { offer } from '../../src/explore/life/actions.js'
import { mementos } from '../../src/explore/towns/keepers.js'
import { pages } from '../../src/explore/life/journal.js'
import { terrain } from '../../src/explore/terrain.js'
import { slow } from '../../tests/helpers/slow.mjs'
import { palette } from '../../src/explore/scenery/palettes.js'
import { tint } from '../../src/lands/kit/paint/raster.js'

const sites = [...districts.values()].filter((s) => s.town)
function start(s, x, w = s.floor, finds = []) {
  let data = JSON.stringify({ id: s.id, x: x - s.left, foot: w.id, trail: w.trail, finds })
  return wander({
    getItem: () => data,
    setItem: (_, value) => {
      data = value
    },
  })
}
function reload(g) {
  saveWalk(g)
  const next = wander(g.storage)
  assert.ok(next.hero.ground === g.hero.ground, g.hero.ground.id + ' became ' + next.hero.ground.id)
  assert.deepEqual(next.finds, g.finds)
  return next
}
function wait(g, n = 96) {
  for (let j = 0; j < n; j++) step(g, {})
}
function door(g, p, enter) {
  assert.equal(prompt(g)?.name, enter ? p.name : 'Go outside', p.name)
  const y = g.hero.y
  assert.equal(step(g, { use: true }), enter ? 'enter' : 'leave')
  assert.equal(g.hero.y, y)
  wait(g)
  reload(g)
}
function climb(g, p, up) {
  const l = p.levels[0]
  walkInputs(g, p.x + (up ? l.from : l.to))
  step(g, up ? { upTap: true } : { drop: true })
  assert.ok(g.room.flight, p.name)
  wait(g, 570)
  assert.ok(g.hero.ground === p.floors[Number(up)], p.name)
  reload(g)
}
function street(g, p) {
  door(g, p, true)
  climb(g, p, true)
  walkInputs(g, p.doors[1].x)
  door(g, p, false)
  assert.ok(g.hero.ground === p.street)
}
for (const s of sites) {
  const t = s.town
  test(s.name + ' • both doors meet a real street, stairs reverse and the main route stays open', () => {
    for (const p of t.houses) {
      const g = start(s, p.x)
      street(g, p)
      door(g, p, true)
      climb(g, p, false)
      walkInputs(g, p.x)
      door(g, p, false)
      assert.ok(g.hero.ground === s.floor)
      const y = g.hero.y
      step(g, { jump: true })
      wait(g, 110)
      assert.equal(g.hero.y, y)
    }
  })
  test(s.name + ' • solid headroom, saved upper walks and closed routes', () => {
    for (const w of t.decks) {
      for (const other of s.path.geometry) {
        if (w === other) continue
        for (let x = Math.max(w.left, other.left); x < Math.min(w.right, other.right); x += 2) {
          assert.ok(Math.abs(w.surface(x) - other.surface(x)) >= 42, w.trail + ' / ' + other.id)
        }
      }
      const x = (w.left + w.right) / 2
      if (w.secret) assert.ok(start(s, x, w).hero.ground !== w)
      const g = start(s, x, w, [t.gate])
      assert.ok(g.hero.ground === w, w.id)
      reload(g)
      step(g, { drop: true })
      wait(g, 200)
      assert.ok(g.hero.ground && g.hero.ground !== w, w.id)
    }
  })
}

// Only the starting step is staged. Cross the house, any freight cage
// and all intervening roofs with the ordinary movement controller.
const walks = {
  'sunset-lake': ['sail', [3340, 'Lookout', 3340]],
  'whispering-pines': ['charcoal', [891, 'Split Cedar', 959], [1141, 'Crow’s Nest', 1141]],
  harbour: ['hangar', [1323, 'Ballast', 1354]],
  clockwork: ['winder', [1054, 'Hour Hand']],
  burrows: ['pit', [1092, 'Spore Row'], [1010, 'Old Taproot', 947], [947, 'Honey Shelf', 947]],
  amber: ['wool', [1198, 'Stile', 1248], [1281, 'Pear Bough', 1330]],
  drowned: ['belfry', [984, 'Roof Garden', 984]],
  seam: ['fold', [883, 'Fold', 935]],
}
for (const s of sites.filter((s) => !s.town.extension))
  test(s.name + ' • trace the live route to the mechanism and return to the hidden room', () => {
    const t = s.town
    const [key, ...route] = walks[s.id]
    const home = t.houses.find((p) => p.plan === key)
    const g = start(s, home.x)
    street(g, home)
    for (const [x, name, end] of route) {
      walkInputs(g, t.left + x)
      const deck = t.decks.find((w) => w.trail === name)
      if (end) jumpInputs(g, { from: g.hero.ground, deck, end: t.left + end }, true)
      else {
        assert.equal(step(g, { upTap: true }), 'winch')
        wait(g, 500)
      }
      assert.ok(g.hero.ground === deck, name)
    }
    walkInputs(g, t.device.x)
    assert.equal(prompt(g)?.name, t.device.name)
    assert.equal(step(g, { use: true }), 'chime')
    assert.ok(reload(g).finds.has(t.gate))
    for (let i = 0; i < 9 && g.hero.ground !== s.floor; i++) {
      if (g.trail === 'Sailmakers’ Row') walkInputs(g, 3201)
      step(g, { drop: true })
      wait(g, 160)
    }
    assert.ok(g.hero.ground === s.floor, g.hero.ground?.id)
    const h = t.houses.find((p) => p.memory)
    walkInputs(g, h.x)
    door(g, h, true)
    walkInputs(g, h.x + h.side * 335)
    assert.equal(prompt(g)?.name, h.memory[0])
    assert.equal(step(g, { use: true }), 'chime')
    assert.ok(pages(reload(g)).flat().includes(mementos[s.id]))
    walkInputs(g, h.x)
    door(g, h, false)
  })

test('Workers on balconies stop in place. A player below cannot talk through the planks', () => {
  const visitors = new Set()
  for (const s of districts.values())
    for (const r of s.locals) {
      const g = start(s, r.start, r.ground)
      g.hero.x = s.left - 800
      for (let i = 0; i < 240; i++) {
        g.time = i / 6
        const actor = workerPosition(g, r)
        assert.ok(actor.x >= actor.ground.left && actor.x <= actor.ground.right, r.key)
        if (actor.ground !== r.ground) {
          assert.ok(r.destination)
          visitors.add(r.key)
        }
      }
      const x = r.start + 32
      g.time = 32 / (r.holds ? 35 : 27)
      g.waiting = { [r.key]: Math.abs(r.start) % 7 }
      g.hero.x = x
      g.hero.ground = r.ground
      g.hero.y = r.ground.surface(x)
      const pos = workerPosition(g, r)
      assert.equal(offer(g)?.key, r.key, r.key)
      wait(g, 60)
      assert.equal(workerPosition(g, r).x, pos.x, r.key)
      if (r.ground !== s.floor) {
        g.hero.ground = s.floor
        assert.notEqual(offer(g)?.key, r.key, r.key)
      }
    }
  for (const s of sites)
    for (const r of s.locals) if (r.destination) assert.ok(visitors.has(r.key), r.key)
})

test('A nearby sound, a directed beam and a gust can restore their own streets from a distance', () => {
  for (const [id, tool, slot, name, x] of [
    ['drowned', 'bell', 1, 'Salt Court', 950],
    ['clockwork', 'prism', 2, 'Hour Hand', 966],
    ['harbour', 'kite', 3, 'Bow Sprit', 1418],
  ]) {
    const s = districts.get(id),
      t = s.town
    const w = t.decks.find((w) => w.trail === name)
    const g = start(s, t.left + x, w, [tool])
    assert.equal(prompt(g)?.name, undefined)
    if (tool === 'prism') {
      g.hero.dir = 1
      assert.equal(step(g, { slot }), 'shine')
      assert.ok(!g.finds.has(t.gate))
      g.hero.dir = -1
    }
    assert.equal(step(g, { slot }), 'chime', id)
    assert.ok(reload(g).finds.has(t.gate))
    assert.ok(!g.finds.has(t.record))
    const home = t.houses.find((p) => p.memory)
    const inside = start(s, home.x, s.floor, [tool])
    door(inside, home, true)
    step(inside, { slot })
    assert.ok(!inside.finds.has(t.gate))
  }
})

test('Every closed workroom stops the player at the partition, and either door remains usable', () => {
  for (const s of sites) {
    const p = s.town.houses.find((h) => h.memory)
    if (!p) continue
    const g = start(s, p.x)
    door(g, p, true)
    for (let i = 0; i < 265; i++) step(g, { left: p.side < 0, right: p.side > 0 })
    assert.ok((g.hero.x - p.x) * p.side <= 236, p.name)
    assert.ok((g.hero.x - p.x) * p.side > 210, p.name)
    assert.notEqual(offer(g)?.kind, 'record')
    const back = reload(g)
    walkInputs(back, p.x)
    door(back, p, false)
  }
})

test('The steps out of a lower street survive the final terrain cutaway', (t) => {
  const view = slow()
  t.after(view.end)
  const ctx = view.screen.getContext('2d')
  for (const s of districts.values()) {
    const w = s.town?.below
    if (!w) continue
    const flight = s.steps.find((f) => f.gallery === w)
    const image = terrain()
    view.copies.length = 0
    image.paint(ctx, s.path, w.left, 0, w.right - w.left, false, 0)
    const tiles = view.copies.filter(([canvas]) => canvas.pixels)
    const p = palette(s, false)
    const lit = [tint(p.rim), tint(p.light)]
    for (const step of flight.steps) {
      for (let x = step.left; x <= step.right; x++) {
        const [tile, ox, oy] = tiles.find(([image, left]) => {
          const u = x - w.left - left
          return u >= 0 && u < image.width
        })
        const at = x - w.left - ox + (Math.round(step.surface(x)) - oy) * tile.width
        assert.ok(lit.includes(tile.pixels[at]), w.trail + ' at ' + (x - s.left))
      }
    }
  }
})

// A new balcony can look close enough to jump to and still be a pixel
// out of reach. Seed the search with working doors, then actually jump
// from the reachable edges. Only the new launch positions are staged.
function jumpFrom(s, from, deck, finds) {
  if (from.right < deck.left - 105 || from.left > deck.right + 105) return false
  for (let end = deck.left + 14; end <= deck.right - 10; end += 12) {
    const x = Math.max(from.left + 9, Math.min(from.right - 9, end))
    if (Math.abs(end - x) > 105 || Math.abs(deck.surface(end) - from.surface(x)) > 62) continue
    const g = start(s, x, from, finds)
    if (g.hero.ground !== from) continue
    try {
      jumpInputs(g, { from, deck, end }, true)
      return true
    } catch (error) {
      if (!error.message.includes(' missed ')) throw error
    }
  }
  return false
}
test('Each town landing is reachable from the road, an upstairs door, a winch or another landing', () => {
  for (const s of sites) {
    const t = s.town
    const reached = new Set([
      s.floor,
      ...(s.homes ?? []).map((p) => p.balcony),
      ...s.obstacles.flatMap((o) => o.pieces),
    ])
    const finds = []
    let size
    do {
      size = reached.size
      if (reached.has(t.device.ground) && !finds.length) finds.push(t.gate)
      for (const w of t.decks) {
        if (reached.has(w) || (w.secret && !finds.includes(w.secret))) continue
        const stop = s.stops.find((a) => a.to.ground === w && reached.has(a.ground))
        if (stop) {
          const g = start(s, stop.x, stop.ground)
          assert.equal(step(g, { use: true }), 'winch')
          wait(g, 500)
          assert.ok(g.hero.ground === w, w.id)
          reached.add(w)
        } else if ([...reached].some((from) => jumpFrom(s, from, w, finds))) reached.add(w)
      }
    } while (size !== reached.size)
    assert.deepEqual(
      t.decks.filter((w) => !reached.has(w)).map((w) => w.trail),
      [],
      s.name,
    )
  }
})

const outskirts = sites.filter((s) => s.town.extension)
test('Each far route has a reachable switch, a separate find and a permanent journal entry', () => {
  for (const s of outskirts) {
    const t = s.town,
      d = t.device
    const [at, name] = t.extension.prize
    const x = t.left + at
    assert.ok(x >= d.bridge.left + 10 && x <= d.bridge.right - 10, s.id)
    const g = start(s, d.x, d.ground)
    assert.equal(offer(g)?.kind, 'restore', s.id)
    assert.equal(step(g, { use: true }), 'chime', s.id)
    assert.ok(reload(g).finds.has(t.gate), s.id)
    assert.ok(!g.finds.has(t.record), s.id)
    // Begin on the switch and leave it under normal movement. The three
    // returns below have a second landing between the switch and its reward.
    const turn = { blank: 'Second Draft', observatory: 'Eclipse', overflow: 'Tail Race' }[s.id]
    const route = turn ? [t.decks.find((w) => w.trail === turn), d.bridge] : [d.bridge]
    for (const deck of route) {
      const from = g.hero.ground
      const direction = Math.sign(deck.left + deck.right - (from.left + from.right))
      const edge = direction < 0 ? from.left + 12 : from.right - 12
      const end = Math.max(deck.left + 21, Math.min(deck.right - 21, edge))
      walkInputs(g, edge)
      jumpInputs(g, { deck, from, end }, true)
    }
    walkInputs(g, x)
    const reached = reload(g)
    assert.equal(offer(reached)?.kind, 'record', s.id)
    assert.equal(step(reached, { use: true }), 'chime', s.id)
    const after = reload(reached)
    assert.ok(pages(after).flat().includes(name), s.id)
    assert.equal(offer(after), undefined, s.id)
    step(after, { drop: true })
    wait(after, 220)
    assert.ok(after.hero.ground && after.hero.ground !== d.bridge, s.id)
  }
})

test('Watching, ringing, focusing and flying also restore the relevant trails', () => {
  for (const s of outskirts) {
    const t = s.town,
      d = t.device
    const slot = ['still', 'chime', 'focus', 'wind'].indexOf(d.kind)
    if (slot < 0) continue
    const x = d.x + (d.x - d.ground.left > 35 ? -21 : 21)
    const g = start(s, x, d.ground, ['bell', 'prism', 'kite'])
    g.hero.dir = Math.sign(d.x - x)
    if (slot) assert.equal(step(g, { slot }), 'chime', s.id)
    else {
      wait(g, 55)
      assert.ok(!g.finds.has(t.gate))
      wait(g, 130)
    }
    assert.ok(reload(g).finds.has(t.gate), s.id)
    assert.ok(!g.finds.has(t.record), s.id)
  }
})
