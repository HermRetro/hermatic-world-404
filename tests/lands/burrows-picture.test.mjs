import assert from 'node:assert/strict'
import test from 'node:test'
import { behind } from '../../src/lands/burrows/behind.js'
import { furniture } from '../../src/lands/burrows/furniture.js'
import { windows } from '../../src/lands/burrows/look/far.js'
import { withSound } from '../../src/lands/burrows/sounds.js'
import { at, go, x } from '../helpers/burrows.mjs'

// What only stands, shines, breathes and passes in the burrows, and what of it has seen her.

const actor = (game, name) => {
  const { far, close } = game.w.lands.get('burrows').state.behind
  return [...far, ...close].find((one) => one.act.name === name)
}
const layer = (name) => behind.layers.find((one) => one.name === name)
const all = furniture.flat(Infinity)

test('No candle stands on the bare ground, and no two rooms are lit in the same way', () => {
  assert.equal(all.filter((one) => one.look === 'candle').length, 0)
  const byRoom = new Map()
  for (const one of all) {
    // Moss is where nobody has come with a lamp.
    if ((!one.on && !one.cord) || one.look === 'moss') continue
    const room = (one.square[0] / 40 | 0) + ',' + (one.square[1] / 20 | 0) // prettier-ignore
    byRoom.set(room, [...(byRoom.get(room) ?? []), one.on ?? 'cord' + one.cord])
  }
  const kinds = [...byRoom.values()].map((list) => list.sort().join())
  assert.equal(new Set(kinds).size, kinds.length)
})

test('Behind their windows the moles go her way, and they stop to look when she sits down', () => {
  const game = at(56, 55)
  const homes = actor(game, 'homes')
  const seen = () => homes.folk.map((one) => one.u)
  const gone = (before) => (homes.folk[0].u - before[0] + 1920) % 1280 - 640 // prettier-ignore
  let before = seen()
  game.run('right', 60)
  assert.equal(homes.way, 1)
  assert.ok(gone(before) > 0)
  before = seen()
  game.run('left', 60)
  game.run('', 30)
  assert.equal(homes.way, -1)
  assert.ok(gone(before) < 0)
  game.run('down', 900)
  assert.ok(homes.folk.every((one) => one.still))
  assert.ok(windows.includes(homes.dark))
})

test('Three moles put down their hammers when she sits, and lift a lamp towards the bed on the ledge', () => {
  const game = at(56, 55)
  const three = actor(game, 'threesome')
  game.run('', 60)
  assert.equal(three.lift, 0)
  game.run('down', 500)
  assert.equal(three.lift, 1)
  assert.equal(three.way, -1)
  game.run('right', 200)
  assert.equal(three.lift, 0)
  // Something loud makes them wait, and then they go on.
  game.w.call('bell', game.h.x, game.h.y, null, 600)
  game.run('', 4)
  assert.ok(three.wait > 3)
})

test('The wool goes by once in a visit, and it is another part of it each time', () => {
  const game = at(56, 55)
  const wool = () => actor(game, 'passing')
  assert.ok(game.run('', 6000, () => wool().here))
  assert.ok(game.run('', 9000, () => !wool().here))
  game.run('', 3000)
  assert.ok(!wool().here)
})

test('Somebody sews in the blue shaft, waits with the point out while she sits, and starts back from a bell', () => {
  const game = at(135, 68)
  const seam = actor(game, 'seamstress')
  game.run('', 30)
  const { sewn } = seam
  assert.ok(game.run('', 1700, () => seam.sewn > sewn))
  game.run('down', 2400)
  assert.ok(seam.at > 0.7 && seam.at < 1, 'the point is out: ' + seam.at)
  game.w.call('bell', game.h.x, game.h.y, null, 600)
  game.run('down', 60)
  assert.ok(seam.at < 0.5)
})

test('The long ridge is somebody, and it lies as he does', () => {
  const game = at(56, 55)
  const land = game.w.lands.get('burrows')
  const shown = () => ['ridge', 'turned'].map((name) => layer(name).shows(game.w))
  assert.deepEqual(shown(), [1, 0])
  game.w.set(land, 'giant', true, true)
  game.run('', 2)
  assert.deepEqual(shown(), [0, 1])
  // The one at the far end of the bedchamber breathes in while he breathes out.
  land.state.breath.level = 1
  assert.ok(layer('ridge').sways(game.w) < -2 && Math.abs(layer('other').sways(game.w)) < 0.1)
  land.state.breath.level = 0
  assert.ok(Math.abs(layer('ridge').sways(game.w)) < 0.1 && layer('other').sways(game.w) < -2)
})

