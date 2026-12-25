// A browser throws at a pitch or a length that is no number, and the game would stand still with it.
import assert from 'node:assert/strict'
import test from 'node:test'
import { step } from '../../../src/game/index.js'
import { lands } from '../../../src/lands/places.js'
import { acts, contact } from '../../../src/lands/sound/contact.js'
import { holds } from '../../../src/lands/sound/held.js'
import { landSound } from '../../../src/lands/sound/index.js'
import { leftOut, output } from '../../../src/lands/sound/output.js'
import { voiceOf, voices } from '../../../src/lands/sound/voices.js'
import { open } from '../../helpers/land.mjs'

const place = { gain: 1, pan: 0, cutoff: 16000, tail: 0 }

function listener() {
  const notes = []
  leftOut.clear()
  return { notes, sound: { note: (one) => notes.push(one), update() {} } }
}

test('A sound without a number for its pitch, length or volume is left out, and the next one is heard', () => {
  const { notes, sound } = listener()
  const out = output(sound)
  const good = { hz: 440, duration: 0.1, gain: 0.1 }
  for (const wrong of [{ hz: NaN }, { duration: undefined / 2 }, { gain: Infinity }, { to: 0 }])
    out.play([good, { ...good, ...wrong }], place)
  out.play([good], { ...place, pan: NaN })
  out.hold('wire', [{ hz: NaN, gain: 1 }], place)
  assert.equal(notes.length, 0)
  assert.deepEqual(
    [...leftOut],
    ['play hz', 'play duration', 'play gain', 'play to', 'play pan', 'hold hz'],
  )
  out.play([good], place)
  assert.equal(notes.length, 1)
})

test('Every sound there is has numbers for everything', () => {
  const { sound } = listener()
  const out = output(sound)
  for (const chance of [0, 0.5, 0.999])
    for (const note of [-12, 0, 0.5, 12]) {
      const r = () => chance
      for (const name of Object.keys(voices))
        for (const duration of [undefined, 0.2, 6]) out.play(voiceOf(name, { r, note, duration }), place)
      for (const act of acts) out.play(contact(act, { r }), place)
      for (const make of Object.values(holds)) out.hold('one', make({ pitch: note, at: 3.4 }), place)
    }
  assert.deepEqual([...leftOut], [])
})

// She stands for a while beside everything there is; whatever stirs by itself every so often does so at once.
function spots(land) {
  const list = []
  for (const it of land.things)
    if (!list.some(({ x, y }) => Math.abs(x - it.x) < 220 && Math.abs(y - it.y) < 130)) list.push(it)
  return list.map(({ x, y }) => ({ x, y }))
}

for (const id of [...lands.map((land) => land.id), 'road'].filter((id, n, all) => all.indexOf(id) === n))
  test('Whatever sounds by itself in ' + id + ' has numbers for everything', () => {
    const { notes, sound } = listener()
    const { g, w, h, land, run } = open(id, {})
    const ears = landSound({ sound })
    const weather = { wind: 0, rain: 0, darkness: 0 }
    const wrong = new Set()
    for (const { x, y } of spots(land)) {
      Object.assign(h, { x, y, vx: 0, vy: 0, hold: null, ground: null })
      for (const it of land.things) if (it.self) it.idle = it.self
      for (let n = 0; n < 24; n++) {
        run()
        const heard = w.noises.map((one) => one.sound)
        ears.update(g, step, null, weather)
        for (const one of leftOut) wrong.add(one + ' of ' + heard)
        leftOut.clear()
      }
    }
    assert.deepEqual([...wrong], [])
    assert.ok(notes.length > 0)
  })
