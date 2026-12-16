import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sites, siteAt } from '../src/districts/play.js'
import { action, advance, newGame, respawn } from '../src/game.js'
import { loadProgress, recordEvent, saveProgress } from '../src/progress.js'
import { floorAt, nearest, ledges, shafts } from '../src/atlas.js'
import { entrances } from '../src/interiors/places.js'
import { thresholds } from '../src/nature/secrets.js'

function memory() {
  const files = new Map()
  return { getItem: (key) => files.get(key), setItem: (key, value) => files.set(key, value) }
}

test('Each errand has room for its button and an achievable local prerequisite', () => {
  const keys = new Map(sites.map((s) => [s.id, s]))
  assert.equal(keys.size, sites.length)
  assert.ok(keys.size >= 64)
  for (const site of sites) {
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
    if (!site.trail)
      for (const gate of [...entrances, ...thresholds])
        assert.ok(Math.abs(gate.outside - site.x) > 50, site.id)
    for (const p of ledges) {
      if (p.trail === (site.trail ?? '') && (p.camp || p.door !== null || p.bell || p.ladder))
        assert.ok(Math.abs(p.x - site.x) > 46, site.id)
    }
  }
})

test('Walk the roads and climb to every branch, complete every errand and reopen the save', () => {
  const g = newGame(),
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
  function climb(shaft) {
    walk(shaft.x)
    const down = g.hero.ground === shaft.top
    step(down ? { drop: true } : { upTap: true })
    for (let i = 0; i < 1000 && g.hero.climbing; i++) step({})
    assert.equal(g.hero.ground, down ? shaft.bottom : shaft.top)
  }
  g.bells = 3
  for (const trail of new Set(sites.map((site) => site.trail))) {
    const shaft = trail && shafts.find((s) => s.top.trail === trail || s.bottom.trail === trail)
    if (trail) climb(shaft)
    assert.equal(g.trail, trail ?? '')
    const jobs = sites.filter((site) => site.trail === trail)
    const blocked = jobs.find((s) => s.requires)
    walk(blocked.x)
    assert.equal(action(g), 'Inspect', blocked.id)
    assert.equal(step({ use: true }), 'talk')
    assert.equal(g.notice, blocked.hint)
    assert.equal(g.errands.has(blocked.id), false)
    while (jobs.length) {
      const i = jobs.findIndex((s) => !s.requires || g.errands.has(s.requires))
      assert.ok(i >= 0)
      const [site] = jobs.splice(i, 1)
      walk(site.x)
      assert.equal(siteAt(g), site)
      assert.equal(action(g), site.label, site.id)
      assert.equal(step({ use: true }), site.kind, site.id)
      assert.equal(g.notice, site.notice)
      assert.ok(loadProgress(local).errands.has(site.id))
      assert.equal(step({ use: true }), 'talk')
      assert.equal(g.notice, site.after)
    }
    if (trail) climb(shaft)
  }
  respawn(g)
  assert.equal(g.errands.size, sites.length)
  assert.deepEqual(loadProgress(local).errands, g.errands)
})

test('A village autosave preserves the last banked coins and drops unknown entries', () => {
  const g = newGame(),
    local = memory()
  assert.ok(saveProgress(g, local))
  const site = sites.find((s) => !s.trail && !s.requires)
  g.hero.x = site.x
  g.hero.ground = nearest(site.x)
  g.hero.y = floorAt(site.x)
  g.coins.add(ledges.find((p) => p.coin).id)
  g.errands.add('lost-district')
  recordEvent(g, advance(g, { use: true }), local)
  const reopened = loadProgress(local)
  assert.equal(reopened.coins.size, 0)
  assert.deepEqual([...reopened.errands], [site.id])
})

test('Foreground pines leave room to see people, workshops, doors and camps', async () => {
  const { foregroundPines } = await import('../src/lighting/foreground.js')
  const approaches = [
    ...sites.filter((s) => !s.trail).map((s) => s.x),
    ...[...entrances, ...thresholds].map((gate) => gate.outside),
    ...ledges.filter((p) => !p.trail && p.camp).map((p) => p.x),
  ]
  for (const [x] of foregroundPines) {
    for (const stop of approaches) assert.ok(Math.abs(stop - x) > 35, 'Pine at ' + x + ' crowds ' + stop)
  }
})

test('The restored millrace flows downhill from the pier to all four lotus beds', async () => {
  const { sluice, lotusBeds } = await import('../src/districts/east/millrace.js')
  const { brush } = await import('../src/brush.js')
  const x = (id) => sites.find((site) => site.id === id).x
  const water = [],
    flowers = []
  const b = brush({
    fillRect(u, y, w, h) {
      if (this.fillStyle === '#358b98' && w >= 10) water.push({ u, y, w })
      if (this.fillStyle === '#ff99a2') flowers.push({ u, y })
    },
  })
  const done = new Set()
  const f = { layer: 'live', ground: floorAt, done: (id) => done.has(id), t: 0 }
  const paint = () => {
    sluice(b, f, x('east-sluice'))
    lotusBeds(b, f, x('east-lotus'), floorAt(x('east-lotus')))
  }
  paint()
  assert.equal(water.length + flowers.length, 0)
  done.add('east-sluice')
  paint()
  assert.equal(flowers.length, 4)
  for (let i = 1; i < water.length; i++) {
    assert.equal(water[i].u, water[i - 1].u + water[i - 1].w)
    assert.ok(water[i].y >= water[i - 1].y)
  }
  for (const { u, y } of flowers)
    assert.ok(water.some((bay) => u >= bay.u && u < bay.u + bay.w && bay.y > y))
})
