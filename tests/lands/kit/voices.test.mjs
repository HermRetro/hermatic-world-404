import test from 'node:test'
import assert from 'node:assert/strict'
import { voiceOf, voices } from '../../../src/lands/sound/voices.js'

test('Two strikes differ even on the same pitch. Bells and calls keep their roots', () => {
  for (const name of Object.keys(voices)) {
    if (name === 'silence') continue
    const one = voiceOf(name, { r: () => 0.19 })
    const two = voiceOf(name, { r: () => 0.81 })
    assert.notDeepEqual(one, two, name)
    if (['bell', 'chime', 'crystal', 'frog', 'right', 'hum', 'organ', 'pluck', 'square'].includes(name))
      assert.equal(one[0].hz, two[0].hz, name)
  }
})

test('A murmur has a voiced centre, a second harmonic and breath, and a frog keeps its key', () => {
  const [root, vowel, air] = voiceOf('voice')
  assert.equal(vowel.hz, root.hz * 2)
  assert.equal(air.wave, 'noise')
  assert.ok(voiceOf('talk').length >= 6)
  const croak = (note) => voiceOf('frog', { note })[0].hz
  assert.ok(Math.abs(croak(5) / croak(0) - 2) < 0.001)
})
