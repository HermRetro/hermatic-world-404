import assert from 'node:assert/strict'
import { test } from 'node:test'
import { crossings, districts, lake, roads, spawn, width } from '../../src/explore/routes.js'
import {
  contact,
  rate,
  rideSeconds,
  returnToPath,
  saveWalk,
  startOver,
  step,
  upward,
  wander,
} from '../../src/explore/walk.js'
import { regions } from '../../src/trails/regions/index.js'
import { places } from '../../src/lands/places.js'
import { routes } from '../../src/frontier/routes.js'
import { circuit, climbInputs, jumpInputs, walkInputs } from '../../tools/walk-world.mjs'

function ticks(g, n, input = {}) {
  for (let frame = 0; frame < n; frame++) step(g, input)
}

function memory(entries = []) {
  const store = new Map(entries)
  return {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => store.delete(k),
  }
}

const name = (s) => s.site.name + ' ' + s.x + ' ' + s.name
function go(g, x) {
  let last = g.hero.ground
  walkInputs(g, x, ({ hero: h, site }) => {
    if (h.ground) {
      assert.ok(Math.abs(h.y - h.ground.surface(h.x)) < 0.001)
      last = h.ground
    } else {
      // A long fall from a wall or its neighbouring step can carry
      // beyond the wall. Leaving a continuous road still requires a jump.
      assert.ok(
        last?.material ||
          last?.id === 'step' ||
          site.obstacles.some((o) => h.x > o.left - 120 && h.x < o.right + 120),
        'the approach lost its floor at ' + h.x,
      )
    }
  })
  assert.ok(g.hero.ground)
  assert.ok(Math.abs(g.hero.x - x) < 5, 'stopped at ' + g.hero.x + ' on the way to ' + x)
}

function cross(g, from, explicit = true) {
  assert.equal(contact(g)?.x, from.x, name(from))
  assert.equal(contact(g)?.ground.id, from.ground.id)
  step(
    g,
    explicit || (from.vista && !upward(from))
      ? { use: true }
      : upward(from)
        ? { upTap: true }
        : { drop: true },
  )
  assert.equal(g.trip?.from.kind, from.kind, name(from))
  ticks(g, rate * ((rideSeconds[from.kind] ?? 5) + 1))
  assert.ok(!g.trip, name(from))
  assert.equal(g.site.id, from.to.site.id)
  assert.equal(g.hero.ground.id, from.to.ground.id)
  assert.ok(Math.abs(g.hero.x - from.to.x) < 0.001)
  assert.ok(Math.abs(g.hero.y - from.to.ground.surface(g.hero.x)) < 0.001)
  assert.equal(contact(g)?.name, from.to.name)
}

test('The original regions, lands and shores and both new districts have terrain and a way out', () => {
  const all = [...regions, ...places, ...routes, { id: 'frames' }, { id: 'rainwell' }]
  assert.deepEqual([...districts.keys()].sort(), all.map((s) => s.id).sort())
  for (const path of roads) {
    let previous
    for (const s of path.sites) {
      const panels = s === lake ? 4 : s.hall ? 3 : 2
      assert.equal(s.floor.right - s.floor.left, panels * width + (s.town?.extra ?? 0))
      if (previous) assert.equal(s.floor.surface(s.left), previous.floor.surface(previous.right), s.id)
      previous = s
      for (const a of s.stops) {
        assert.equal(a.y, a.ground.surface(a.x), name(a))
        assert.equal(a.to.to === a, true)
        const neighbors = s.stops.filter((b) => b.ground === a.ground && Math.abs(b.x - a.x) < 69)
        assert.equal(neighbors.length, 1, name(a))
      }
    }
  }
})

test('An uninterrupted journey from a fresh lake jumps the walls, tries every crossing both ways and comes home', () => {
  const g = wander(memory())
  const taken = circuit(
    (x) => go(g, x),
    (s, use) => cross(g, s, use),
    (r) => {
      assert.equal(contact(g)?.name, r.top.site.name)
      climbInputs(g, r, true, true)
      assert.equal(contact(g)?.name, r.bottom.site.name)
      climbInputs(g, r, false)
      assert.equal(contact(g)?.name, r.top.site.name)
    },
    (a, entering) => jumpInputs(g, a, entering),
  )
  assert.equal(g.site.id, lake.id)
  assert.equal(taken, crossings.length * 2)
  assert.equal(g.seen.size, districts.size)
  assert.ok(Math.abs(g.hero.x - spawn) < 6)
})

function walkAt(s) {
  return wander(
    memory([
      [
        'hermretro.world404.walk.v1',
        JSON.stringify({ id: s.site.id, x: s.x - s.site.left, trail: s.ground.trail }),
      ],
    ]),
  )
}

