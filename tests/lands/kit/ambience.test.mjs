import assert from 'node:assert/strict'
import test from 'node:test'
import { airAround } from '../../../src/lands/sound/air.js'
import { airs } from '../../../src/lands/sound/airs.js'
import { voiceNamed } from '../../../src/lands/sound/voices.js'

function room(air) {
  const calls = []
  const go = airAround({ play: (tones, place, bus) => calls.push({ tones, place, bus }) }, () => 0.5)
  return (seconds, how = {}) => {
    calls.length = 0
    for (let i = 0; i < seconds * 60; i++)
      go(1 / 60, { air, night: 0, gust: 0, quiet: 0, tail: 0, rain: 0, ...how })
    return calls.slice()
  }
}

test('A long uninterrupted sit brings one distant visitor, never a clue or a loop', () => {
  for (const { after } of Object.values(airs)) if (after) assert.ok(voiceNamed(after.slice(7)), after)
  const visit = room({ after: 'behind:steps' })
  assert.equal(visit(40).length, 0)
  assert.equal(visit(8, { quiet: 1 }).length, 0)
  visit(1)
  assert.equal(visit(8, { quiet: 1 }).length, 0)
  const calls = visit(35, { quiet: 1 })
  assert.equal(calls.length, 1)
  assert.equal(calls[0].bus, 'ambience')
  assert.ok(calls[0].tones.every((tone) => tone.cutoff <= 700))
  visit(1)
  assert.equal(visit(8, { quiet: 1 }).length, 0)
  assert.equal(visit(11, { quiet: 1 }).length, 1)
  assert.equal(room('hush')(60, { quiet: 1 }).length, 0)
})

test('Wind, rain and night bring different small sounds', () => {
  for (const [when, change] of [
    ['wind', { gust: 1 }],
    ['night', { night: 1 }],
    ['rain', { rain: 1 }],
  ]) {
    const visit = room({ small: [['creak', 2, 1, when]] })
    assert.equal(visit(7).length, 0)
    assert.ok(visit(7, change).length > 0)
  }
})