test('From the bridge one sees the lantern, and it is found by sitting there', () => {
  const game = at(62, 30)
  assert.ok(!game.w.found.has('lantern:burrows'))
  game.run('down', 700)
  assert.ok(game.w.found.has('lantern:burrows'))
})

test('Whoever sits in the daylight sees two ears on it, for a while and not for good', () => {
  const game = at(18, 15)
  const light = game.w.lands.get('burrows').things.find((one) => one.ears !== undefined)
  game.run('', 120)
  assert.equal(light.ears, 0)
  assert.ok(game.run('down', 900, () => light.ears > 0.95))
  assert.ok(game.run('down', 1800, () => light.ears === 0))
})

test('In the kitchen all eyes are on her, and on the grey mouth while she sits; a bell shuts them', () => {
  const game = at(58, 74)
  go(game, 57, 72)
  const eyes = game.w.lands.get('burrows').things.find((one) => one.pairs)
  game.run('', 500)
  assert.ok(eyes.lids.filter((one) => one === 1).length > 2)
  assert.ok(Math.abs(eyes.at.x - game.h.x) < 1)
  game.run('down', 300)
  assert.ok(Math.abs(eyes.at.x - (x(51) - 8)) < 1)
  game.w.call('bell', game.h.x, game.h.y, null, 600)
  game.run('down', 60)
  assert.ok(eyes.lids.every((one) => one === 0))
})

test('With reduced motion hills lie still, nobody walks, and everything is there all the same', () => {
  const game = at(56, 55)
  game.g.world.reduced = true
  game.run('', 1)
  for (const name of ['ridge', 'turned', 'other']) assert.ok(!layer(name).sways(game.w))
  game.run('', 60)
  const homes = actor(game, 'homes')
  const before = homes.folk.map((one) => one.u)
  assert.ok(homes.folk.every((one) => one.still))
  game.run('', 300)
  assert.deepEqual(
    homes.folk.map((one) => one.u),
    before,
  )
})

test('Every room has its own music, and with the nurse it is nothing but the lullaby', () => {
  const of = (col, row) => withSound({ at: [col, row] })
  assert.deepEqual(of(2, 3).music, {
    mix: { lead: 0.7, second: 0, floor: 0, beat: 0, run: 0 },
    tune: 'lullaby',
    stays: 0.55,
  })
  const land = {}
  const works = of(3, 1).music
  assert.equal(works({ on: () => false }, land).mix.run, 0)
  assert.equal(works({ on: () => true }, land).mix.run, undefined)
  assert.deepEqual(of(0, 4).air, {})
  assert.equal(of(0, 4).music.mix, 0)
  assert.notEqual(of(3, 4).music.room, undefined)
})

test('Where nobody touches anything, no noise comes more than twice a second', () => {
  for (const [col, floor] of [
    [56, 15],
    [20, 51],
    [100, 55],
    [57, 72],
    [100, 75],
    [60, 90],
  ]) {
    // prettier-ignore
    const game = at(col, floor)
    const heard = {}
    const { noise } = game.w
    game.run('', 60)
    game.w.noise = (name, ...more) => {
      heard[name] = (heard[name] ?? 0) + 1
      return noise.call(game.w, name, ...more)
    }
    game.run('', 1200)
    for (const [name, times] of Object.entries(heard))
      assert.ok(times <= 40, name + ' at ' + col + ',' + floor + ' came ' + times + ' times')
  }
})

test('Whoever walks by before the picture stays in his hall', () => {
  const game = at(108, 56)
  const one = game.w.lands.get('burrows').state.behind.close.find((it) => it.act.name === 'passing')
  assert.ok(
    game.run('down', 4000, () => one.gone > 300),
    'he comes',
  )
  assert.equal(one.clear, 1)
  go(game, 128, 56)
  game.run('', 80)
  assert.ok(one.shown === 0 || one.clear === 0)
})
