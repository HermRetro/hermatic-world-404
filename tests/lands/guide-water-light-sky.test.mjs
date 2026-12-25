import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import bench, { rooms } from './benches/guide-water-light-sky.js'

// Every room of the chapter, played once with keys.

const second = 120
const read = (name) => readFileSync(new URL(name, import.meta.url), 'utf8')

/** Her in a room of the chapter, standing on the square whose first solid row is `row`. */
function enter(name, col, row, more = {}) {
  const def = rooms[name]
  const it = open(def, { x: def.at[0] + col * 16 + 8, y: def.at[1] + row * 16, ...more })
  const { h, land, w } = it
  const across = () => (h.x - land.left) / 16
  const down = () => (h.y - land.top) / 16
  /** Holds keys until she is past a column, or fails. */
  const until = (keys, col, side = 1) =>
    assert.ok(
      it.run(keys, 8 * second, () => (across() - col) * side > 0),
      `${name}: she got no further than ${across()}`,
    )
  const take = () => {
    it.run('', 30)
    it.run('use')
    assert.ok(w.gear.tools.stick.lit, 'she has a burning stick')
  }
  return { ...it, across, down, until, take }
}

test('The chapter and the bench say the same', () => {
  const plain = (text) => text.replace(/\s+/g, '').replace(/,([)\]}])/g, '$1')
  const known = plain(read('./benches/guide-water-light-sky.js'))
  const blocks = [...read('../../docs/parts/water-light-sky.md').matchAll(/```js\n(.*?)```/gs)]
  const ours = blocks.map(([, text]) => text).filter((text) => text.startsWith('// room '))
  assert.ok(ours.length >= Object.keys(rooms).length)
  for (const text of ours) {
    const [first, ...rest] = text.split('\n')
    assert.ok(rooms[first.slice(8).trim()], first)
    assert.ok(known.includes(plain(rest.join('\n')).replace(/,$/, '')), first)
  }
})

test('The bench raises every room', () => {
  const { w } = open(bench, { x: bench.at[0] + 40, y: bench.at[1] + 70 })
  for (const { id } of Object.values(rooms)) assert.ok(w.lands.has(id), id)
})

test('pit: the water lifts her out', () => {
  const { run, until, h, down } = enter('pit', 12, 5)
  until('right', 16)
  run('', second)
  assert.ok(down() > 10.5)
  run('right+jump', 60)
  run('', 60)
  assert.ok(down() > 10.5, 'dry it is too deep to jump out of')
  until('left', 17, -1)
  run('use')
  run('', 5 * second)
  assert.ok(h.swimming)
  run('right', 2 * second)
  until('right+jump', 27)
  assert.ok(down() < 5.1)
})

test('waters: one falls while the other rises', () => {
  const { run, until, thing } = enter('waters', 3, 5)
  const [left, right] = [thing('left'), thing('right')]
  const [high, low] = [left.level, right.level]
  until('right', 17.8)
  until('right+jump', 19)
  run('', 60)
  run('use')
  run('', 3 * second)
  assert.equal(left.level, low)
  assert.equal(right.level, high)
  until('right', 32.5)
  until('right+jump', 35)
})

test('waters: whoever falls into the low one finds a lever there', () => {
  const { run, until, down } = enter('waters', 25, 5)
  run('', 2 * second)
  assert.ok(down() > 13)
  until('left', 23, -1)
  run('use')
  run('', 3 * second)
  run('right', 2 * second)
  until('right+jump', 35)
})

test('raft: from the crate she reaches the ledge', () => {
  const { run, until, thing, h, down } = enter('raft', 8, 8)
  run('use')
  run('', 5 * second)
  until('right', 22.4)
  run('right+jump', 60)
  run('', 30)
  assert.ok(h.ground === thing('raft'))
  run('right+jump', 60)
  run('right', 30)
  assert.equal(Math.round(down()), 5)
})

test('dip: the brambles only burn once the water is gone', () => {
  const { run, until, take, thing, w } = enter('dip', 3, 5)
  take()
  const thicket = thing('thicket')
  thicket.kind.kindle(thicket, w, thicket.x, thicket.y)
  assert.equal(thicket.since, -1, 'wet')
  until('right', 9.5)
  run('use')
  run('', 2 * second)
  until('right', 35)
  assert.ok(w.kept(thicket))
})

test('torches: three fires open the gate, for good', () => {
  const { run, until, take, w, land } = enter('torches', 3, 6)
  run('', 60)
  assert.ok(w.dark > 0.4)
  take()
  until('right', 36)
  for (const name of ['a', 'b', 'c']) assert.ok(w.found.has('on:' + land.id + '/' + name))
})

test('fuse: the flame runs up to where she cannot reach', () => {
  const { until, take, thing } = enter('fuse', 3, 10)
  take()
  until('right', 36)
  assert.ok(thing('high').lit)
})

test('rope: what hung on it comes down', () => {
  const { until, take, thing, run } = enter('rope', 3, 9)
  run('right', 4 * second)
  assert.ok(thing('rope').since < 0)
  until('left', 5, -1)
  take()
  until('right', 36)
})

