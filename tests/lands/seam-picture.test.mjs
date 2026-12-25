import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/seam/index.js'
import { peeks } from '../../src/lands/seam/behind/sea.js'
import { readings } from '../../src/lands/seam/behind/library.js'
import { lights } from '../../src/lands/seam/lights.js'
import { music, wetness } from '../../src/lands/seam/sound.js'

// What the land looks and sounds like, as far as rules decide it: who comes behind it and when, what each side has
// in the place of the other, and what is heard where.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const pins = ['pin1', 'pin2', 'pin3']

function seam(col, row, { line = 96, on = [], ...more } = {}) {
  const world = open({ ...def, fresh: { ...def.fresh, at: line } }, { ...at(col, row), ...more })
  for (const name of [...pins, ...on]) world.w.set(world.land, name, true, true)
  Object.assign(world.h, at(col, row))
  const actor = (side, name) => {
    const { far, close } = world.land.state.sides[side]
    return [...far, ...close].find((it) => it.act.name === name)
  }
  /** Somebody comes now, without waiting for his turn. */
  const call = (side, name) => {
    const it = actor(side, name)
    Object.assign(it, { here: true, age: 0, over: false })
    it.act.begin(it, world.w)
    return it
  }
  return { ...world, actor, call }
}

test('Nearly every lamp of the library hangs in the sea as a jellyfish, at the same place', () => {
  const all = lights.flat(Infinity)
  const hung = all.filter((one) => one.hang && one.page === 'now' && one.look !== 'jar')
  const jellies = all.filter((one) => one.skin)
  assert.ok(hung.length >= 14)
  for (const one of jellies) {
    const lamp = hung.find((it) => String(it.square) === String(one.square))
    assert.ok(lamp, one.square + ' has a jellyfish and no lamp')
    assert.equal(one.page, 'wet')
  }
  assert.ok(jellies.length >= hung.length - 5)
})

test('The piano is heard in the library and the glasses in the sea, and at the line both', () => {
  const { w, land, h } = seam(60, 38)
  const mixAt = (col, row) => {
    Object.assign(h, at(col, row))
    return music(w, land).mix
  }
  const [dry, both, wet] = [mixAt(60, 38), mixAt(96, 38), mixAt(118, 38)]
  assert.ok(dry.lead === 1 && dry.second < 0.2)
  assert.ok(wet.lead < 0.1 && wet.second === 1)
  assert.ok(both.lead > 0.4 && both.second > 0.4)
  // In the Hem the border lies flat, and her height decides.
  mixAt(20, 25)
  assert.equal(wetness(w, land), 1)
  mixAt(20, 58)
  assert.equal(wetness(w, land), 0)
  assert.equal(mixAt(150, 52), 0)
})

test('The air of a room is another one on the other side, and always the same list', () => {
  const { w, land, h } = seam(60, 38)
  const room = def.rooms.find((one) => one.name === 'The Tables')
  Object.assign(h, at(84, 38))
  const dry = room.air(w, land)
  assert.ok(room.air(w, land) === dry)
  Object.assign(h, at(116, 38))
  assert.ok(room.air(w, land) !== dry)
  Object.assign(h, at(150, 52))
  assert.equal(room.air(w, land), 'hush')
})

test('The cat rises over the edge of the desk, looks at her, and shuts her eyes for whoever keeps still', () => {
  const { run, call } = seam(104, 36, { line: 40 })
  run('', 60)
  const cat = call('library', 'cat')
  run('', 900)
  assert.equal(cat.up, 1)
  assert.ok(run('', 900, () => cat.greets > 0))
  run('', 3400)
  assert.ok(!cat.here)
})

test('Nobody comes in the sea while she is far away in the library', () => {
  const { run, land, actor } = seam(46, 38, { line: 196 })
  run('', 1200)
  assert.equal(land.state.sides.library.far.filter((it) => it.comes && it.here).length, 0)
  assert.ok(!actor('library', 'cat').here)
})

test('What swims by the windows turns round for whoever sits still, and comes nearer', () => {
  const { run, w, call } = seam(104, 18, { line: 196 })
  run('', 30)
  run('down', 200)
  assert.equal(w.quiet, 1)
  const it = call('sea', 'swimmer')
  const { way } = it
  assert.ok(run('down', 3000, () => it.close))
  assert.equal(it.way, -way)
})

test('It is a whale once the whale is out, and two of them after the second volume', () => {
  for (const [on, many] of /** @type {[string[], number][]} */ ([
    [[], 0],
    [['whale'], 1],
    [['whale', 'whale-two'], 2],
  ])) {
    const { run, call } = seam(104, 18, { line: 196, on })
    run('', 10)
    assert.equal(call('sea', 'swimmer').whales, many)
  }
})

test('She only looks in at the great windows after she has looked into the small ones, and once', () => {
  const { run, w, land, h, actor } = seam(52, 36, { line: 40 })
  const eye = actor('sea', 'herself')
  Object.assign(h, at(52, 36))
  for (let n = 0; n < 200; n++) peeks(land, w, 1 / 120)
  assert.ok(w.on(land, 'peeked'))
  assert.ok(w.meets(eye, eye.comes.when) === false, 'she is still in the water')
  const dry = seam(80, 38, { line: 196, on: ['peeked'] })
  assert.ok(dry.run('', 2400, () => dry.actor('sea', 'herself').here))
  assert.ok(dry.w.kept(dry.actor('sea', 'herself')))
  assert.ok(run)
})

test('The lantern far away is lifted for whoever sits at the edge of the east gallery', () => {
  const { run, w } = seam(112, 18, { line: 130 })
  run('', 30)
  assert.ok(!w.found.has('lantern:seam'))
  run('down', 900)
  assert.ok(w.found.has('lantern:seam'))
})

test('The line in the tiny tank stands where the real one stands', () => {
  const drawn = (line) => {
    const { run, w, land, actor } = seam(168, 38, { line })
    run('', 10)
    const it = actor('library', 'tank')
    const strokes = []
    const b = { d: (tone, x, y, wide, high) => strokes.push([tone, x - Math.round(it.x), wide, high]) }
    it.act.paint(it, b, { w, t: 0, shine() {} })
    assert.ok(land)
    return strokes.find(([tone, , , high]) => tone === '#fff3bb' && high === 16)[1]
  }
  const [west, middle, east] = [40, 110, 160].map(drawn)
  assert.ok(west < middle && middle < east)
})

test('The reader is met in four states', () => assert.equal(readings.length, 4))

test('Books under the vault are heard when they become rays, and stay on their rounds', () => {
  const { run, w, h, land } = seam(80, 38, { line: 80 })
  const heard = []
  const { noise } = w
  w.noise = (name, ...more) => {
    heard.push(name)
    return noise(name, ...more)
  }
  run('', 2400)
  assert.ok(heard.includes('bubble') || heard.includes('flap'))
  assert.ok(h && land)
})

test('With reduced motion whoever passes stands still for a while and is gone', () => {
  for (const [side, name, line] of /** @type {[string, string, number][]} */ ([
    ['library', 'cat', 40],
    ['library', 'glide', 40],
    ['sea', 'swimmer', 196],
    ['sea', 'tiptoe', 196],
    ['sea', 'herself', 196],
  ])) {
    const { g, run, call } = seam(104, 38, { line })
    g.world.reduced = true
    run('', 10)
    const it = call(side, name)
    const { x } = it
    run('', 240)
    assert.equal(it.x, x, name + ' moves')
    run('', 1800)
    assert.ok(!it.here, name + ' stays for good')
  }
})
