import { test } from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import assert from 'node:assert/strict'
import { sites, siteAt, restoreErrands, ageOf } from '../../src/trails/districts/play.js'
import { action, advance, newGame, respawn, roadAction } from '../../src/game/index.js'
import { trailSign } from '../../src/interiors/trail.js'
import { loadProgress, recordEvent, saveProgress } from '../../src/game/progress.js'
import { floorAt, nearest, ledges, shafts } from '../../src/trails/atlas.js'
import { entrances } from '../../src/interiors/places.js'
import { thresholds } from '../../src/nature/secrets.js'
import { cross, openRoad } from '../helpers/open-road.mjs'
import { jetty } from '../../src/frontier/routes.js'

function memory() {
  const files = new Map()
  return { getItem: (key) => files.get(key), setItem: (key, value) => files.set(key, value) }
}

test('Sparse discoveries are accessible without conversations, overlap or cycles', () => {
  const keys = new Map(sites.map((s) => [s.id, s]))
  assert.equal(keys.size, sites.length)
  const mainland = sites.filter((site) => !site.trail)
  assert.equal(mainland.length, 13)
  assert.ok(mainland.every((s) => Math.abs(s.x) > 1000))
  for (const site of sites) {
    assert.ok(['repair', 'chime', 'gather'].includes(site.kind))
    for (const value of [site.label, site.notice, site.after, site.requires ? site.hint : 'ok']) {
      assert.ok(value?.trim() && value.length <= 30, site.id)
    }
    assert.ok(site.label.length <= 12, site.id)
    const route = new Set([site.id])
    for (let step = site; step.requires;) {
      step = keys.get(step.requires)
      assert.ok(step && !route.has(step.id), site.id)
      assert.equal(step.trail, site.trail, site.id)
      route.add(step.id)
    }
    for (const other of sites) {
      if (site !== other && site.trail === other.trail)
        assert.ok(Math.abs(site.x - other.x) > 46, site.id)
    }
    if (!site.trail) assert.ok(Math.abs(jetty - site.x) > 50, site.id)
    for (const gate of [...entrances, ...thresholds])
      if (gate.trail === (site.trail ?? '')) assert.ok(Math.abs(gate.outside - site.x) > 50, site.id)
    for (const p of ledges) {
      if (p.trail !== (site.trail ?? '')) continue
      if (p.camp) assert.ok(Math.abs(p.fire.x - site.x) > 46, site.id)
      if (p.door !== null || p.bell || p.access) assert.ok(Math.abs(p.x - site.x) > 46, site.id)
    }
  }
})

