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

/** Where the pieces of the Pair's pile are, by column and row. */
const pileOf = ({ thing }) =>
  ['stone', 'crate', 'anvil'].map((name) => {
    const it = thing('pile-' + name)
    return [(it.x - canopy.at[0]) / 16, (it.y - canopy.at[1]) / 16]
  })
/** She steps onto the bough beside a piece, lifts it, runs two steps outwards and throws it to the west. */
function hurl({ place, run, thing, w }, name) {
  const it = thing('pile-' + name)
  const bough = thing('curtain')
  place((it.x - canopy.at[0]) / 16, (bough.kind.floor(bough, it.x) - canopy.at[1]) / 16 - 0.3)
  run('', 40)
  run('use')
  run('', 50)
  assert.ok(w.carried === it, name + ' is on her head')
  run('left', 8)
  run('left+use')
  run('', 260)
}

test('The Curtain: with the pile gone from the bough the wind reaches the round door, for good', () => {
  const game = enter(38, 10)
  const { run, thing, on, land, w } = game
  run('', 300)
  const door = thing('wind-door')
  assert.deepEqual(
    pileOf(game).map(([c]) => Math.round(c - 0.5)),
    [37, 36, 34],
    'it lies where they put it',
  )
  assert.ok(
    thing('curtain').sunk > 5.9 && door.lift.every((one) => Math.abs(one) < 0.1),
    'no ribbon stirs',
  )
  hurl(game, 'stone')
  hurl(game, 'anvil')
  assert.ok(!on('curtain'))
  game.place(20, 36)
  run('', 150)
  assert.ok(door.lift[0] < -0.05 && door.lift[0] > -0.6, 'with the crate alone the ribbons only stir')
  for (const [c, r] of [pileOf(game)[0], pileOf(game)[2]])
    assert.ok(c > 15 && c < 31 && r < 38, 'west of it, on a limb or on the boards: ' + [c, r])
  const lay = pileOf(game)
  game.reload()
  run('', 200)
  assert.deepEqual(pileOf(game)[0].map(Math.round), lay[0].map(Math.round))
  game.place(20, 36)
  run('', 100)
  assert.ok(Math.abs(thing('curtain').sunk - 2) < 0.3, 'what is gone stays gone through a save')
  hurl(game, 'crate')
  assert.ok(!on('curtain'), 'she is a weight herself')
  run('left', 120)
  // Whoever has fallen down to the needles sees it on coming back to the Street.
  game.place(20, 36)
  run('', 500)
  assert.ok(on('curtain') && w.kept(door) && door.open === 1)
  assert.ok(land.kept.pile.every(Boolean))
  game.reload()
  run('', 60)
  assert.ok(on('curtain') && door.open === 1)
  // In to the maker of the wind.
  game.place(18, 29)
  run('left', 300, () => game.col() < 6.8)
  run('use')
  assert.ok(w.found.has('sky:wind'), 'at ' + [game.col(), game.row()])
})

test('The Curtain: what falls straight down is tidied up again, and nothing opens on the way', () => {
  const game = enter(38, 10)
  const { run, thing, on } = game
  run('', 200)
  // Her own jump off the end, with all of it still there, and one piece kicked down after her.
  const stone = thing('pile-stone')
  Object.assign(stone, { x: x(33), y: y(60), under: null })
  game.place(38, 71)
  run('', 200)
  assert.ok(pileOf(game)[0][1] > 69, 'on the needles')
  run('', 2400)
  const bough = thing('curtain')
  assert.ok(stone.under === bough, 'the two have put it back: ' + pileOf(game)[0])
  assert.ok(!on('curtain') && bough.sunk > 5.5)
})

test('Finches Only: a finch is let in, she is not, until the draught bears her umbrella', () => {
  const game = enter(88, 36, { gear: ['umbrella'] })
  const { run, thing, on, h, col, row } = game
  const gate = thing('finches')
  // Somebody shows how it is meant.
  assert.ok(run('', 1200, () => gate.guest > 2 && !gate.scared))
  run('', 60)
  assert.ok(Math.abs(gate.hand - 0.25) < 0.08, 'the needle stands at the finch')
  assert.ok(run('', 400, () => gate.ajar === 1) && !on('flap'), 'the small door is enough for it')
  // She as she is.
  run('right', 300, () => col() > 95.3)
  run('', 60)
  assert.ok(h.ground === gate && gate.locked > 0 && gate.hand > 0.8 && !on('flap'))
  // Open the wrong way round: the umbrella first, then the draught, or on it for a moment only.
  run('left', 60)
  run('', 60)
  run('up+right', 200, () => col() > 95.4)
  run('up', 20)
  assert.ok(h.ground === gate && !on('flap'), 'it looks closely')
  run('up', 60)
  assert.ok(on('flap') && game.w.found.has('canopy/finches'))
  run('', 60)
  assert.ok(on('flap'), 'and it stays open long enough to go in')
  run('right', 60, () => col() > 96.3)
  run('', 200, () => row() > 42.9)
  assert.ok(row() > 42.9 && col() > 95 && col() < 99, 'in the cellar: ' + [col(), row()])
  run('left', 400, () => row() > 45)
  assert.ok(row() > 45, 'and out by the chute: ' + [col(), row()])
})

test('Finches Only: whatever is laid on the scales is weighed, and who has been let in once is known', () => {
  const game = enter(100, 36, { gear: ['umbrella'] })
  const { run, thing, on, w, land } = game
  const gate = thing('finches')
  const stone = thing('street-stone')
  Object.assign(stone, { x: gate.x, y: gate.y - 4, vx: 0, vy: 0, under: null })
  game.place(92, 36)
  run('', 200)
  assert.ok(stone.under === gate && gate.hand > 1 && !on('flap'))
  game.place(100, 36)
  run('', 1500)
  assert.ok(!gate.guest, 'nobody comes while something lies there')
  // Known: from now on her own weight will do.
  w.set(land, 'finches', true, true)
  w.keep(gate)
  Object.assign(stone, { x: x(92), y: y(36) })
  game.reload()
  game.place(95, 35.7)
  run('', 120)
  assert.ok(on('flap'))
  game.place(92, 36)
  run('', 900)
  assert.ok(!on('flap'), 'and it is shut behind her, so that nobody falls in who only walks by')
})