test('A wrong direction, movement past a contact and a jump over it never start a ride', () => {
  for (const s of crossings.flat()) {
    const wrong = walkAt(s)
    step(wrong, upward(s) ? { drop: true } : { upTap: true })
    assert.ok(!wrong.trip, name(s))
    if (wrong.hero.dropping) {
      ticks(wrong, rate, { down: true })
      assert.ok(wrong.hero.ground && wrong.hero.ground !== s.ground)
    }
    const g = walkAt(s)
    step(g, { jump: true, held: true })
    step(g, { use: true, held: true })
    assert.ok(!g.trip, name(s))
    assert.ok(!contact(g), name(s))
    ticks(g, rate, { held: true })
    assert.equal(g.hero.ground.id, s.ground.id)
    ticks(g, rate, { right: true, up: true, down: true, holdUse: true })
    assert.ok(!g.trip, name(s))
  }
})

test('Interruption, reset and saving during travel always leave solid ground and a return route', () => {
  for (const s of crossings.flat()) {
    const g = walkAt(s)
    step(g, { use: true })
    ticks(g, 16)
    saveWalk(g)
    const again = wander(g.storage)
    assert.equal(contact(again)?.name, s.name)
    returnToPath(g)
    assert.equal(contact(g)?.name, s.name)
    g.reduced = true
    cross(g, s)
    const restored = wander(g.storage)
    assert.equal(restored.site.id, s.to.site.id)
    assert.equal(contact(restored)?.name, s.to.name)
    cross(restored, s.to)
  }
})

test('Walking and starting over never change a campfire journal, its inventory or its notes', () => {
  const older = 'hermretro.world404.camp.v2'
  const kept = JSON.stringify({ carts: ['tide'], fires: ['main:0'], country: { found: ['home:gold'] } })
  const store = memory([[older, kept]])
  const g = wander(store)
  assert.equal(g.started, false)
  go(g, 970)
  g.night = true
  saveWalk(g)
  const copy = wander(store)
  assert.equal(copy.hero.x, g.hero.x)
  assert.equal(copy.night, true)
  assert.equal(startOver(copy).started, false)
  assert.equal(wander(store).hero.x, spawn)
  assert.equal(store.getItem(older), kept)
  const denied = () => {
    throw Error('offline')
  }
  const blocked = wander({ getItem: denied, setItem: denied })
  go(blocked, 811)
  saveWalk(blocked)
  assert.ok(blocked.warning > 0)
})

test('Optional ledges have headroom below and a sequence of ordinary jumps in either direction', () => {
  for (const site of districts.values()) {
    if (!site.shelves.length) continue
    for (const w of site.shelves)
      for (let x = w.left - 10; x <= w.right + 10; x++) {
        assert.ok(site.floor.surface(x) - w.top >= 48, site.name + ' under ' + x)
      }
    for (const dir of [-1, 1]) {
      const order = dir > 0 ? site.shelves : [...site.shelves].reverse()
      const edge = (w, near) => (near === dir > 0 ? w.left : w.right)
      const begin = edge(order[0], true) - dir * 26
      const g = walkAt({ site, ground: site.floor, x: begin })
      const move = { left: dir < 0, right: dir > 0, held: true }
      let previous
      for (const w of order) {
        // Walk toward the lip even on a narrow shelf. Aiming too close
        // to its centre asks for less than a single directional tap.
        if (previous) go(g, edge(previous, false) - dir * 16)
        const launch = g.hero.x
        step(g, { ...move, jump: true })
        const goal = (w.left + w.right) / 2
        for (let i = 0; i < rate && !g.hero.ground; i++)
          step(g, (goal - g.hero.x) * dir > 4 ? move : { held: true })
        assert.ok(
          g.hero.ground === w,
          site.name +
            ' jump from ' +
            (launch - site.left) +
            ' to ' +
            (goal - site.left) +
            ' landed at ' +
            (g.hero.x - site.left) +
            ' on ' +
            g.hero.ground?.id,
        )
        previous = w
      }
      const end = edge(previous, false) + dir * 32
      for (let i = 0; i < rate && (end - g.hero.x) * dir > 4; i++) step(g, move)
      ticks(g, rate)
      assert.ok(g.hero.ground === site.floor, site.name + ' did not return to the path')
    }
  }
})

