import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { stances } from '../../../src/lands/kit/stance.js'
import { lamp } from '../../../src/lands/kit/parts/lamps/lamp.js'
import { gust } from '../../../src/lands/kit/parts/currents/winds.js'
import { open } from '../../helpers/land.mjs'

// A hall with one lamp on a cord, and the same with a wind in it.
const row = '#......................................#\n'
const hall = (things) => ({
  id: 'blown',
  at: [40000, 6596],
  look: {},
  rooms: [
    { at: [0, 0], map: '#'.repeat(40) + '\n' + row.repeat(17) + ('#'.repeat(40) + '\n').repeat(2) },
  ],
  things,
})
const place = { x: 40000 + 320, y: 6596 + 18 * 16 }
const hung = () => lamp({ id: 'lamp', x: place.x, y: 6596 + 16 })
const wind = (dir) => gust({ x: place.x, y: place.y, w: 560, h: 270, dir, speed: 200, grass: false })

test('A lamp on a cord leans with the wind and hangs straight without one', () => {
  const sways = [[], [wind(1)], [wind(-1)]].map((more) => {
    const { run, thing } = open(hall([hung(), ...more]), place)
    run('', 1200)
    return thing('lamp').sway
  })
  assert.equal(sways[0], 0)
  assert.ok(sways[1] > 4 && sways[1] < 13, String(sways[1]))
  assert.ok(sways[2] < -4, String(sways[2]))
})

// Remembers what is painted, to tell two pictures of her apart.
class Frame {
  constructor(width, height) {
    this.pixels = new Uint32Array(width * height)
    this.width = width
  }
  getContext() {
    return this
  }
  getImageData() {
    return { data: this.pixels }
  }
  fillRect(x, y, w, h) {
    for (let r = y; r < y + h; r++)
      this.pixels.fill(
        this.fillStyle === '#000' ? 0xff000000 : 0xffffffff,
        r * this.width + x,
        r * this.width + x + w,
      )
  }
}
const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Frame))
after(() => (globalThis.OffscreenCanvas = original))

test('Her hair blows while she stands in the wind, and only then', () => {
  const base = {}
  const seen = [[], [wind(1)], [wind(-1)]].map((things) => {
    const { h, w, run } = open(hall(things), place)
    run('', 240)
    const show = stances()
    const g = { wild: w, land: null, started: true }
    const now = { dt: 0.1, time: 0, still: true, away: false }
    show(base, g, h, null, now)
    return show(base, g, h, null, now)
  })
  assert.ok(seen[0] === base, 'in still air she is drawn as ever')
  assert.ok(seen[1] !== base && seen[2] !== base && seen[1] !== seen[2])
})
