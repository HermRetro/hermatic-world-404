// The browser ear uses playwright to render real Web Audio, including the final output.
import assert from 'node:assert/strict'
import test from 'node:test'
import { listener, measure } from '../../../tools/lands/listen.mjs'
import { keysOf } from '../../../tools/lands/keys.mjs'

const db = (value) => 20 * Math.log10(value)

test('The opening, the road and a cave leave room above a clear walking level', async (t) => {
  const ear = await listener({ bench: 'sound' })
  t.after(() => ear.close())
  for (const scene of [
    { keys: keysOf(':1440') },
    { keys: keysOf('right:720 right+jump:120 right:600') },
    { land: 'sound', x: 16520, y: 6660, keys: keysOf(':1440 down:1200') },
  ]) {
    const h = await ear.scene(scene)
    const sides = [h.left, h.right]
    const start = measure(sides, 0, h.rate * 12)
    const level = db(start.level)
    assert.ok(level > -31 && level < -17, 'first twelve seconds at ' + level + ' dBFS')
    assert.ok(db(h.peak) <= -2, 'peak ' + db(h.peak))
    if (scene.land) {
      const sat = measure(sides, h.rate * 16)
      assert.ok(sat.level < start.level && db(sat.level) > -48, 'slipped to ' + db(sat.level))
    }
  }
  // Give each sole a second of its own at full strength, before stride gain.
  const floors = (await ear.names()).filter((name) => name.startsWith('step '))
  const walk = await ear.voices(floors, { gap: 1 })
  for (const [i, name] of floors.entries()) {
    const peak = db(measure([walk.left, walk.right], i * walk.rate, (i + 1) * walk.rate).peak)
    assert.ok(peak > -23 && peak < -9, name + ' peaked at ' + peak)
  }
  assert.deepEqual(ear.problems, [])
})
