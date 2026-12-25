// What a thing does is heard as what it is.
import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import loads from '../benches/loads.js'
import water from '../benches/water.js'

/** A bench with her in a square of it. `heard` are the names of all sounds since the last `quiet()`. */
function listening(bench, col, row = 17) {
  const [left, top] = bench.at
  const spot = (c, r) => ({ x: left + c * 16 + 8, y: top + r * 16 })
  const game = open(bench, spot(col, row))
  const heard = new Set()
  const { noise } = game.w
  game.w.noise = (name, ...rest) => {
    heard.add(name)
    noise(name, ...rest)
  }
  game.run('', 30)
  heard.clear()
  const put = (it, c, r) => Object.assign(it, spot(c, r), { vx: 0, vy: 0, ground: null })
  return { ...game, heard, put, quiet: () => heard.clear() }
}

test('A pot is stacked, not laid down', () => {
  const { h, run, thing, heard, put, quiet } = listening(loads, 121)
  run('use')
  put(h, 124, 17).x = thing('two').x - 8
  run('', 2)
  quiet()
  run('use')
  assert.ok(heard.has('stack'))
})

test('What falls up lands above her', () => {
  const { run, thing, heard, put } = listening(loads, 5)
  Object.assign(put(thing('turned'), 2, 17), { placed: null, under: null })
  run('', 90)
  assert.ok(heard.has('thud-above') && !heard.has('thud'))
})

test('A ball rumbles while it rolls, and what slides scrapes over the ground', () => {
  const { w, run, thing, heard, put } = listening(loads, 148)
  const rolling = () => [...w.held.values()].some((one) => one.sound === 'rolling')
  assert.ok(!rolling())
  run('right', 90)
  assert.ok(rolling())
  run('', 400)
  assert.ok(!rolling() && !heard.has('scrape'))
  put(thing('glass-stone'), 170, 8)
  run('', 200)
  assert.ok(heard.has('scrape'))
})

test('Water that freezes, thaws, rises or lets her through to its other side is told apart', () => {
  const { w, h, land, run, heard, put, quiet } = listening(water, 8, 69)
  const only = (name) => {
    const names = ['freeze', 'thaw', 'level', 'turn-over'].filter((one) => heard.has(one))
    quiet()
    return names.length === 1 && names[0] === name
  }
  w.set(land, 'cold', true)
  run('', 400)
  assert.ok(only('freeze'))
  w.set(land, 'cold', false)
  run('', 400)
  assert.ok(only('thaw'))
  put(h, 38, 6)
  run('', 90)
  quiet()
  land.kept.high = 'right'
  run('', 60)
  assert.ok(only('level'))
  put(h, 19, 25)
  run('', 80)
  quiet()
  run('down', 150)
  assert.ok(h.turned && only('turn-over'))
})