test('Every stepped ascent is reachable with regular jumps and can be left on foot', () => {
  for (const site of districts.values())
    for (const { deck, side, steps, gallery, exit } of site.steps) {
      assert.ok(steps.length > 0)
      const center = (w) => (w.left + w.right) / 2
      const support = gallery ?? deck.support
      const move = { left: side === 1, right: side === -1, held: true }
      const start = center(steps.at(-1))
      for (const approach of [0, 15, 26]) {
        const g = walkAt({ site, ground: support, x: start + side * approach })
        for (const w of [...steps].reverse().concat(deck)) {
          const x = w === deck ? (exit ?? (side < 0 ? w.left + 17 : w.right - 17)) : center(w)
          step(g, { ...move, jump: true })
          for (let i = 0; i < rate * 2 && !g.hero.ground; i++)
            step(g, (g.hero.x - x) * side > 4 ? move : { held: true })
          ticks(g, 8)
          assert.ok(g.hero.ground === w, (gallery ?? deck).trail + ' missed ' + w.id + ' at ' + g.hero.x)
          saveWalk(g)
          const restored = wander(g.storage)
          assert.ok(restored.hero.ground === w, deck.trail + ' restored on ' + restored.hero.ground.id)
          assert.equal(restored.hero.y, g.hero.y)
        }
        if (gallery) {
          step(g, { drop: true, down: true })
          ticks(g, rate * 2, { down: true })
          assert.ok(g.hero.ground === gallery, gallery.trail + ' missed the drop back in')
          continue
        }
        const out = { left: side === -1, right: side === 1 }
        const duration = Math.ceil((Math.abs(start - g.hero.x) / 196 + 2) * rate)
        for (let n = 0; n < duration && g.hero.ground !== support; n++) step(g, out)
        assert.ok(g.hero.ground === support, deck.trail + ' on the way down')
      }
    }
})

test('A retired walk resumes at the same bend in the tunnel without losing the trip', () => {
  for (const [id, trail] of [
    ['root', 'Taproot'],
    ['overflow', 'Pocket Forest'],
  ]) {
    const data = { id, trail, x: 725, foot: trail, night: true, seen: [lake.id, id] }
    const g = wander(memory([['hermretro.world404.walk.v1', JSON.stringify(data)]]))
    assert.equal(g.site.id, id)
    assert.equal(g.hero.x, g.site.left + 725)
    assert.equal(g.trail, '')
    assert.equal(g.night, true)
    assert.ok(g.seen.has(lake.id))
    ticks(g, rate / 2)
    assert.ok(g.hero.ground)
    saveWalk(g)
    assert.ok(wander(g.storage).hero.ground === g.hero.ground)
  }
})

test('Saves from old climb entrances and shortened slopes stay on their own path', () => {
  for (const [id, trail, x, foot = trail] of [
    ['canopy', 'Treetop Landing', 936],
    ['whispering-pines', 'Pine Crown', 882],
    ['sleeper', 'Carriage Roofs', 169],
    ['ember', 'Cinder Ridge', 159],
    ['clockwork', 'Escapement', 1566],
    ['canopy', 'Crown Crossing', 1461],
    ['frost', 'Glass Summit', 1080, 'slope'],
    ['cloud', 'Cloud Pier', 1308, 'slope'],
  ]) {
    const old = JSON.stringify({ id, trail, x, foot, night: true })
    const g = wander(memory([['hermretro.world404.walk.v1', old]]))
    assert.equal(g.site.id, id)
    assert.equal(g.trail, trail)
    assert.equal(g.night, true)
    const { ground, y } = g.hero
    assert.ok(g.hero.x >= ground.left && g.hero.x <= ground.right)
    ticks(g, rate)
    assert.equal(g.hero.y, y)
    saveWalk(g)
    const again = wander(g.storage)
    assert.ok(again.hero.ground === ground, trail)
    assert.equal(again.hero.x, g.hero.x)
  }
})

test('Bad coordinates, obsolete branches and damaged saves always have a playable fallback', () => {
  for (const saved of [
    '{',
    null,
    '42',
    '{}',
    ...[
      { id: 'gone', x: 200 },
      { id: lake.id, x: -1 },
      { id: lake.id, x: lake.right - lake.left },
      { id: lake.id, x: 1282, trail: 'Overgrown' },
      { id: 'root', x: 725, trail: 'Taproot' },
      { id: lake.id, x: { toString: 0 }, seen: [{}, 7, 'unknown'] },
    ].map((data) => JSON.stringify(data)),
  ]) {
    const g = wander(memory([['hermretro.world404.walk.v1', saved]]))
    assert.equal(g.started, false)
    assert.equal(g.hero.x, spawn)
    assert.ok(g.hero.ground === lake.floor)
    ticks(g, 55, { right: true })
    assert.ok(g.hero.x > spawn)
  }
})

test('High and low routes leave room for a full jump below the next walking surface', () => {
  for (const s of districts.values())
    for (const w of s.walks)
      for (let x = w.left; x <= w.right; x++)
        assert.ok(Math.abs(w.surface(x) - w.support.surface(x)) > 100, w.id + ' at ' + x)
})