playtest(
  'Follow all four mainland chains and climb to each branch mechanism on foot with autosaves',
  () => {
    const g = openRoad(),
      local = memory()
    function step(input) {
      const event = advance(g, input)
      recordEvent(g, event, local)
      return event
    }
    function walk(x) {
      const input = g.hero.x < x ? { right: true } : { left: true }
      for (let i = 0; i < 8500 && Math.abs(g.hero.x - x) > 4; i++) step(input)
      for (let i = 0; i < 7; i++) step({})
      assert.ok(Math.abs(g.hero.x - x) < 6, 'Cannot reach ' + x + ' from ' + g.hero.x)
    }
    // Try each fitting by hand. The first attempt at the mirror moves
    // the light without writing a discovery.
    function prepare({id,x}) {
      const wait = (frames) => { for(let i=0;i<frames;i++) step({}) }
      switch(id) {
        case 'pine-hart':
        case 'race-weight':
        case 'prism-vein':
          assert.equal(step({use:true}),'operate',id)
          step({jump:true})
          wait(125)
          break
        case 'lake-skiff':
          walk(x-18)
          walk(x+18)
          break
        case 'lake-launch':
          walk(x-65)
          walk(x)
          break
        case 'race-spring':
          wait(95)
          break
        case 'race-gate':
          walk(x-15)
          break
        case 'race-open':
          walk(x+42)
          walk(x-42)
          walk(x)
          break
        case 'prism-lens':
          walk(x-40)
          walk(x)
          break
        case 'prism-mirror':
          walk(x+16)
          assert.equal(step({use:true}),'operate')
          assert.ok(!loadProgress(local).errands.has(id))
          walk(x-16)
          break
        case 'path-winch':
        case 'path-mirror':
          walk(x+50)
          wait(15)
          walk(x)
          break
        case 'path-signal':
          walk(x-46)
          walk(x+46)
          walk(x)
          break
      }
    }
    function climb(shaft) {
      walk(shaft.x)
      const down = g.hero.ground === shaft.top
      cross(g, step, down ? { drop: true } : { upTap: true })
      assert.equal(g.hero.ground, down ? shaft.bottom : shaft.top)
    }
    for (const trail of new Set(sites.map((site) => site.trail))) {
      const shaft = trail && shafts.find((s) => s.top.trail === trail || s.bottom.trail === trail)
      if (trail) climb(shaft)
      assert.equal(g.trail, trail ?? '')
      const jobs = sites.filter((site) => site.trail === trail)
      // First try the devices in reverse order. The upstream reservoir,
      // lens and counterweight must all be earned before their outputs.
      for (const blocked of jobs.filter((s) => s.requires).reverse()) {
        walk(blocked.x)
        assert.equal(action(g), 'Inspect', blocked.id)
        assert.equal(step({ use: true }), 'locked')
        assert.equal(g.notice, blocked.hint)
        assert.equal(g.errands.has(blocked.id), false)
        assert.equal(loadProgress(local).errands.has(blocked.id), false)
      }
      while (jobs.length) {
        const i = jobs.findIndex((s) => !s.requires || g.errands.has(s.requires))
        assert.ok(i >= 0)
        const [site] = jobs.splice(i, 1)
        walk(site.x)
        assert.equal(siteAt(g), site)
        assert.equal(action(g), site.label, site.id)
        prepare(site)
        assert.equal(action(g),site.label,site.id)
        assert.equal(step({ use: true }), site.kind, site.id)
        assert.equal(g.notice, site.notice)
        assert.ok(loadProgress(local).errands.has(site.id))
        assert.equal(ageOf(g, site.id), 0)
        assert.equal(ageOf(loadProgress(local), site.id), Infinity)
        assert.equal(action(g), 'Look')
        assert.equal(step({ use: true }), 'look')
        assert.equal(g.errandChanged, false)
        assert.equal(g.notice, site.after)
      }
      if (trail) climb(shaft)
    }
    respawn(g)
    assert.equal(g.errands.size, sites.length)
    assert.deepEqual(loadProgress(local).errands, g.errands)
  },
)

test('A discovery autosave preserves the last saved cartridges and drops unknown entries', () => {
  const g = newGame(),
    local = memory()
  assert.ok(saveProgress(g, local))
  const site = sites.find((s) => !s.trail && !s.requires)
  g.hero.x = site.x
  g.hero.ground = nearest(site.x)
  g.hero.y = floorAt(site.x)
  g.carts.add(1)
  g.errands.add('lost-district')
  recordEvent(g, advance(g, { use: true }), local)
  const reopened = loadProgress(local)
  assert.equal(reopened.carts.size, 0)
  assert.deepEqual([...reopened.errands], [site.id])
})

test('Foreground pines leave doors, camps and mechanisms clear', async () => {
  const { foregroundPines } = await import('../../src/lighting/foreground.js')
  const approaches = [
    ...sites.filter((s) => !s.trail).map((s) => s.x),
    ...[...entrances, ...thresholds].map((gate) => gate.outside),
    ...ledges.filter((p) => p.camp).map((p) => p.fire.x),
    ...ledges.filter((p) => !p.trail && (p.door !== null || p.access)).map((p) => p.x),
  ]
  for (const [x] of foregroundPines) {
    for (const stop of approaches) assert.ok(Math.abs(stop - x) > 35, 'Pine at ' + x + ' crowds ' + stop)
  }
})

test('Orphaned state cannot fill the aqueduct or switch on the prism', () => {
  const keys = sites.map((s) => s.id)
  assert.deepEqual(restoreErrands([...keys].reverse()), new Set(keys))
  const partial = keys.filter((id) => !['race-chain', 'prism-vein'].includes(id))
  const saved = restoreErrands([...partial, 'east-sluice', 'east-lotus', 'lake-birds', 'race-open'])
  assert.ok(saved.has('race-spring'))
  for (const id of [
    'race-weight',
    'race-gate',
    'race-open',
    'prism-lens',
    'prism-mirror',
    'east-sluice',
    'east-lotus',
    'lake-birds',
  ]) {
    assert.ok(!saved.has(id), id)
  }
  assert.ok(saved.has('lake-launch'))
})

