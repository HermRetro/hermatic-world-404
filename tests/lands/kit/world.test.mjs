import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync } from 'node:fs'
import { inspect } from 'node:util'
import { lands as places } from '../../../src/lands/places.js'
import { action, newGame, respawn } from '../../../src/game/index.js'
import { ring } from '../../../src/lands/kit/ring.js'
import { floorAt } from '../../../src/trails/atlas.js'
import { look } from '../../helpers/look.js'
import { at } from '../../../src/lands/kit/place.js'
import { lands } from '../../../src/stream/rules.js'
import { open } from '../../helpers/land.mjs'

// What node:assert prints of both sides when they differ. Its diff takes memory by the square of
// the number of lines, so a crate that drags its land along can fill the whole computer.
const full = {
  compact: false,
  customInspect: false,
  depth: 1000,
  maxArrayLength: Infinity,
  sorted: true,
  getters: true,
}
const linesOf = (it) => inspect(it, full).split('\n').length

test('Printing a thing, a land or her never prints the world', async () => {
  const benches = new URL('../benches/', import.meta.url)
  const defs = await Promise.all(
    readdirSync(benches).map(async (file) => (await import(new URL(file, benches).href)).default),
  )
  // A whole land has clouds of dust, plans and long pipes, and its things remember them. That is much, but its own.
  const all = [...places.map(({ id }) => [id, 6000]), ...defs.map((def) => [def, 2000])]
  for (const [def, most] of all) {
    const { land, h, run } = open(def, { x: 0, y: 0 })
    h.x = land.left + 60
    h.y = land.top + 200
    run('right', 60)
    for (const it of [h, land, ...land.things]) {
      const lines = linesOf(it)
      assert.ok(lines < most, `${land.id} ${it.name ?? ''} is ${lines} lines long`)
    }
  }
})

const plot = Array.from({ length: 20 }, (_, r) => (r < 17 ? '.' : '#').repeat(40)).join('\n')
const field = (id, more) => ({
  id,
  at: [-3280, 644],
  look: {},
  rooms: [{ at: [0, 0], map: plot }],
  ...more,
})

test('A thing set down by square stands like one with a letter in the map', () => {
  const kind = { box: null }
  const ditch = plot
    .split('\n')
    .map((row, r) => (r === 17 ? row.slice(0, 20) + '....' + row.slice(24) : row))
    .join('\n')
  const named = [...ditch.split('\n')]
  named[16] = '..........a.............................'
  const rooms = [
    { at: [0, 0], map: named.join('\n'), things: { a: { kind } } },
    { at: [1, 0], map: ditch },
  ]
  const things = [
    at(10, 16, { kind }),
    [at(50, 16, { kind, id: 'post', dx: 4 }, [{ kind }]), at(50, 16, { kind })],
    at(62, 17, { kind }),
    { kind, x: -3000, y: 700 },
  ]
  const { land } = open(field('shed', { rooms, things }), { x: -3000, y: 900 })
  const [letter, first, post, second, third, low, free] = land.things
  assert.deepEqual([first.homeX, first.homeY], [letter.homeX, letter.homeY])
  assert.deepEqual([first.col, first.row], [letter.col, letter.row])
  assert.ok(first.room === rooms[0] && post.room === rooms[1])
  assert.deepEqual([post.homeX, post.homeY], [first.homeX + 640 + 4, first.homeY])
  assert.equal(low.homeY, first.homeY + 16)
  assert.deepEqual([free.homeX, free.homeY], [-3000, 700])
  // A save tells them apart, whatever else is added to the list.
  assert.deepEqual(
    [first, post, second, third].map((it) => it.id),
    ['shed/at/10,16', 'shed/post', 'shed/at/50,16/1', 'shed/at/50,16/2'],
  )
  const astray =
    (...square) =>
    () =>
      open(field('attic', { things: at(...square, { kind }) }), { x: 0, y: 0 })
  assert.throws(astray(40, 3), /attic puts something at 40,3, where it has no room/)
  assert.throws(astray(3, -1), /where it has no room/)
})

test('A land keeps its values through a save, and only those that still make sense', () => {
  const def = field('attic', { fresh: { turns: 0, order: 'abc', lamps: [false, false] } })
  const first = open(def, { x: -3000, y: 900 })
  assert.deepEqual(first.land.kept, { turns: 0, order: 'abc', lamps: [false, false] })
  Object.assign(first.land.kept, { turns: 4, lamps: [true, false] })
  const saved = JSON.parse(JSON.stringify(lands().keep(first.w)))

  const again = lands().wake(newGame(), saved)
  assert.deepEqual(again.keptOf('attic'), { turns: 4, order: 'abc', lamps: [true, false] })
  assert.deepEqual(again.raise(def).kept, { turns: 4, order: 'abc', lamps: [true, false] })

  saved.kept.attic = { turns: 'many', order: 7, lamps: [true, true], stray: 1 }
  const odd = lands().wake(newGame(), saved)
  assert.deepEqual(odd.raise(def).kept, { turns: 0, order: 'abc', lamps: [true, true] })
})

test('What a land nobody has raised had kept is written back unread', () => {
  const saved = { found: [], seen: [], rest: null, kept: { faraway: { strokes: 'AAAA' } } }
  const w = lands().wake(newGame(), saved)
  assert.deepEqual(lands().keep(w).kept.faraway, { strokes: 'AAAA' })
})

