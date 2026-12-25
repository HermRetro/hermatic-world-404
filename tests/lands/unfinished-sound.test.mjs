import assert from 'node:assert/strict'
import test from 'node:test'
import { thought } from '../../src/lands/unfinished/parts/thought.js'
import { playSong } from '../../src/lands/unfinished/parts/whole-song.js'
import { lastLine } from '../../src/lands/unfinished/sound.js'

test('The pencil speaks once before the wall, without needing a picture', () => {
  const ideas = [
    [
      {
        line: [
          [2, 4],
          [2, 50],
        ],
      },
    ],
  ]
  const it = { ...thought({ ideas }), x: 10, y: 20 }
  it.kind.start(it)
  const heard = []
  const w = { time: 0, noise: (name, x, y) => heard.push([name, x, y, w.time]) }
  for (let i = 1; i <= 240; i++) {
    w.time = i / 120
    it.kind.step(it, w, 1 / 120)
  }
  assert.deepEqual(heard, [['pencil', 12, 24, 166 / 120]])
})

test('The country keeps its first pluck when the headphones slip', () => {
  assert.equal(lastLine.mix, 0)
  const heard = []
  const song = { at: 0 }
  const w = { hold() {}, noise: (name, x, y, tone) => heard.push([name, tone.note]) }
  const here = { x: 0, y: 0 }
  for (let i = 0; i < 240; i++) playSong(song, w, 1 / 120, 0.1, here)
  assert.deepEqual(heard, [])
  for (let i = 0; i < 60; i++) playSong(song, w, 1 / 120, 0.3, here)
  assert.deepEqual(heard, [['pluck', 0]])
})
