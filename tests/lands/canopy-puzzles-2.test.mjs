import assert from 'node:assert/strict'
import test from 'node:test'
import canopy from '../../src/lands/canopy/index.js'
import { open } from '../helpers/land.mjs'

// Puzzles 7 to 12: the Hill, the Curtain, Finches Only, the Round, the seven bells and what the Hill is.
const x = (col) => canopy.at[0] + 16 * col + 8
const y = (floor) => canopy.at[1] + 16 * floor

/** She stands on the floor `floor` in column `c`; also on what is no square. */
function enter(c, floor, more = {}) {
  const all = open(canopy, { x: x(c), y: y(floor), ...more })
  const place = (col, row) =>
    Object.assign(all.h, { x: x(col), y: y(row) - 2, vx: 0, vy: 0, ground: null, hold: null })
  all.run('', 2)
  place(c, floor)
  all.run('', 30)
  return {
    ...all,
    place,
    col: () => (all.h.x - canopy.at[0]) / 16,
    row: () => (all.h.y - canopy.at[1]) / 16,
    on: (name) => !!all.w.on(all.land, name),
    /** The game is written down and loaded again, she standing where she stood. */
    reload() {
      const { w, h, run } = all
      const at = [h.x, h.y]
      w.restore([...w.found], structuredClone(w.memories().kept))
      Object.assign(h, { x: at[0], y: at[1], vx: 0, vy: 0, ride: null, hold: null })
      run('', 5)
    },
  }
}

const homes = { 4: 90, 8: 156, 3: 149, 9: 109, 6: 120, 5: 162, 7: 39 }
const ladders = [4, 8, 3, 9, 6, 5, 7]
/** Pulls the bells of the doors that are so many rows over the boards, one after the other. */
function ring({ place, run }, highs) {
  for (const high of highs) {
    place(homes[high] + 1.4, 36)
    run('', 40)
    run('use')
    run('', 90)
  }
}

test('Seven Doorbells: woken in the order of the ladders, everybody stays up and the last door opens', () => {
  const game = enter(39, 36)
  const { run, thing, land, on } = game
  ring(game, ladders.slice(0, 6))
  assert.equal(land.kept.bells.length, 6)
  assert.ok(!on('homes'), 'nobody says anything before the seventh')
  ring(game, [7])
  run('', 400)
  assert.ok(on('homes'))
  assert.ok(thing('bell-a').kind.prompt(thing('bell-a'), game.w) === null, 'now they may sleep in')
  // What falls out leads in.
  run('', 200)
  const ladder = thing('bed-ladder')
  assert.ok(game.w.carried === ladder, 'and onto the head of whoever has rung')
  game.reload()
  assert.ok(on('homes') && thing('bed-ladder'), 'after loading as well')
})

test('Seven Doorbells: out of turn they all go back to bed, and only the end of a round tells', () => {
  const game = enter(39, 36)
  const { run, thing, land, on, w } = game
  // The first two are right.
  ring(game, [4, 8, 9, 3, 6, 5])
  // Rung twice, somebody is gone from the row, and comes in at its end.
  ring(game, [5, 5])
  assert.equal(land.kept.bells.length, 6)
  ring(game, [7])
  run('', 180)
  const street = thing('doorbells')
  assert.ok(street.ends !== null)
  game.reload()
  run('', 1500)
  assert.equal(land.kept.bells, '', 'all of them sleep, also if the game was loaded in between')
  assert.ok(!on('homes'))
  const late = land.things.filter((it) => it.late).length
  assert.equal(late, 2, 'under two doors it is not quite dark')
  ring(game, ladders)
  run('', 400)
  assert.ok(w.on(land, 'homes'), 'and one can begin again')
})

test('The bed ladder leads from the awning into the last house, and comes home when it is forgotten', () => {
  const game = enter(39, 36, { found: ['on:canopy/homes'] })
  const { run, thing, w, h, place, row, land } = game
  run('', 120)
  const ladder = thing('bed-ladder')
  place((ladder.x - canopy.at[0]) / 16 - 0.5, 36)
  run('', 10)
  run('use')
  run('', 40)
  assert.ok(w.carried === ladder, 'on her head')
  assert.equal(ladder.up, 0)
  place(37.4, 34)
  run('', 20)
  run('down+use', 2)
  run('', 120)
  assert.ok(ladder.up === 48 && Math.abs(ladder.y - y(34)) < 3, 'it stands on the awning: ' + ladder.y)
  h.x = ladder.x
  run('up', 90)
  run('', 10)
  assert.ok(Math.abs(row() - 31) < 0.3, 'on its top: ' + row())
  run('jump', 60)
  run('', 40)
  assert.ok(Math.abs(row() - 29) < 0.3, 'in the last house: ' + row())
  assert.ok(w.found.has('canopy/bells'))
  place(100, 36)
  run('', 600)
  place(39, 36)
  run('', 60)
  assert.ok(
    Math.abs(land.things.find((it) => it === ladder).y - y(36)) < 5,
    'it lies before the house again: ' + [ladder.x - x(0), ladder.y - y(0)],
  )
})
