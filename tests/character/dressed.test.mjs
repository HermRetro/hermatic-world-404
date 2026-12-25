import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { figure, picture } from '../../src/character/figure.js'
import { garments } from '../../src/character/wardrobe.js'
import { dressed } from '../../src/character/dressed.js'
import { between } from '../../src/character/between.js'
import { climbing, laddering } from '../../src/character/climbing.js'
import { against, striding } from '../../src/character/gait.js'
import { aloft } from '../../src/character/leaps.js'
import { lifting } from '../../src/character/acts.js'
import * as as from '../../src/character/stances.js'
import { stances } from '../../src/lands/kit/stance.js'
import { open } from '../helpers/land.mjs'
import bench from '../lands/benches/stances.js'

class Frame {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.pixels = new Uint8Array(width * height)
  }
  getContext() {
    return this
  }
  fillRect(x, y, w, h) {
    for (let row = y; row < y + h; row++)
      this.pixels.fill(this.fillStyle === '#000' ? 1 : 2, row * this.width + x, row * this.width + x + w)
  }
}
const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Frame))
after(() => (globalThis.OffscreenCanvas = original))

const turns = (count, make) => Array.from({ length: count }, (_, i) => make(i / count))
const onFeet = {
  stand: [as.stand(), as.stand(1)],
  walk: turns(14, (u) => striding({ foot: 0, gone: Math.round(u * 14), half: 14, vigour: 0 })),
  lean: [against({})],
  sit: [as.sit(), as.record()],
  crawl: turns(16, as.crawl),
  lie: turns(12, as.lie),
}
const inTheAir = {
  run: turns(11, (u) => striding({ foot: 1, gone: Math.round(u * 44), half: 44, vigour: 1 })),
  jump: [-1, 0, 1].map(aloft),
  climb: [...turns(12, climbing), ...turns(12, laddering)],
  hang: [as.hang(), as.pump(0.5), as.dangle(), as.glide()],
  swim: [...turns(14, as.tread), ...turns(18, as.stroke), ...turns(10, as.dive)],
  lift: turns(12, (u) => lifting([-6, 38]).over(as.stand(), u)),
}

test('Every garment fits every pose: nothing is cut off, and on her feet she stands on her line', () => {
  for (const wears of garments)
    for (const [name, poses] of Object.entries({ ...onFeet, ...inTheAir }))
      for (const [n, one] of poses.entries()) {
        const { pixels } = picture(figure(dressed(one, wears)))
        const where = wears + ' ' + name + ' ' + n
        assert.notDeepEqual(pixels, picture(figure(one)).pixels, where)
        for (let i = 0; i < 104; i++)
          assert.ok(
            !pixels[i] && !pixels[i * 104] && !pixels[i * 104 + 103] && !pixels[103 * 104 + i],
            where,
          )
        if (name in onFeet) assert.equal(Math.floor(pixels.findLastIndex(Boolean) / 104), 93, where)
      }
})

test('An unknown garment and none at all leave her as she is', () => {
  const pose = as.stand()
  assert.ok(dressed(pose, 'scarf') === pose)
  assert.ok(dressed(pose, null) === pose)
})

test('In a cloak she runs, climbs and stands in it, and takes it off without a trace', () => {
  const game = open(bench, { x: 60850, y: 6676 })
  const draw = stances()
  const base = new Frame(104, 104)
  let time = 0
  const film = (keys, frames) =>
    Array.from({ length: frames }, () => {
      game.run(keys, 2)
      time += 1 / 60
      return draw(base, game.g, game.h, undefined, { dt: 1 / 60, time, still: false, away: false })
    })
  film('', 5)
  game.h.wears = 'cloak'
  for (const keys of ['', 'left', 'left+jump']) for (const one of film(keys, 40)) assert.ok(one !== base)
  assert.ok(new Set(film('left', 60)).size >= 6)
  game.h.hold = { kind: 'rope', travel: 0, step: (h) => (h.hold.travel += 2) }
  assert.ok(new Set(film('up', 60)).size >= 6)
  game.h.hold = null
  game.h.wears = null
  assert.ok(film('', 60).at(-1) === base)
})

test('In lead boots she runs, jumps and dives, and every step between two poses can be drawn', () => {
  for (const [name, poses] of Object.entries({ ...onFeet, ...inTheAir }))
    for (const [n, one] of poses.entries()) {
      const pose = dressed(one, 'boots')
      assert.equal(pose.arms.length, 2, name + ' ' + n)
      for (const k of [0.3, 0.7]) {
        assert.ok(figure(between(pose, as.stand(), k)), name + ' ' + n)
        assert.ok(figure(between(as.stand(), pose, k)), name + ' ' + n)
      }
    }
})
