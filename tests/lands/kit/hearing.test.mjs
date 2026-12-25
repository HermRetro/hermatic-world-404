import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/hearing.js'

const at = (col, row = 11) => ({ x: 16000 + col * 16 + 8, y: 6404 + row * 16 })
const strike = ({ w, h, thing, run }, id) => {
  const it = thing(id)
  run('right', 400, () => h.x >= it.x - 4 && w.target(h)?.it === it)
  run('right+use')
}

test('The song: struck one after the other beside the ring, all four arrive together', () => {
  const game = open(bench, at(11))
  game.run('', 20)
  for (const id of ['one', 'two', 'three']) strike(game, id)
  // The fourth has the voice of the first and joins in by itself.
  assert.ok(!game.thing('heart').open)
  game.run('', 360, () => game.thing('heart').open)
  assert.ok(game.thing('heart').open)
  assert.equal(game.thing('heart').came.size, 4)
})

test('No bell and no tune opens the heart, nor do the four stones struck without hurry', () => {
  const game = open(bench, { ...at(11), gear: ['handheld'] })
  const { w, h, run, thing } = game
  run('', 20)
  for (const id of ['one', 'two', 'three']) {
    strike(game, id)
    run('', 200)
  }
  run('', 400)
  assert.ok(!thing('heart').open)
  for (const name of ['bell', 'tune:tide']) {
    w.call(name, h.x, h.y - 20, h, 480)
    run('', 700)
  }
  assert.ok(!thing('heart').open)
})

test('One stone alone wakes the one with its own voice, and the two never keep each other awake', () => {
  const game = open(bench, at(11))
  strike(game, 'one')
  game.run('', 320)
  assert.deepEqual([...game.thing('heart').came.keys()], ['one', 'four'])
  let made = 0
  const { call } = game.w
  game.w.call = (...all) => {
    made++
    return call(...all)
  }
  game.run('', 1800)
  assert.equal(made, 0)
  assert.equal(game.w.waves.length, 0)
})

test('A ring needs its time, comes once, and knows where it began and what it came through', () => {
  const { w, thing, run } = open(bench, at(30))
  run('', 10)
  const o = thing('outside')
  const from = { x: o.x - 200, y: o.y - 8 }
  const first = {}
  const one = w.call('thud', from.x, from.y, first, 300)
  const start = w.time
  run('', 400)
  const heard = o.heard.filter((call) => call.name === 'thud')
  assert.equal(heard.length, 1)
  assert.ok(Math.abs(heard[0].when - start - 200 / 160) < 0.02)
  assert.ok(heard[0].from === first && heard[0].by === first)
  const second = {}
  const more = w.call('thud', from.x, from.y, second, 300, { after: one })
  assert.ok(more.from === first && more.through[1] === second)
  const again = w.call('knock', from.x, from.y, o, 300, { after: more })
  run('', 400)
  assert.ok(again.from === first)
  // It passed that one on itself.
  assert.equal(o.heard.filter((call) => call.name === 'knock').length, 0)
  // Too far is too far, however long one waits.
  w.call('crack', o.x - 200, o.y, null, 180)
  run('', 400)
  assert.ok(!o.heard.some((call) => call.name === 'crack'))
})

test('Water carries three times as fast, but only from water to the same water', () => {
  const { w, thing, run } = open(bench, at(52, 14))
  run('', 10)
  const s = thing('drowned')
  const [wet, dry] = [thing('wet'), thing('dry')]
  const start = w.time
  w.call('note', s.x, s.y - 8, s, 480)
  run('', 400)
  const late = (it) => it.heard.find((call) => call.name === 'note').when - start
  assert.ok(Math.abs(late(wet) - Math.hypot(wet.x - s.x, wet.y - s.y) / 480) < 0.03)
  assert.ok(Math.abs(late(dry) - Math.hypot(dry.x - s.x, dry.y - s.y) / 160) < 0.03)
  // What begins in the air crawls through the water as well.
  const above = { x: dry.x, y: dry.y - 60 }
  const then = w.time
  w.call('air', above.x, above.y, null, 480)
  run('', 400)
  assert.ok(
    Math.abs(
      wet.heard.find((call) => call.name === 'air').when -
        then -
        Math.hypot(wet.x - above.x, wet.y - 8 - above.y) / 160,
    ) < 0.03,
  )
})

test('No sound begins in the quiet cell, enters it or leaves it', () => {
  const { w, thing, run } = open(bench, at(20))
  run('', 10)
  const cell = thing('cell')
  const outside = thing('outside')
  assert.equal(w.call('thud', cell.x + 4, cell.y - 8, null, 480), null)
  w.call('thud', outside.x, outside.y - 8, null, 480)
  run('', 400)
  assert.equal(cell.heard.length, 0)
  assert.equal(outside.heard.length, 1)
})

test('The smallest rings make room, and none outlives its range', () => {
  const { w, h, run } = open(bench, at(20))
  run('', 10)
  for (let i = 0; i < 20; i++) w.call('step', h.x + i, h.y, h, 96)
  for (let i = 0; i < 27; i++) w.call('thud', h.x + i, h.y, null, 480)
  assert.equal(w.waves.length, 28)
  assert.equal(w.waves.filter((one) => one.name === 'thud').length, 27)
  run('', 400)
  assert.equal(w.waves.length, 0)
})

test('She hears a sound when its ring comes to her, and her own at once', () => {
  const { w, h, run } = open(bench, at(20))
  run('', 10)
  w.noises.length = 0
  w.call('thud', h.x + 320, h.y - 20, null, 480, { note: 3 })
  assert.equal(w.noises.length, 0)
  run('', 200)
  assert.equal(w.noises.length, 0)
  run('', 60)
  assert.deepEqual([w.noises.length, w.noises[0].sound, w.noises[0].note], [1, 'thud', 3])
  w.call('knock', h.x, h.y - 24, h)
  assert.equal(w.noises.length, 2)
  w.silence()
  assert.equal(w.waves.length + w.rings.length + w.noises.length, 0)
})

test('Everywhere else a call is heard in the same moment', () => {
  const { w, h, run, land } = open({ ...bench, hears: undefined }, at(20))
  run('', 10)
  const o = land.things.find((it) => it.name === 'outside')
  w.call('thud', o.x - 100, o.y, null, 200)
  assert.equal(o.heard.length, 1)
  assert.equal(w.waves.length, 0)
  // Her steps make no second footfall.
  w.noises.length = 0
  w.call('step', h.x, h.y, h, 96)
  assert.equal(w.noises.length, 0)
})
