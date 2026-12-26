import assert from 'node:assert/strict'
import test from 'node:test'
import { at } from '../helpers/burrows.mjs'

test('Nowhere is it silent for longer than twenty seconds, and nothing sounds without a stop', () => {
  const rooms = [[61, 15], [61, 5], [15, 54], [15, 48], [6, 54], [13, 66], [110, 91], [104, 15]] // prettier-ignore
  for (const [c, floor] of rooms) {
    const game = at(c, floor)
    const { h, w } = game
    const heard = []
    const { noise } = w
    w.noise = (name, u, v, ...more) => {
      if (Math.abs(u - h.x) < 330 && Math.abs(v - h.y) < 190) heard.push(w.time)
      return noise(name, u, v, ...more)
    }
    const begun = w.time
    game.run('', 40 * 120)
    const gaps = [...heard, w.time].map((time, n) => time - (heard[n - 1] ?? begun))
    assert.ok(Math.max(...gaps) < 20, c + ',' + floor + ' is silent for ' + Math.max(...gaps))
    assert.ok(heard.length < 200, c + ',' + floor + ' has ' + heard.length + ' sounds')
  }
})
