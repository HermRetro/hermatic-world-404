import assert from 'node:assert/strict'
import test from 'node:test'
import { overlaid, sealed } from '../../../src/lands/kit/paint/sealed.js'
import { hidden, solid } from '../../../src/lands/kit/tiles.js'
import { look } from '../../helpers/look.js'
import { open } from '../../helpers/land.mjs'

const [left, top] = [48000, 6404]
const wall = '#'.repeat(40)
const row = (corner, stuff = '#') =>
  '#' + '.'.repeat(21) + '??' + corner + stuff.repeat(16 - corner.length)
/** A hall with a corner behind its right wall, whose roof comes down in steps. */
const hall = (corner, rock = '#') =>
  [
    ...Array(12).fill(wall),
    row(corner ? ',,' : '##', rock).replaceAll('?', corner ? '?' : rock),
    row(corner ? ',,,' : '###', rock).replaceAll('?', corner ? '?' : rock),
    row(corner ? ',,,,' : '####', rock).replaceAll('?', corner ? '?' : rock),
    row(corner ? ',,,,' : '####', rock).replaceAll('?', corner ? '?' : rock),
    ...Array(4).fill(wall),
  ].join('\n')
const raise = (map) =>
  open(
    { id: 'corner', at: [left, top], look, rooms: [{ at: [0, 0], map }] },
    { x: left + 80, y: top + 256 },
  ).land

test('A corner nobody has found is rock with the lines and the kind of the rock around it', () => {
  const land = raise(hall(true, '#'))
  const plain = raise(hall(false, '#')).pages.get('now')
  const page = sealed(land, land.pages.get('now'))
  assert.ok(land.pages.get('now').bits.some((bits) => bits & hidden))
  assert.deepEqual(page.bits, plain.bits)
  assert.deepEqual(page.stuff, plain.stuff)
  for (const which of ['floors', 'roofs']) {
    assert.equal(page[which].size, plain[which].size)
    for (const [i, line] of plain[which]) assert.deepEqual(page[which].get(i), line)
  }
  assert.ok(sealed(land, land.pages.get('now')) === page, 'it is made once')
})

test('The cover reaches into the rock around a corner and leaves open squares alone', () => {
  const land = raise(hall(true))
  const [corner] = land.veils
  const { bits, cols } = land.sheet
  const squares = overlaid(land, corner)
  const at = (c, r) => squares.has(r * cols + c)
  assert.ok([...corner.cells].every((i) => squares.has(i)))
  // Two squares below the floor of the corner, none in the hall before it.
  assert.deepEqual([at(24, 17), at(24, 18), at(21, 15)], [true, false, false])
  assert.ok([...squares].every((i) => bits[i] & (solid | hidden)))
})
