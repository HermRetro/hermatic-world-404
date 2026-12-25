// Where she can get on the sheet, and out again. Every column of a new line is new ground, so these two walks
// take minutes and stand in a file of their own: `CAGE_SECONDS=900 cage.sh node --test tests/lands/blank-walks.test.mjs`.
import assert from 'node:assert/strict'
import test from 'node:test'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'

const blank = await load('blank')
const [left, top] = blank.def.at
const place = (col, row) => ({ x: left + col * 16, y: top + row * 16 })

/** Nobody has to stand on them: they keep the wind off the planks. */
const tops = ['0,0', '4,0']
const drawnFirst = ['lit-deadair', 'mark-deadair', 'bird', 'peephole']
// She may stop with half a foot past the end of a slope. Set down there anew, as explore.mjs does it, she has
// nothing under her; in the game the slope is still hers, and she walks on both ways.
const atCorner = ({ x }) => (x - left) % 16 === 0
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

for (const [from, where, gear] of [
  ['harbour', [196, 40], []],
  ['paper', [10, 40], ['handheld']],
])
  test(`From the ${from} with ${gear[0] ?? 'nothing'} she gets everywhere, and out again`, () => {
    const { x, y } = place(...where)
    const result = explore(blank.def, { from: [x, y - 4], gear, seconds: 400 })
    assert.ok(!result.ranOut, 'not enough time')
    assert.ok(result.back)
    // What hangs behind the Picture and sits on it needs a drawing, and the eye at a hole needs the hole first.
    assert.deepEqual(
      result.missed.map((it) => it.name).filter((name) => !drawnFirst.includes(name)),
      [],
    )
    assert.deepEqual(result.lost.filter((node) => !atCorner(node)).map(squareOf), [])
    const never = result.rooms.filter(({ all, been }) => all && !been).map(({ room }) => String(room.at))
    assert.deepEqual(
      never.filter((at) => !tops.includes(at)),
      [],
    )
    // Without the old page the inside of the wardrobe stays shut: four squares, and the corner of a podium. On
    // the roof the squares over a slope count as ground too, but her feet are in the slope itself.
    for (const { room, all, been } of result.rooms)
      if (!tops.includes(String(room.at)))
        assert.ok(all - been <= 8, room.name + ' ' + been + ' of ' + all)
  })
