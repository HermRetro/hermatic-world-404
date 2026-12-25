import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import bench, { floors, recipes, spot } from './benches/guide-life.js'
import '../../src/lands/books/index.js'

// Every recipe of docs/parts/life.md, played once with keys.
const second = 120

/** She stands in a recipe, and `x` answers with the column something is in. */
function enter(name, col, more = {}) {
  const { x, y } = spot(name, col, more.row)
  const game = open(bench, { x, y: y - 2, ...more })
  const colOf = (it) => (it.x - spot(name, 0).x) / 16
  const offer = () => game.w.target(game.h)?.label
  /** Holds keys until her middle has passed a column. */
  const walk = (keys, to, ticks = 6 * second) => {
    const way = Math.sign(to - colOf(game.h))
    assert.ok(
      game.run(keys, ticks, () => (colOf(game.h) - to) * way >= 0),
      `${name}: she comes to column ${to}, not only to ${colOf(game.h)}`,
    )
    game.run('', 20)
  }
  /** Walks until E would do this, and presses it. */
  const press = (label, keys = 'right') => {
    const there = game.run(keys, 6 * second, () => offer() === label)
    assert.ok(there, `${name}: ${label} is never offered, ${offer()} is`)
    game.run('use')
    game.run('', 10)
  }
  game.run('', 60)
  return { ...game, colOf, offer, walk, press }
}
const near = (a, b, far = 1) => assert.ok(Math.abs(a - b) <= far, `${a} is not ${b}`)

test('A day: he works, climbs the steps to his chair and goes to bed', () => {
  const { w, run, thing, colOf, press } = enter('A day', 8)
  const bram = thing('bram')
  let hour = 8
  w.hour = () => hour
  run('', 12 * second)
  near(colOf(bram), 3)
  press('Talk', 'left')
  assert.equal(w.line.text, 'Text two.')
  hour = 13
  run('', 14 * second)
  near(colOf(bram), 24)
  assert.equal(bram.y, spot('A day', 24, 13).y)
  hour = 23
  run('', 14 * second)
  near(colOf(bram), 7)
  run('', second)
  assert.equal(bram.sleeping, true)
})

test('A letter: she brings it, he reads it and hangs it up, and the gate opens', () => {
  const { w, run, press, walk, offer } = enter('A letter', 5, { found: ['letter:fen'] })
  press('Give')
  assert.ok(run('', 6 * second, () => w.line?.text === 'Text two.'))
  assert.ok(w.found.has('sent:fen'))
  walk('right', 33)
  walk('left', 12)
  run('left', 60, () => offer() === 'Read')
  assert.equal(offer(), 'Read')
})

test('A wish: a crate for him, a way for her', () => {
  const { w, run, press, walk } = enter('A wish', 3)
  press('Lift')
  press('Give')
  run('', 5 * second)
  assert.equal(w.carried, null)
  walk('right', 33)
})

test('A talk: two of them, overheard while she sits', () => {
  const { w, run } = enter('A talk', 9)
  assert.ok(run('down', 12 * second, () => w.line))
  assert.equal(w.line.murmur, true)
  assert.equal(w.line.text, 'Text one.')
  assert.ok(run('down', 12 * second, () => w.line?.text === 'Text two.'))
  run('down', 5 * second)
  assert.ok(run('right', second, () => w.line?.text === 'Text three.'))
})

test('A mouse: frightened through its hole onto the plate', () => {
  const { w, land, run, thing, colOf, walk } = enter('A mouse', 8)
  walk('right', 18)
  run('', 2 * second)
  assert.ok(colOf(thing('mouse')) > 25)
  assert.ok(w.on(land, 'pressed'))
  walk('left', 2)
})

test('A magpie: it takes the lantern and gives it back for a jar', () => {
  const { w, run, thing, press, walk, colOf } = enter('A magpie', 2)
  const [bird, light] = [thing('magpie'), thing('lantern')]
  press('Lift')
  walk('right', 8)
  run('', 5 * second)
  assert.ok(bird.has === light)
  press('Lift')
  assert.equal(w.carried?.what, 'jar')
  walk('left', 20)
  run('', 6 * second)
  assert.equal(bird.has?.what, 'jar')
  near(colOf(light), 20, 3)
})

test('A goat: it leaves the doorway for a loaf', () => {
  const { run, thing, press, walk, colOf } = enter('A goat', 2)
  const goat = thing('goat')
  press('Lift')
  walk('right', 19)
  run('down+use')
  run('', 4 * second)
  assert.ok(colOf(goat) < 25, String(colOf(goat)))
  run('right+jump', 90)
  walk('right', 34)
})

test('Moths: led by the lantern to where they are wanted', () => {
  const { w, land, run, press, walk } = enter('Moths', 2)
  press('Lift')
  run('', 2 * second)
  walk('right', 23)
  run('', 4 * second)
  assert.ok(w.on(land, 'gathered'))
  run('down+use')
  run('', 60)
  walk('right', 33)
})

