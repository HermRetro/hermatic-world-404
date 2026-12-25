// Somebody who does not know what anything is for (tools/lands/roam.mjs).
import assert from 'node:assert/strict'
import test from 'node:test'
import { lever } from '../../src/lands/kit/parts/switches/lever.js'
import { gearIn } from '../../tools/lands/gear.mjs'
import { dice, whim } from '../../tools/lands/habits.mjs'
import { blank } from '../../tools/lands/read.mjs'
import { roam, report as roamed } from '../../tools/lands/roam.mjs'
import { land, map, one } from '../helpers/room.mjs'

test('The random player finds a thing that breaks when it is used, and plays the same way again', () => {
  const trap = {
    paint() {},
    prompt: () => 'Pull',
    use() {
      throw Error('the string came off')
    },
  }
  const def = one(map([20, 17, 'a']), { a: { kind: trap, w: 40, h: 30 } })
  const tried = () => roam(def, { seconds: 20, seed: 4 })
  const { errors, visited } = tried()
  assert.equal(errors.length, 1)
  assert.match(errors[0].text, /the string came off/)
  assert.match(errors[0].keys, /use/)
  assert.ok(visited.size > 12)
  assert.deepEqual(tried().errors, errors)
})

test('The random player does not take walls of today for rock on the old page', () => {
  const walls = [11, 14, 17].map((row) => [10, row, '#'.repeat(24)])
  const def = one(
    map(...walls.map(([col, row, signs]) => [col, row - 1, signs]), ...walls),
    {},
    { then: [{ at: [10, 10], map: Array(8).fill('.'.repeat(24)) }] },
  )
  const { lives, errors } = roam(def, { seconds: 120, seed: 2, gear: ['handheld'] })
  assert.deepEqual(errors, [])
  assert.deepEqual(
    lives.map(({ rock }) => rock),
    [0],
  )
})

test('The random player says where she was inside rock, on which page and in whose', () => {
  // It pushes her into the ground, and time never gets to wind her back.
  const kind = {
    step(it, w) {
      Object.assign(w.hero, { x: it.x, y: it.y + 200, ground: null })
      w.hurt = () => {}
    },
  }
  const press = { kind, id: 'press' }
  const def = land([
    { at: [0, 0], map: map([20, 17, 'a']), things: { a: press } },
    { at: [0, 1], map: Array(20).fill('#'.repeat(40)).join('\n') },
  ])
  const text = roamed(roam(def, { seconds: 5, rooms: ['0,0'] })).join('\n')
  assert.match(
    text,
    /inside rock \d+ times, first at square 20,30 .*, in the ground of try on the page now/,
  )
})

test('The random player says where she cannot get away', () => {
  const rows = blank().map((row) => row.replaceAll('.', '#'))
  for (const r of [15, 16, 17]) rows[r] = rows[r].slice(0, 20) + '.' + rows[r].slice(21)
  const result = roam(one(rows.join('\n')), { seconds: 40 })
  assert.deepEqual(
    result.lives.map(({ stuck }) => !!stuck),
    [true],
  )
  // Rock is all around her, so she may only have been put where nobody comes.
  assert.match(roamed(result).join(), /for 25 seconds, but she was put into a closed room/)
  const wide = rows.map((row, r) => (r === 17 ? row.replaceAll('#', '.') : row).repeat(2))
  assert.equal(roam(one(wide.join('\n')), { seconds: 1 }).lives[0].shut, false)
})

test('The random player has a habit for everything she can do', () => {
  const roll = dice(3)
  const seen = (mood) =>
    new Set(
      [...Array(3000)].flatMap(() =>
        whim(roll, { way: 'right', reaches: false, carried: false, gear: [], ...mood }).map(
          ({ keys, ticks }) => keys.join('+') + (ticks < 10 ? ' tapped' : ticks > 590 ? ' long' : ''),
        ),
      ),
    )
  const usual = seen({})
  for (const habit of ['down tapped', 'down', 'down long', 'down+jump', 'down+right', 'use'])
    assert.ok(usual.has(habit), habit)
  assert.ok(!usual.has('down+use tapped'))
  const loaded = seen({ carried: true })
  for (const habit of ['down+use tapped', 'up+use tapped', 'right+use tapped'])
    assert.ok(loaded.has(habit), habit)
  assert.ok(seen({ gear: ['cable'] }).has('up+use tapped'))
})

test('The random player tells what she never used', () => {
  const high = map([20, 17, 'a'], [5, 4, 'b'], [4, 5, '===='])
  const things = { a: lever({ id: 'low', sets: 'x' }), b: lever({ id: 'high', sets: 'x' }) }
  const result = roam(one(high, things), { seconds: 40, gear: gearIn('umbrella') })
  assert.deepEqual([result.never, result.errors], [['high'], []])
  assert.match(roamed(result).join(), /never used 1 of 2 things that answer E: high/)
})
