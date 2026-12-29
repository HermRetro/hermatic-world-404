import assert from 'node:assert/strict'
import test from 'node:test'
import { newGame, present } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { equip, equipped, movePocket, owns, pockets } from '../../src/game/inventory.js'
import { open } from '../helpers/land.mjs'
import { map, one } from '../helpers/room.mjs'
import { at } from '../../src/lands/kit/place.js'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { button } from '../../src/lands/kit/parts/switches/button.js'
import { plate } from '../../src/lands/kit/parts/switches/plate.js'
import { socket } from '../../src/lands/kit/parts/sockets/socket.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { rings } from '../../src/lands/kit/parts/instruments/rings.js'
import { chime } from '../../src/lands/kit/parts/tapes/chime.js'
import { windAt } from '../../src/lands/kit/parts/currents/winds.js'

const all = ['gear:cable', 'gear:handheld', 'gear:umbrella', 'item:ink', 'item:fork', 'item:key', 'item:lens', 'item:flag']
function room(things = [], text = map()) {
  const game = open(one(text, {}, {}, { things }), { x: 80000 + 8 * 16 + 8, y: 6404 + 17 * 16, found: all })
  game.run('', 4)
  return game
}

test('A new coat has thread. An old save with a missing or returned instrument never equips it', () => {
  const g = newGame()
  present(g)
  const w = g.wild
  assert.deepEqual(pockets.filter((id) => owns(w, id)), ['bobbin'])
  assert.equal(equip(w, 'key'), false)
  w.set(null, w.agreed.lens, true)
  assert.equal(equip(w, 'lens'), true)
  assert.equal(equipped(w), 'lens')
  w.set(null, w.agreed.lens, false)
  assert.equal(equipped(w), 'bobbin')
  assert.equal(equip(w, 'constructor'), false)
  w.found.add('item:flag')
  assert.equal(equip(w, 'flag'), true)
  const save = new Map()
  const storage = { getItem: (k) => save.get(k), setItem: (k,v) => save.set(k,v) }
  assert.ok(saveProgress(g, storage))
  const reloaded = loadProgress(storage)
  present(reloaded)
  assert.equal(equipped(reloaded.wild), 'flag')
  assert.equal(movePocket(reloaded.wild, 6, 1, 0), 0)
  assert.equal(movePocket(reloaded.wild, 0, 0, -1), 6)
})

test('The bobbin hits the nearest knob in front of her. Wall, direction and page all matter', () => {
  const switches = () => [
    at(7, 17, lever({ sets: 'behind' })),
    at(10, 17, lever({ sets: 'old', era: 'then' })),
    at(12, 17, lever({ sets: 'first' })),
    at(14, 17, lever({ sets: 'last' })),
  ]
  for (const block of [true, false]) {
    const { w, land, run } = room(switches(), block ? map([11, 16, '='], [11,17,'=']) : map())
    run('tool', 10)
    assert.equal(!!w.on(land, 'first'), !block)
    for (const id of ['behind', 'last', 'old']) assert.ok(!w.on(land, id), id)
    assert.equal(w.gear.tools.pocket.last.hit, !block)
    if (block) assert.ok(w.gear.tools.pocket.last.x <= 80000 + 11 * 16)
  }
})

test('An ordinary crate can be reeled off a ledge or blown back onto it', () => {
  const { thing, run, w } = room([at(13, 17, crate({ id: 'box' }))])
  const box = thing('box')
  const x = box.x
  run('tool', 60)
  assert.ok(box.x < x - 10)
  equip(w, 'umbrella')
  run('tool', 24)
  assert.ok(w.gear.tools.umbrella.open > 0.9)
  assert.ok(windAt(w, x, box.y) > 0)
  run('', 70)
  assert.ok(box.x > x)
  run('', 80)
  assert.equal(windAt(w, x, box.y), 0)
})

test('The wind-up key delays a button while her ink stays on the plate. Neither is permanent', () => {
  const { g, w, run, h, land } = room([
    at(8, 17, plate({ id: 'weight', sets: 'low', most: 1 })),
    at(10, 17, button({ sets: 'high', seconds: 2 })),
  ])
  assert.ok(w.on(land, 'low'))
  equip(w, 'ink')
  run('tool')
  assert.ok(!w.on(land, 'low'), 'two bodies are too heavy')
  equip(w, 'key')
  run('tool')
  run('right', 80)
  assert.ok(w.on(land, 'low') && !w.on(land, 'high'))
  assert.ok(h.x - w.gear.tools.pocket.print.x > 90)
  run('', 290)
  assert.ok(w.on(land, 'low') && w.on(land, 'high'))
  run('', 260)
  assert.ok(!w.on(land, 'high'))
  const { kept } = w.memories()
  w.restore([...w.found], kept)
  assert.equal(equipped(g.wild), 'key')
  assert.ok(!w.gear.tools.pocket.print)
  run('', 10)
  assert.ok(!w.on(land, 'low'))
})

test('A fork takes the pitch she heard. A glass answers through the air', () => {
  const { w, run, land, thing } = room([
    at(8, 17, chime({ id: 'voice', note: 4 })),
    at(13, 17, rings({ id: 'jar', sets: 'gone' })),
  ])
  run('use')
  assert.ok(w.notes.some(n => n.note === 4))
  equip(w, 'fork')
  run('right', 18)
  run('tool')
  assert.equal(w.notes.at(-1).note, 4)
  assert.ok(thing('jar').struck > 0)
  run('', 180)
  assert.ok(w.on(land, 'gone'))
})

test('The lens casts real cold light and takes it away. The flag carries a whistle', () => {
  const { w, h, run } = room()
  equip(w, 'lens')
  run('tool')
  const x = h.x + 100
  assert.ok(w.lit(x, h.y - 18) > 0.8)
  assert.equal(w.lit(x, h.y - 18, true), 0)
  run('tool')
  assert.equal(w.lit(x, h.y - 18), 0)
  equip(w, 'flag')
  run('tool')
  assert.ok(w.rings.some(c => c.name === 'whistle' && c.by === h))
})

test('A handheld can open at the very lever that used to take the press', () => {
  const { h, run, w, land } = room([at(8, 17, lever({ sets: 'gate' }))])
  equip(w, 'handheld')
  run('tool', 50)
  assert.ok(h.old)
  assert.ok(!w.on(land, 'gate'))
  run('', 10)
  assert.ok(!h.old)
  run('use')
  assert.ok(w.on(land, 'gate'))
})

test('The link cable reaches past her arm and a double tug brings a completed circuit back', () => {
  const { run, w, thing, land } = room([
    at(11, 17, socket({ id: 'a', gives: 'power' })),
    at(15, 17, socket({ id: 'b', takes: 'power', sets: 'lit' })),
  ])
  equip(w, 'cable')
  run('tool')
  assert.ok(w.gear.tools.cable.holds(thing('a')))
  run('right', 47)
  run('tool', 10)
  assert.ok(w.on(land, 'lit'))
  run('right', 64)
  run('tool', 10)
  assert.ok(w.on(land, 'lit'))
  run('tool', 10)
  assert.ok(!w.on(land, 'lit'))
})