test('spout: a crate on the shelf keeps the fire dry', () => {
  const { run, until, take, thing, w, h, down } = enter('spout', 5, 10)
  take()
  until('right', 21)
  assert.ok(!w.gear.tools.stick.lit, 'the falling water puts it out')
  until('left', 3.6, -1)
  run('use')
  assert.ok(w.carried === thing('lid'))
  until('right', 17)
  run('right+jump', second, () => down() < 6.9 && h.vy > 0)
  run('', 60)
  until('left', 20.7, -1)
  run('', 20)
  run('down+use', 40)
  run('', 60)
  until('left', 5.5, -1)
  assert.equal(thing('fall').end, thing('lid').y - 16)
  take()
  until('right', 37)
})

test('ice: she carries the fire over the pond', () => {
  const { run, until, take, w } = enter('ice', 3, 6)
  take()
  until('right', 9)
  run('use')
  run('', 2 * second)
  until('right', 36)
  assert.ok(w.gear.tools.stick.lit)
})

test('current: against it she gets nowhere', () => {
  const { run, until, across } = enter('current', 5, 6)
  run('right', 8 * second)
  assert.ok(across() < 10)
  until('left+jump', 6, -1)
  until('left', 5, -1)
  run('use')
  run('right', 5 * second)
  until('right+jump', 34)
})

test('under: down through one pond and up through the other', () => {
  const { run, until, h, down } = enter('under', 5, 5)
  until('right', 12)
  run('', 40)
  run('down', 1.6 * second)
  run('', 60)
  assert.ok(h.turned)
  run('right', 1.6 * second)
  run('right+jump', 40)
  run('', second, () => h.ground)
  until('right', 20)
  assert.ok(h.ground && Math.round(down()) === 9, 'she walks along the roof')
  until('right', 27)
  run('', 60)
  run('down', 1.6 * second)
  run('', 60)
  assert.ok(!h.turned)
  run('right', 1.6 * second)
  until('right+jump', 33)
  assert.ok(down() < 5.1)
})

test('mirror: only one lever is there in the water', () => {
  const { run, until, thing } = enter('mirror', 4, 6)
  run('', 2)
  assert.deepEqual(
    ['at/12,5', 'at/20,5', 'at/28,5'].map((name) => thing(name).layer >= 100),
    [true, false, true],
  )
  until('right', 20)
  run('use')
  until('right', 38)
})

test('night: she lets the hours go by and the gate opens', () => {
  const { run, until, w, across } = enter('night', 5, 8)
  run('right', 4 * second)
  assert.ok(across() < 30)
  until('left', 7, -1)
  run('up+down', 9 * second)
  assert.ok(w.hour() > 20)
  until('right', 36)
})

test('rain: it fills the cistern', () => {
  const { run, until, w } = enter('rain', 5, 6)
  run('use')
  run('', 2 * second)
  assert.equal(w.weather(), 'rain')
  run('', 6 * second)
  run('right', 6 * second)
  until('right+jump', 28)
})

test('quiet: the lights come up while she sits', () => {
  const { run, until, h, w, land } = enter('quiet', 5, 7)
  const seen = () => w.lit(land.left + 17.5 * 16, land.top + 6 * 16)
  run('', second)
  assert.equal(seen(), 0)
  run('down', 2 * second)
  assert.ok(seen() > 0.9)
  for (const edge of [9.6, 19.6, 29.6]) {
    until('right', edge)
    run('right+jump', second, () => !!h.ground)
  }
  until('right', 36)
})

// ---- Examples of single parts

test('ball: she swims in it, and it takes her along', () => {
  const { run, until, h, thing } = enter('ball', 2, 9)
  run('', 3 * second)
  until('right', 9)
  run('right+jump', second)
  run('', 2 * second)
  const { ball } = thing('drop').all[0]
  assert.ok(h.swimming)
  assert.ok(Math.abs(h.x - ball.x) < ball.r)
})

test('lights: a short fire goes out, and hay hands it on', () => {
  const { run, until, w, land, thing } = enter('lights', 12, 12)
  assert.ok(w.on(land, 'short'))
  run('', 7 * second)
  assert.ok(!w.on(land, 'short'))
  until('right', 16.5)
  run('use')
  run('', 2 * second)
  assert.equal(thing('at/16,9').level, 0, 'dark behind the pane')
  w.gear.tools.stick.take()
  until('right', 28.6)
  run('', 4 * second)
  assert.equal(thing('heap').since, Infinity)
})

test('wading: a stick goes out where she swims, a lantern where she dives', () => {
  const first = enter('wading', 3, 6)
  first.take()
  first.run('right', 2 * second)
  assert.ok(first.h.swimming && !first.w.gear.tools.stick.lit)
  assert.ok(first.w.on(first.land, 'deep'))
  const { run, until, thing } = enter('wading', 7, 6)
  until('right', 8.6)
  run('use')
  run('right', 1.5 * second)
  assert.ok(thing('lantern').lit)
  run('down', 60)
  assert.ok(!thing('lantern').lit)
})

test('hours: a place with an evening of its own', () => {
  const { run, until, w, land } = enter('hours', 10, 8)
  assert.equal(w.hour(), 18.5)
  assert.equal(w.weather(), 'fog')
  until('right', 27)
  const from = w.sky.clock()
  run('up+down', 4 * second)
  assert.ok(w.sky.clock() > from + 1)
  w.sky.setHour(4)
  run('', 6 * second)
  assert.equal(land.kept.beats, 1)
})
