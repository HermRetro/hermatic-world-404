import assert from 'node:assert/strict'
import test from 'node:test'
import { acts, contact } from '../../../src/lands/sound/contact.js'
import { feet, under } from '../../../src/lands/sound/feet.js'
import { voices } from '../../../src/lands/sound/voices.js'

test('Every floor varies underfoot and takes every kind of contact', () => {
  const floors = Object.keys(voices)
    .filter((name) => name.startsWith('step '))
    .map((name) => name.slice(5))
  assert.equal(floors.length, 12)
  for (const material of [...floors, 'rope', 'ladder']) {
    const notes = (act, x, weight = 1) => contact(act, { material, r: () => x, weight })
    assert.notDeepEqual(notes('step', 0.2), notes('step', 0.3), material)
    for (const act of acts) {
      const tones = notes(act, 0.2)
      assert.ok(tones.length && tones.length <= 8)
      for (const tone of tones)
        assert.ok(
          tone.hz > 0 && tone.duration > 0 && tone.gain > 0 && tone.gain < 0.4,
          material + ' ' + act,
        )
    }
    for (const act of ['lift', 'drop', 'throw', 'land'])
      assert.notDeepEqual(notes(act, 0.5, 0.5), notes(act, 0.5, 2))
  }
})

test('She plants a foot, turns, brakes, then crouches. A marked contact replaces the inferred one', () => {
  const heard = []
  const go = feet((name, loud, more) => heard.push([more.act, loud, more]))
  const h = { x: 0, y: 0, vx: 0, vy: 0, ground: true }
  const next = (vx, marked = false) => {
    h.x += vx * 0.1
    h.vx = vx
    go(null, h, 'stone', null, 0.1, marked)
  }
  next(0)
  next(150)
  next(150)
  next(-150)
  next(-150)
  next(0)
  h.low = true
  next(60)
  next(60, true)
  h.low = false
  h.sliding = true
  next(150)
  next(150)
  assert.deepEqual(
    heard.map((one) => one[0]),
    ['start', 'step', 'turn', 'stop', 'crawl', 'slide'],
  )
})

test('Another page can change the ground she hears', () => {
  const all = { 1: 'grass', pages: { coarse: { 1: 'square' } } }
  const at = (page) => ({ plane: { pageAt: () => page, landAt: () => true, stuffAt: () => 1 } })
  for (const [page, want] of [
    ['now', 'grass'],
    ['coarse', 'square'],
  ])
    assert.equal(under(at(page), { x: 0, y: 0 }, all, { sky: 1 }), want)
})

test('A deep fall, shallows, swimming and climbing have their own contacts', () => {
  const calls = []
  const step = feet((name, loud, more) => calls.push({ name, ...more }))
  const h = { x: 0, y: 0, vy: 80, vx: 0 }
  const w = { surface: () => null }
  const frame = (more) => {
    Object.assign(h, more)
    step(w, h, 'stone', null, 0.2)
  }
  frame({})
  frame({ ground: true, vy: 0 })
  frame({ ground: false, vy: -240 })
  frame({ vy: 525 })
  frame({ ground: true, vy: 0 })
  assert.ok(calls[2].weight > calls[0].weight)
  w.surface = () => -6
  frame({ x: 14, vx: 70 })
  Object.assign(h, { ground: false, swimming: true, vx: 120 })
  for (let i = 0; i < 20; i++) {
    h.x += 2
    step(w, h, 'stone', null, 1 / 60)
  }
  frame({ swimming: false, hold: { kind: 'rope' } })
  frame({ hold: { kind: 'cable' } })
  assert.deepEqual(
    calls.map((one) => one.act),
    ['land', 'jump', 'land', 'wade', 'swim', 'grip', 'grip'],
  )
  assert.deepEqual(
    calls.slice(-2).map((one) => one.material),
    ['rope', 'metal'],
  )
})

test('An explicit contact reaches the output once without becoming a call', async (t) => {
  const { open } = await import('../../helpers/land.mjs')
  const { default: bench } = await import('../benches/sound.js')
  const { soundtrack } = await import('../../../src/frontier/audio.js')
  const messages = []
  globalThis.__hermaticAudio = (json) => messages.push(JSON.parse(json))
  t.after(() => delete globalThis.__hermaticAudio)
  const { g, w, h } = open(bench, { x: 16520, y: 6660 })
  const sound = soundtrack()
  sound.resume()
  sound.update(g, 0)
  messages.length = 0
  w.noise('grip', h.x, h.y, { material: 'rope' })
  sound.update(g, 1 / 60)
  assert.equal(
    messages.filter((one) => one.bus === 'effects' && one.hz >= 124 && one.hz <= 156).length,
    1,
  )
  assert.equal(w.rings.length, 0)
  // A foot on the floor above her cannot take the place of her grip.
  messages.length = 0
  h.hold = { kind: 'rope' }
  w.noise('step', h.x, h.y - 64, { material: 'metal' })
  sound.update(g, 1 / 60)
  assert.ok(messages.some((one) => one.bus === 'effects' && one.hz >= 124 && one.hz <= 156))
})

test('A floor with steps turned off takes her weight without a dirt sound', () => {
  const heard = []
  const go = feet((name) => heard.push(name))
  const ground = { land: {}, kind: {}, steps: false }
  const h = { x: 0, y: 0, vx: 180, vy: 0, ground }
  const run = () => {
    for (let i = 0; i < 14; i++) {
      h.x += 3
      go(null, h, {}, {}, 1 / 60)
    }
  }
  run()
  assert.deepEqual(heard, [])
  delete ground.steps
  run()
  assert.deepEqual(heard, ['step wood'])
})

test('No high pitched contact lingers, including a light load or a foot on ice', () => {
  const floors = Object.keys(voices).filter((name) => name.startsWith('step '))
  for (const floor of floors) {
    const material = floor.slice(5)
    for (const act of acts) {
      for (const weight of [0.3, 1, 3]) {
        for (const value of [0, 0.5, 0.999]) {
          const tones = contact(act, { material, weight, r: () => value })
          for (const tone of tones) {
            if (tone.wave === 'noise' || Math.max(tone.hz, tone.to ?? 0) <= 1000) continue
            assert.ok(tone.duration <= 0.15, act + ' on ' + material)
          }
        }
      }
    }
  }
})
