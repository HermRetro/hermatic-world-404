import assert from 'node:assert/strict'
import test from 'node:test'
import { fold } from '../../src/lands/blank/look/places.js'
import { plucked } from '../../src/lands/blank/music.js'
import { windows } from '../../src/lands/blank/parts/windows/index.js'
import { behind, voiceOf } from '../../src/lands/sound/voices.js'

test('The same marks behind the paper sound once each and an octave lower', () => {
  const foot = {}
  const it = { ...plucked, land: { state: { foot } } }
  const notes = []
  const w = {
    hero: { x: fold, y: 0 },
    noise(name, x, y, tone) {
      const tones = voiceOf(name.split(':').at(-1), tone)
      notes.push((name.startsWith('behind:') ? behind(tones) : tones)[0].hz)
    },
  }
  it.kind.start(it)
  it.kind.step(it, w)
  assert.deepEqual(notes, [])
  for (const side of [1, -1]) {
    w.hero.x = fold + side * 16
    for (const col of [1, 2, 3, 4]) {
      foot.on = { col, row: 8 * col }
      it.kind.step(it, w)
      it.kind.step(it, w)
    }
  }
  assert.equal(notes.length, 8)
  for (let i = 0; i < 4; i++) assert.ok(Math.abs(notes[i] / 2 - notes[4 + i]) < 0.001)
})

test('Only a nearby open window can be heard, and it leaves room between calls', () => {
  const it = { ...windows[1], land: { kept: { open: 1 }, state: {} } }
  const heard = []
  const w = {
    hero: { x: it.x - it.w / 2 - 49, y: it.y },
    time: 0,
    found: new Set(),
    noise: (name) => heard.push(name),
  }
  it.kind.start(it, w)
  it.kind.step(it, w, 1 / 120)
  assert.deepEqual(heard, [])
  w.hero.x += 2
  it.kind.step(it, w, 1 / 120)
  w.time = 29
  it.kind.step(it, w, 1 / 120)
  assert.deepEqual(heard, [it.view.sound])
})