test('What belongs to the world is asked for by its bare name', () => {
  const { w, land } = open(field('shed'), { x: -3000, y: 900 })
  assert.equal(w.on(land, 'item:key'), false)
  assert.equal(w.meets({ land }, ['!item:key', '!lamp']), true)
  w.set(land, 'item:key', true)
  w.set(land, 'lamp', true, true)
  assert.ok(w.found.has('item:key'))
  assert.ok(w.found.has('on:shed/lamp'))
  assert.equal(w.meets({ land }, ['item:key', 'lamp']), true)
  w.set(land, 'item:key', false)
  assert.equal(w.on(land, 'item:key'), true, 'she never loses what she has found')
})

test('What is put over a pool stands in the air, and what stands in it in the water', () => {
  const rows = plot.split('\n')
  rows[14] = '..........a...bc........................'
  rows[15] = '........~~~~~~~~~~~~....................'
  rows[16] = '........~~~d~~ef~~~~....................'
  const things = Object.fromEntries([...'abcdef'].map((one) => [one, { kind: {} }]))
  const { w, land } = open(field('pool', { rooms: [{ at: [0, 0], map: rows.join('\n'), things }] }), {
    x: -3200,
    y: 700,
  })
  const wet = [...'abcdef'].map((one) => {
    const it = land.things.find(({ name }) => name.endsWith('/' + one))
    return w.plane.wet(it.homeX, land.top + (it.row - land.row0) * 16 + 8)
  })
  assert.deepEqual(wet, [false, false, false, true, true, true])
})

test('On ground that no land has named no button does anything, and none throws', () => {
  const left = 3008
  const top = Math.floor((floorAt(3300, '') - 264) / 16) * 16 + 4
  const map = Array.from({ length: 20 }, (_, r) =>
    r === 8 ? '*'.repeat(8) + '='.repeat(20) + '*'.repeat(12) : '*'.repeat(40),
  ).join('\n')
  const def = { id: 'star', at: [left, top], look, rooms: [{ at: [0, 0], map }] }
  const { g, h, run } = open(def, { x: left + 256, y: top + 112 })
  run('', 60)
  assert.deepEqual([g.land, h.ground.kind], [null, 'ground'])
  assert.equal(action(g), null)
  for (const key of ['use', 'up', 'down']) run(key, 2)
  assert.equal(h.x, left + 256)
})

test('What came while playing and is gone again is forgotten, and no two have the same name', () => {
  const { w, h, land, run } = open(field('tidy'), { x: -3000, y: 900 })
  run('', 30)
  const before = land.things.length
  for (let i = 0; i < 300; i++) {
    ring(w, land, h.x, h.y)
    if (i % 30 === 29) run('', 130)
  }
  run('', 300)
  assert.equal(land.things.length, before)
  const [a, b] = [0, 1].map(() => w.add(land, { kind: {}, x: h.x, y: h.y }))
  w.remove(a)
  run('')
  const c = w.add(land, { kind: {}, x: h.x, y: h.y })
  assert.equal(new Set([a.id, b.id, c.id]).size, 3)
  assert.equal(land.things.includes(a), false)
  assert.equal(land.things.includes(b), true)
})

test('Sent back to the fire she has nothing open in her hands', () => {
  const { g, w } = open(field('sheet'), { x: -3000, y: 900 })
  w.read({ leaves: [{ text: 'One.' }] })
  assert.ok(w.paper)
  respawn(g)
  assert.equal(w.paper, null)
})

test('What somebody is saying stays behind when she goes back to her fire, through a door or far away', () => {
  const talking = () => {
    const game = open(field('sheet'), { x: -3000, y: 900 })
    const it = { x: -2960, y: 900, h: 40 }
    game.w.say(['One.', 'Two.'], it)
    game.run('', 5)
    const { line } = game.w
    assert.ok(line)
    return { ...game, it, line }
  }
  const over = ({ w, line }) => {
    assert.equal(w.line, null)
    assert.ok(line.over)
  }
  const home = talking()
  respawn(home.g)
  over(home)

  const inside = talking()
  inside.g.room = {}
  lands().near(inside.g, () => null)
  over(inside)

  const gone = talking()
  gone.h.x += 800
  gone.run('', 1)
  over(gone)

  const together = talking()
  together.h.x += 800
  together.it.x += 800
  together.run('', 1)
  assert.equal(together.w.line, together.line)
})

test('The camera comes back as soon as she sets off anew, not while she holds the key she already held', () => {
  const { w, run } = open(field('shed'), { x: -3000, y: 900 })
  run('right', 10)
  w.glance(-2500, 880, 1)
  run('right', 60)
  assert.ok(w.gaze)
  run('', 10)
  assert.ok(w.gaze)
  run('left', 2)
  assert.equal(w.gaze, null)
  w.glance(-2500, 880, 0.5)
  run('', 70)
  assert.equal(w.gaze, null)
})

test('What the camera looks at far away is awake as long as it does', () => {
  const { w, land, run } = open(field('shed'), { x: -3000, y: 900 })
  const far = w.add(land, { kind: {}, x: -1400, y: 900 })
  run('', 2)
  assert.ok(!w.awake.includes(far))
  w.glance(-1500, 880, 0.5)
  run('', 2)
  assert.ok(w.awake.includes(far))
  run('', 80)
  assert.ok(!w.awake.includes(far))
})
