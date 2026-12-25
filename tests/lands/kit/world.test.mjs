import assert from 'node:assert/strict'
import test from 'node:test'
import { readdirSync } from 'node:fs'
import { inspect } from 'node:util'
import { lands } from '../../../src/lands/places.js'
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
  for (const def of [...lands.map(({ id }) => id), ...defs]) {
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
