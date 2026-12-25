import assert from 'node:assert/strict'
import test from 'node:test'
import { fog, music, step } from '../../src/lands/samehill/sounds.js'

test('The breath and the feet keep their time across changes of hill', () => {
  const land = { left: 0, right: 4000, top: 0, kept: { hill: 1 } }
  const heard = { 'behind:steps': [], 'great-breath': [] }
  const w = { hero: { x: 2200, y: 320 }, ticks: 0, noise: (name) => heard[name].push(w.ticks) }
  for (w.ticks = 1; w.ticks <= 3600; w.ticks++) {
    if (w.ticks % 800 === 0) land.kept.hill++
    step(land, w)
  }
  assert.deepEqual(heard['behind:steps'], [702, 2106, 3510])
  assert.deepEqual(heard['great-breath'], [480, 960, 1440, 1920, 2400, 2880, 3360])
  assert.ok(!fog.small.some(([name]) => name === 'behind:steps'))
})

test('Even under the hill the sixth is silent and the eighth waits for the other sitter', () => {
  const guest = { name: 'newcomer', sat: false }
  const land = { left: 0, top: 0, kept: { hill: 6 }, things: [guest] }
  const w = { hero: { x: 1600, y: 570 } }
  assert.equal(music(w, land).mix, 0)
  land.kept.hill = 8
  assert.equal(music(w, land).mix.lead, 0)
  guest.sat = true
  assert.equal(music(w, land).mix.lead, 1)
  w.hero.ride = { bench: {} }
  assert.ok(music(w, land).stays > 0)
})