test('A boar: called against the wall it breaks', () => {
  const { w, run, thing, press, walk, colOf } = enter('A boar', 2)
  const boar = thing('boar')
  press('Lift')
  walk('right', 8)
  run('right+jump', 90)
  walk('right', 22)
  run('', 20 * second, () => boar.mood === 'root' && Math.abs(boar.x - boar.homeX) < 9)
  run('right', second, () => colOf(thing('stone')) > 24)
  run('right+use')
  assert.ok(run('', 8 * second, () => thing('wall').broken))
  assert.equal(w.carried, null)
  assert.ok(colOf(boar) > 20)
})

test('A spider: up in the dark on its back', () => {
  const { h, run, thing, walk } = enter('A spider', 6, { row: 15 })
  const spider = thing('spider')
  run('', 11 * second)
  // On hands and knees: whoever jumps at it sends it up without her.
  run('down+right', 3 * second, () => h.x > spider.x - 4)
  assert.ok(h.ground === spider)
  assert.ok(run('', 8 * second, () => h.y < spot('A spider', 0, 7).y))
  run('right+jump', 70)
  walk('right', 20)
  assert.ok(Math.abs(h.y - spot('A spider', 0, 8).y) < 2)
})

test('An owl: it looks at the wall until she has found the paper behind it', () => {
  const { w, land, run, thing, press, walk } = enter('An owl', 18)
  const owl = thing('owl')
  run('down', 4 * second)
  assert.ok(owl.look > 1)
  walk('right', 29)
  walk('right+jump', 32)
  press('Read')
  assert.equal(w.paper.leaves[0].text, 'Text one.')
  run('jump')
  assert.ok(w.on(land, 'read'))
  walk('left', 7)
  run('down', 5 * second)
  assert.ok(owl.look < 0, 'now it looks at her')
})

test('A light far off: it answers whoever sits, and then something lies there', () => {
  const { w, land, run, thing, walk } = enter('A light far off', 8)
  assert.equal(thing('marsh')?.id, undefined)
  walk('right', 12)
  run('down', 8 * second)
  assert.ok(w.on(land, 'answered'))
  walk('right', 30)
  assert.ok(w.found.has('odd:marsh'))
})

test('A gift: out of its case, and she is asked about it afterwards', () => {
  const { w, run, press } = enter('A gift', 2)
  press('Talk')
  assert.equal(w.line.text, 'Text one.')
  run('', 3 * second)
  press('Take')
  run('', 4 * second)
  assert.ok(w.gear.has('umbrella'))
  press('Read')
  run('jump')
  run('', 20)
  press('Talk', 'left')
  assert.equal(w.line.text, 'Text two.')
})

test('A collection: what she found stands on the shelf and under the glass', () => {
  const { w, land, run, walk, offer } = enter('A collection', 2)
  for (const col of [3, 10, 17, 23]) {
    walk('right', col)
    for (let i = 0; i < 3; i++) {
      if (offer()) run('use')
      run('', 60)
    }
  }
  assert.ok(
    w.found.has('guide-life/spoon') && w.found.has('guide-life/button') && w.found.has('odd:edge'),
  )
  run('', 2 * second)
  assert.ok(w.on(land, 'complete'))
  walk('right', 32)
  run('', 2 * second)
  assert.ok([...w.found].some((name) => name.startsWith('shown:odd:edge')))
})

test('A log: what she has picked up can be read together', () => {
  const { w, run, press, walk } = enter('A log', 6)
  for (const col of [16, 24]) {
    press('Read')
    run('jump')
    walk('right', col)
  }
  press('Read')
  assert.deepEqual(
    w.paper.leaves.map((leaf) => leaf.text),
    ['The first page.', 'The second page.'],
  )
})

test('A cart: over the thorns and down again on the other side', () => {
  const { w, h, land, run, press } = enter('A cart', 4)
  press('Climb in')
  assert.ok(h.ride)
  assert.ok(run('right', 20 * second, () => !h.ride))
  assert.ok(w.on(land, 'crossed'))
})

test('Everything of the examples stands where its square is', () => {
  const { land, run } = open(bench, {
    x: bench.at[0] + 60,
    y: bench.at[1] + (floors.people + 1) * 16 - 2,
  })
  run('', 5)
  const shown = land.things.filter((it) => it.square && !it.gone)
  assert.ok(shown.length > 30)
  for (const it of shown) {
    const line = bench.at[1] + (it.square[1] + 1) * 16
    if (Object.values(floors).includes(it.square[1]) && !it.free) near(it.homeY, line, 2)
  }
})

test('Every recipe has a test here', () => assert.equal(Object.keys(recipes).length, 16))

test('The chapter shows the rooms as they are played', () => {
  const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
  const plain = (text) => text.replace(/\s+/g, ' ')
  const [chapter, rooms] = ['../../docs/parts/life.md', './benches/guide-life.js'].map(read)
  const shown = chapter.slice(chapter.indexOf('## Recipes'), chapter.indexOf('## What surprises'))
  const blocks = [...shown.matchAll(/```(js)?\n([^]*?)```/g)].slice(1)
  assert.equal(blocks.length, 2 * Object.keys(recipes).length)
  for (const [, , text] of blocks) {
    const part = plain(text.replace(/^dark: .*\n/, '')).trim()
    assert.ok(plain(rooms).includes(part), part.slice(0, 200))
  }
})
