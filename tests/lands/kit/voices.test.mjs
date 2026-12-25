import test from 'node:test'
import assert from 'node:assert/strict'
import { holds } from '../../../src/lands/sound/held.js'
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

test('The high edge of a sound dies early and a struck rim has weight below it', () => {
  for (const name of Object.keys(voices)) {
    for (const note of [0, 4, 9]) {
      for (const pitch of [1, 1.6]) {
        const tones = voiceOf(name, { note, pitch })
        for (const one of tones) {
          if (one.wave === 'noise' || Math.max(one.hz, one.to) <= 700) continue
          assert.ok(one.duration <= 0.18, name)
        }
      }
    }
  }
  for (const name of ['glass-note', 'crystal', 'chime', 'triangle', 'fork-hum', 'whistle', 'bird']) {
    const tones = voiceOf(name, { note: 4 })
    assert.ok(
      tones.some((one) => one.hz <= 500 && one.wave !== 'noise'),
      name,
    )
    assert.ok(
      tones.some((one) => one.hz > 640 && one.wave !== 'noise'),
      name,
    )
  }
})

test('A pipe can move through its upper stops without leaving a high sine behind', () => {
  for (const name of ['drone', 'glass', 'organ', 'wire', 'thread', 'hum', 'radio']) {
    for (let pitch = 0; pitch <= 12; pitch += 0.25) {
      const tones = holds[name]({ pitch, at: 0 }).filter((one) => one.gain)
      assert.ok(tones.length, name)
      assert.ok(
        tones.every((one) => one.wave === 'noise' || one.hz <= 700),
        name,
      )
    }
  }
})
