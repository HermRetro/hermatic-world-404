import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from './helpers/land.mjs'
import ground from './lands/benches/ground.js'

const left = ground.at[0]
const top = ground.at[1]
const at = (col, row) => ({ x: left + col * 16, y: top + row * 16 })
const place = (h) => [Math.floor((h.x - left) / 16), Math.round((h.y - top) / 16)]

test('She walks over rolling ground without leaving it', () => {
  const { h, run } = open(ground, at(5, 16))
  let air = 0
  run('', 4)
  run('right', 130, () => {
    if (!h.ground) air++
    return false
  })
  assert.equal(air, 0)
  assert.ok(h.x > at(16, 0).x)
})

test('A jump clears three squares and not four', () => {
  const { h, run } = open(ground, at(3, 16))
  const start = h.y
  let best = start
  run('jump', 100, () => {
    best = Math.min(best, h.y)
    return false
  })
  assert.ok(start - best > 48 && start - best < 64, String(start - best))
})

test('A ladder carries her up onto its boards and down again', () => {
  const { h, run } = open(ground, at(58, 16))
  run('right', 60, () => h.x > at(60.4, 0).x)
  run('up', 200)
  assert.equal(h.ground.kind, 'boards')
  assert.deepEqual(place(h), [60, 10])
  run('', 4)
  run('down', 200)
  assert.equal(h.hold, null)
  assert.deepEqual(place(h), [60, 17])
})

test('Water holds her up and lets her out again', () => {
  const { h, run } = open(ground, at(42, 16))
  run('right', 60)
  assert.ok(h.swimming)
  run('', 200)
  assert.ok(Math.abs(h.y - top - 17 * 16 - 22) < 6, String(h.y - top - 17 * 16))
  run('right', 200, () => h.ground)
  run('right+jump', 60, () => h.ground)
  assert.ok(h.ground)
})

test('Thorns wind her back to where she stood', () => {
  const { h, run, events } = open(ground, at(64, 16))
  run('right', 60, () => events.includes('rewind'))
  run('', 160)
  assert.ok(events.includes('rewind'))
  assert.ok(h.ground)
  assert.ok(h.x < at(68, 0).x, String((h.x - left) / 16))
})

test('Sitting still makes the world forget her', () => {
  const { w, h, run } = open(ground, at(26, 16))
  run('down', 260)
  assert.equal(w.quiet, 1)
  assert.ok(h.low)
  run('', 60)
  assert.equal(w.quiet, 0)
  assert.equal(h.low, false)
})
