import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import def from '../../src/lands/clockwork/index.js'
import { open } from '../helpers/land.mjs'
import { explore } from '../../tools/lands/explore.mjs'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// Where she can be, and where she cannot yet. A square is the one her feet are in. Whoever builds a way into a
// place moves its line up.
const openly = {
  'the end of the line': [20, 35],
  'the wheels': [45, 35],
  'the pool': [25, 55],
  'the top of the boiler': [13, 66],
  'behind the boiler': [3, 73],
  "Mott's bench": [48, 71],
  'the west bank': [85, 51],
  'the hop ledge': [95, 57],
  'the floor of the Case': [120, 75],
  'the east bank': [155, 51],
  'the shop': [175, 35],
  'the gallery over the wheels': [70, 30],
  'the west balcony': [85, 29],
  'the treadwheel': [102, 37],
  'the plinth': [120, 35],
  'the boards by the hands': [103, 27],
  'the bell': [147, 17],
  'the attic': [195, 17],
  'the barrel': [180, 75],
  'the moles': [8, 93],
  'the chain to the mines': [31, 97],
  'the boards over the water': [50, 93],
}
// The trap in the shop lets her in at XII, IIII and VIII.
const byTheHour = { 'the Fourth Room': [195, 51], 'the loft': [195, 64] }
const guarded = {
  "Mott's shelf": [78, 46],
  'the Green Room': [143, 37],
  'the hollow': [146, 66],
  'the Long Quiet': [150, 94],
  'the chain to the still': [220, 97],
}
const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1
// A search that ran out of time calls lost what it only had no time to leave, so it gets plenty.
const seconds = 420
const from = (col, row) => [at(col, row).x, at(col, row).y - 2]
/**
 * The land with the parlour at a quarter and the clock at an hour. The search does not see a room turn: once the
 * trap in the shop has opened, the room below has to be open to it as well, and that is so at XII.
 */
const standing = (parlour, hour) => ({
  ...def,
  fresh: { parlour },
  ground(land, w) {
    w.sky.setHour(hour)
    def.ground(land, w)
  },
})

/**
 * On either side of the parlour's left door she stands while the room has it open, and the search calls that lost
 * as soon as the room is turned back. Played: with the door open she walks out by it. With the door shut she
 * comes down behind the table and jumps out over that, and outside she has the corridor before her.
 */
const doorstep = ['52,52', '54,52']
test('She can leave either side of the parlour door even when it is shut', () => {
  const [x, y] = [at(54, 52).x - 5, at(54, 52).y]
  const door = open('clockwork', { x, y, kept: { parlour: 2 } })
  door.run('left+jump', 30)
  door.run('left', 60)
  assert.ok(colOf(door.h.x) < 53, where(door.h))
  const shut = open('clockwork', { x, y, kept: { parlour: 1 } })
  shut.run('', 60)
  shut.run('right+jump', 60)
  shut.run('right', 60)
  assert.ok(colOf(shut.h.x) > 57, where(shut.h))
  const outside = open('clockwork', { ...at(52, 52), kept: { parlour: 1 } })
  outside.run('left', 60)
  assert.ok(colOf(outside.h.x) < 50, where(outside.h))
})
/**
 * The right end of the corner left of the table is free only while the table does not stand on end, and the search
 * finds no step from there once it does. Played in every quarter, also with a load: "From the low corner left of the
 * table she gets out of the parlour" in clockwork-puzzles-1.
 */
const corner = '55,55'
const lostBut = (result, ...played) =>
  result.lost.map(where).filter((square) => !played.includes(square))

playtest('With nothing she reaches everything that is open, and at XII the Fourth Room as well', () => {
  const result = explore(standing(1, 12.1), { from: from(3, 36), seconds, on: ['cuckoo-up'] })
  for (const [name, square] of Object.entries({ ...openly, ...byTheHour }))
    assert.ok(been(result, square), name)
  for (const [name, square] of Object.entries(guarded)) assert.ok(!been(result, square), name)
  assert.deepEqual(lostBut(result, ...doorstep, corner), [])
})

const sill = [141, 67]
const hole = [
  [58, 43, 14],
  [59, 43, 9],
]

playtest('With every tool she comes nowhere she should not be, and gets out of everywhere', () => {
  const gear = ['umbrella', 'cable', 'handheld']
  const result = explore(standing(0, 12.1), { from: from(3, 36), seconds, gear })
  for (const [name, square] of Object.entries(openly)) assert.ok(been(result, square), name)
  // The search takes for granted that she solves what she can knock at, and so it may enter the Green Room.
  for (const [name, square] of Object.entries(guarded))
    assert.ok(!been(result, square) || (name === 'the Green Room' && result.granted.has('four')), name)
  const played = [sill, ...hole].map(([col, row]) => col + ',' + row)
  assert.deepEqual(lostBut(result, ...played), [])
})

test('She falls from the sill and can climb out on either side of the hole', () => {
  // On her way past she touches the sill of the hollow, too narrow to stand on: she falls on to the floor.
  const { h, run } = open('clockwork', { x: at(...sill).x + 4, y: at(...sill).y + 2 })
  run('', 120)
  assert.equal(rowOf(h.y), 76)
  // Where the round room closes the hole over it she stands in there, on either square left of the ladder, and
  // that leads out.
  for (const [col, row, ticks] of hole) {
    const shut = open('clockwork', { ...at(col, row), y: at(col, row).y - 1, kept: { parlour: 1 } })
    shut.run('', 60)
    assert.equal(where(shut.h), [col, row].join())
    shut.run('right', ticks)
    shut.run('up', 160)
    assert.equal(rowOf(shut.h.y), 36)
  }
})

playtest(
  'Whoever comes in from below can leave again, and behind the last wheel the chain leads down',
  () => {
    const low = explore(standing(1, 12.1), { from: from(33, 94), seconds })
    assert.ok(been(low, openly['the moles']) && been(low, openly['the boards over the water']))
    assert.deepEqual(lostBut(low, ...doorstep, corner), [])
    const still = explore(def, { from: from(216, 94), seconds })
    assert.ok(been(still, guarded['the Long Quiet']) && been(still, guarded['the chain to the still']))
    assert.ok(!been(still, openly['the boards over the water']))
    assert.deepEqual(still.lost.map(where), [])
  },
)