test('Only the active discovery has a marker, which goes quiet once satisfied', () => {
  const g = newGame()
  g.started = true
  let count = 0
  const draw = () => trailSign({ d: () => count++ }, g, 0, roadAction(g) ?? {})
  draw()
  assert.equal(count, 0)
  const x = sites.find((s) => s.id === 'lake-reeds').x
  Object.assign(g.hero, { x, y: floorAt(x), ground: nearest(x) })
  draw()
  assert.ok(count > 0)
  const painted = count
  advance(g, { use: true })
  draw()
  assert.equal(count, painted)
  assert.equal(ageOf(g, 'lake-reeds'), 0)
  g.world.reduced = true
  assert.equal(ageOf(g, 'lake-reeds'), Infinity)
})

test('The surge steps downhill to all four lotus beds after releasing the brake', async () => {
  const { sluice } = await import('../../src/trails/districts/east/millrace.js')
  const { brush } = await import('../../src/art/brush.js')
  const x = sites.find((site) => site.id === 'race-open').x
  const water = [],
    flowers = []
  const b = brush({
    fillRect(u, y, w, h) {
      if (this.fillStyle === '#358b98' && w === 15) water.push({ u, y, w })
      if (this.fillStyle === '#ff99a2') flowers.push({ u, y })
    },
  })
  const done = new Set()
  function paint(age) {
    water.length = flowers.length = 0
    sluice(b, { layer: 'live', ground: floorAt, done: (id) => done.has(id), t: 0, age: () => age }, x)
  }
  for (const id of ['race-spring', 'race-chain', 'race-weight', 'race-gate']) {
    done.add(id)
    paint(Infinity)
    assert.equal(water.length + flowers.length, 0)
  }
  done.add('race-open')
  paint(0.5)
  assert.equal(water.length, 3)
  assert.equal(flowers.length, 0)
  paint(Infinity)
  assert.equal(water.length, 10)
  assert.equal(flowers.length, 4)
  for (let i = 1; i < water.length; i++) {
    assert.equal(water[i].u, water[i - 1].u + water[i - 1].w)
    assert.ok(water[i].y >= water[i - 1].y)
  }
  for (const { u, y } of flowers)
    assert.ok(water.some((bay) => u >= bay.u && u < bay.u + bay.w && bay.y > y))
})

test('Every mainland mechanism visibly responds at rest and static artwork crosses cached pages cleanly', async () => {
  const { brush } = await import('../../src/art/brush.js')
  const { districts } = await import('../../src/stream/regions.js')
  const { span } = await import('../../src/trails/atlas.js')
  const { opening } = await import('../../src/scene/camera.js')
  const width = 1560
  const first = opening(width)
  const found = new Set()
  for (const { id, start, end } of districts) {
    const { paint } = await import('../../src/trails/districts/' + id + '.js')
    function trace(layer, left, right) {
      const strokes = []
      const ctx = {
        fillRect(x, y, w, h) {
          assert.ok([x, y, w, h].every(Number.isInteger) && w > 0 && h > 0, id)
          if (x >= right || x + w <= left) return
          strokes.push([this.fillStyle, Math.max(left, x), y, Math.min(right, x + w), h])
        },
      }
      paint(brush(ctx), {
        layer,
        left,
        right,
        ground: floorAt,
        t: 0,
        hour: 12,
        night: false,
        top: -1500,
        bottom: 600,
        done: (key) => found.has(key),
        age: () => Infinity,
      })
      return strokes
    }
    for (const site of sites.filter((s) => !s.trail && s.x >= start && s.x < end)) {
      const draw = () => trace('live', site.x - 52, site.x + 53)
      const before = draw()
      found.add(site.id)
      assert.notDeepEqual(draw(), before, site.id)
    }
    const whole = trace('land', start, end)
    assert.ok(whole.length > 0)
    for (const [, a, , z] of whole) assert.ok(z <= first || a >= first + width, id)
    for (let left = start; left < end; left += span) {
      const right = Math.min(end, left + span)
      const clipped = whole
        .filter(([, x, , z]) => x < right && z > left)
        .map(([colour, x, y, z, h]) => [colour, Math.max(left, x), y, Math.min(right, z), h])
      assert.deepEqual(trace('land', left, right), clipped, id + ' at ' + left)
    }
  }
  assert.equal(found.size, sites.filter((s) => !s.trail).length)
})
