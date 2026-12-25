import assert from 'node:assert/strict'
import test from 'node:test'
import { score } from '../../src/lands/still/parts/score.js'
import { cushion } from '../../src/lands/still/parts/alone.js'

test('A stone sounds in reverse from its dent and hangs silently when time stops', () => {
  const land = { left: 0, top: 0, state: {}, kept: {} }
  const it = { ...score(), land }
  const held = new Map()
  const hits = []
  const w = {
    hero: { x: 870, y: 1060 },
    landOf: () => land,
    hold: (_, tone) => held.set(tone.id, tone),
    noise: (name) => hits.push(name),
  }
  it.kind.start(it)
  function at(t, goes) {
    held.clear()
    land.kept.t = t
    land.state.goes = goes
    it.kind.step(it, w)
    return held.get('score-stone')
  }
  const falling = at(19.8, 1)
  assert.ok(falling.gain > 0)
  assert.equal(at(19.8, 0), undefined)
  assert.ok(Math.abs(held.get('score').at - 19.8 / 5) < 1e-8)
  at(20.1, 1)
  assert.deepEqual(at(19.8, -1), falling)
  assert.deepEqual(hits, ['stone', 'stone'])
  at(40, 0)
  assert.equal(held.size, 0)
  for (let i = -16; i <= 0; i++) at(i / 2, 1)
  for (const voice of ['giggle', 'glass', 'spoon', 'fiddle']) assert.ok(hits.includes(voice))
})

test('There is only one last tick in the Watch Room', () => {
  const land = { col0: 0, row0: 0, state: {}, kept: { t: 40 } }
  const it = { ...cushion(), x: 48, y: 388, land }
  const heard = []
  const w = { hero: { x: 48, y: 388 }, noise: (name) => heard.push(name) }
  it.kind.start(it)
  w.hero.x = it.x + 64
  it.kind.step(it, w, 1 / 120)
  assert.deepEqual(heard, ['tick'])
  w.hero.x = it.x
  it.ticks = true
  for (let i = 0; i < 480; i++) it.kind.step(it, w, 1 / 120)
  assert.deepEqual(heard, ['tick'])
})
