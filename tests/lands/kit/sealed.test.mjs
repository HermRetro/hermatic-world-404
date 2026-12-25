import assert from 'node:assert/strict'
import test from 'node:test'
import { concealed, coverOf, sealed } from '../../../src/lands/kit/paint/sealed.js'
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

const hides = (land, corner) => {
  const squares = new Set(coverOf(land, corner))
  return (c, r) => squares.has(r * land.sheet.cols + c)
}

test('The rock around a corner is covered too, and open squares are left alone', () => {
  const land = raise(hall(true))
  const [corner] = land.veils
  const { bits } = land.sheet
  const at = hides(land, corner)
  // Two squares below the floor of the corner, none in the hall before it.
  assert.deepEqual([at(24, 15), at(24, 17), at(24, 18), at(21, 15)], [true, true, false, false])
  assert.ok(coverOf(land, corner).every((i) => bits[i] & (solid | hidden)))
})

test('A cover goes as deep into the rock as the light on its edges', () => {
  const land = raise(hall(true))
  land.look = { ...look, reach: 60 }
  const at = hides(land, land.veils[0])
  assert.deepEqual([at(24, 18), at(24, 19)], [true, true])
})

/** Two corners back to back with something between them, and a hall on either side. */
const pair = (between) => {
  const halls = ('#' + '.'.repeat(9) + '??,,,' + between + ',,,??').padEnd(39, '.') + '#'
  return [...Array(12).fill(wall), ...Array(4).fill(halls), ...Array(4).fill(wall)].join('\n')
}

test('The rock between two corners belongs to the nearer one, once that is found', () => {
  const land = raise(pair('###'))
  const [one, other] = land.veils
  assert.equal(land.veils.length, 2)
  assert.equal(hides(land, other)(16, 13), true)
  one.open = 1
  assert.deepEqual([hides(land, other)(16, 13), hides(land, other)(17, 13)], [false, true])
})

test('Boards, water and thorns within a corner are hidden with it, those that lead out of it are not', () => {
  const inside = (rows) =>
    raise(
      [
        ...Array(12).fill(wall),
        ...rows.map((text) => ('#' + '.'.repeat(9) + '??' + text).padEnd(40, '#')),
        ...Array(4).fill(wall),
      ].join('\n'),
    )
  const land = inside([',,,,,,,,', ',----,,,', ',,,,,,,,', ',~~~^^,,'])
  assert.equal(land.veils.length, 1)
  assert.equal(land.veils[0].cells.size, 4 * 10)
  const page = sealed(land, land.pages.get('now'))
  for (let r = 12; r < 16; r++)
    for (let c = 10; c < 20; c++) assert.ok(page.bits[r * page.cols + c] & solid, [c, r].join())
  // Here the boards go on into a hall behind it.
  const open = inside([',,,,,,,,', ',-------...', ',,,,,,,,###', ',,,,,,,,###'])
  assert.equal(open.veils[0].cells.size, 4 * 10 - 7)
})

test('A gap between two corners is rock as well while they are covered', () => {
  const land = raise(pair('.'))
  const gap = 13 * 40 + 15
  assert.equal(land.veils.length, 2)
  assert.deepEqual([concealed(land.sheet, gap), concealed(land.sheet, 13 * 40 + 5)], [true, false])
  assert.ok(sealed(land, land.pages.get('now')).bits[gap] & solid)
  assert.ok(hides(land, land.veils[0])(15, 13))
})
