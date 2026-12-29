import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts, grainRoute, lake, spawn } from '../../src/explore/routes.js'
import { prompt, rate, saveWalk, step, wander } from '../../src/explore/walk.js'
import { jumpInputs, walkInputs } from '../../tools/walk-world.mjs'
import { route, staged } from '../helpers/halls.mjs'

test('The path from spawn runs straight through the mill and up to the working model', () => {
  const g = staged({ id: lake.id, x: spawn })
  const b = lake.buildings.find((b) => b.id === 'lodge')
  walkInputs(g, b.left + 128)
  for (const [i, x] of [
    [1, 128],
    [2, 255],
    [3, 337],
  ]) {
    walkInputs(g, b.left + x)
    const deck = b.floors[i]
    jumpInputs(g, { from: g.hero.ground, deck, end: deck.left + 22 }, true)
  }
  walkInputs(g, b.left + 461)
  assert.equal(prompt(g)?.name, 'Wind model')
  step(g, { use: true })
  const back = wander(g.storage)
  assert.ok(back.finds.has('model'))
  assert.ok(back.hero.ground === b.floors[3])
  step(back, { drop: true })
  for (let i = 0; i < rate; i++) step(back, {})
  assert.ok(back.hero.ground === lake.floor)
  assert.equal(back.warp, 0)
})

test('A missed loft landing can be retried from the sack platform without leaving the building', () => {
  const r = route('mill')
  r.jump(398, 5, 502)
  r.climb(6, 1)
  r.jump(319, 2, 401)
  r.drop(6)
  r.climb(1, 2, 3, 4)
  r.go(870)
  r.reload()
  r.drop()
  r.go(986)
  assert.ok(r.g.hero.ground === lake.floor)
})

test('The grain conveyor carries on through the open loft and across both sides of the abbey', () => {
  for (const decks of [grainRoute, [...grainRoute].reverse()]) {
    const w = decks[0],
      site = w.site
    const g = staged({ id: site.id, x: (w.left + w.right) / 2 - site.left, trail: w.trail })
    for (const [i, to] of decks.entries()) {
      if (!i) continue
      const from = decks[i - 1],
        east = to.left > from.left
      const end = east ? to.left + 13 : to.right - 13
      walkInputs(g, east ? from.right - 13 : from.left + 13)
      if (from.east === to || from.west === to) walkInputs(g, end)
      else jumpInputs(g, { from, deck: to, end }, true)
      assert.ok(g.hero.ground === to, to.id)
      saveWalk(g)
      assert.ok(wander(g.storage).hero.ground === to)
    }
  }
})

test('The office and cellar share an unbroken watercourse and the postcard travels back upstairs', () => {
  const r = route('office')
  r.use(226, 'Send mail cage')
  r.use(525, 'Take postcard')
  assert.equal(r.g.reading, true)
  r.use(525, 'Put away')
  r.reload()
  walkInputs(r.g, 7390)
  assert.equal(prompt(r.g)?.name, 'Slide bookcase')
  step(r.g, { use: true })
  const back = r.reload()
  assert.deepEqual(back.finds, new Set(['mail', 'card', 'shelf']))
  assert.equal(back.trail, 'Millrace')
  walkInputs(back, lake.right + 710)
  assert.equal(prompt(back)?.name, 'Twilight Ruins')
  walkInputs(back, 5827)
  const stairs = lake.steps.find((f) => f.exit === 5580)
  jumpInputs(
    back,
    { from: back.hero.ground, deck: lake.floor, steps: [...stairs.steps].reverse(), end: stairs.exit },
    true,
  )
  walkInputs(back, 7222)
  assert.equal(prompt(back)?.name, 'View postcard')
  step(back, { use: true })
  assert.ok(back.reading)
  step(back, { right: true })
  assert.ok(!back.reading)
  assert.equal(back.warp, 0)
})

test('Legacy room checkpoints translate to the matching physical ledge and save without a doorway', () => {
  for (const s of districts.values())
    for (const b of s.buildings)
      for (const entry of b.entries)
        for (const [floor, w] of b.floors.entries()) {
          const x = floor === 0 ? 75 : (w.left + w.right) / 2 - b.left
          const g = staged({ id: s.id, x: 315, room: { entry, floor, x }, finds: ['card'], night: true })
          assert.ok(g.hero.ground === w, b.id + ' ' + entry + ' ' + floor)
          assert.equal(g.hero.x, b.left + x)
          assert.equal(g.night, true)
          saveWalk(g)
          const save = JSON.parse(g.storage.getItem())
          assert.equal(save.room, undefined)
          assert.ok(wander(g.storage).hero.ground === w)
        }
})

test('The old entry key never swaps a street for another scene', () => {
  for (const [id, x, trail] of [
    ['frames', 316],
    ['frames', 1134, 'Projection Bridge'],
    ['observatory', 1173],
    ['observatory', 1550, 'Star Rail'],
    ['whispering-pines', 615],
    ['whispering-pines', 832, 'Needle Hollow'],
    ['mines', 1696],
    ['mines', 1174, 'Echo Fault'],
    ['drowned', 1206, 'Old Waterline'],
    ['drowned', 821, 'Bell Quay'],
  ]) {
    const g = staged({ id, x, trail })
    const ground = g.hero.ground
    step(g, { use: true })
    assert.ok(g.hero.ground === ground)
    assert.equal(g.hero.x, districts.get(id).left + x)
  }
})
