import assert from 'node:assert/strict'
import test from 'node:test'
import { air, sheetOf } from '../../../src/lands/kit/tiles.js'

const rows = (...lines) => [
  ...lines.map((line) => line.padEnd(40, ':')),
  ...Array.from({ length: 20 - lines.length }, () => '='.repeat(40)),
]

test('Over a slope under the open sky there is sky, and under a roof the wall goes on', () => {
  const map = rows('::::::', '::[=]:', ':[===]').join('\n')
  const indoors = rows('......', '..[=].', '......').join('\n')
  const { bits, cols, pages } = sheetOf([
    { at: [0, 0], map, pages: { in: [{ at: [0, 0], map: indoors }] } },
  ])
  for (const [col, row] of [
    [2, 1],
    [4, 1],
    [1, 2],
    [5, 2],
  ])
    assert.ok(bits[row * cols + col] & air, `at ${col},${row}`)
  assert.equal(pages.get('in').bits[cols + 2] & air, 0)
})
