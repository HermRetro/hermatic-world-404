import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync } from 'node:fs'
import { inspect } from 'node:util'
import { newGame } from '../../../src/game/index.js'
import { lands as places } from '../../../src/lands/places.js'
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
  for (const def of [...places.map(({ id }) => id), ...defs]) {
    const { land, h, run } = open(def, { x: 0, y: 0 })
    h.x = land.left + 60
    h.y = land.top + 200
    run('right', 60)
    for (const it of [h, land, ...land.things]) {
      const lines = linesOf(it)
      assert.ok(lines < 2000, `${land.id} ${it.name ?? ''} is ${lines} lines long`)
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
