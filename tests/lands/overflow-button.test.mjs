import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/overflow/index.js'
import { explore } from '../../tools/lands/explore.mjs'
import { guarded, openly, from, been, button } from '../helpers/overflow-places.mjs'

/** Every place that ways already found lead to from one square. */
function onward({ nodes, links, land }, [col, row]) {
  const i = row * land.sheet.cols + col
  const list = nodes.filter((node) => node.i === i).map((node) => node.n)
  const seen = new Set(list)
  for (const n of list)
    for (const next of links[n])
      if (!seen.has(next)) {
        seen.add(next)
        list.push(next)
      }
  return new Set(list.map((n) => nodes[n].i))
}

const nobody = "Nobody's Room"

test('From every place that a puzzle or a ride leads to there is a way down to the button', () => {
  // The roof of the house is no ground to begin on.
  const others = Object.entries(guarded).filter(([name]) => name !== nobody && !name.includes('Window'))
  const also = others.map(([, square]) => from(square))
  // The door of the Site Map stays open once it is.
  const result = explore(def, { from: from(button), also, on: ['map'], seconds: 250 })
  assert.ok(!result.ranOut)
  assert.equal(result.blocked.length, 0)
  for (const [name, square] of others) {
    const ways = onward(result, square)
    for (const goal of [button, openly['the counter']])
      assert.ok(ways.has(goal[1] * result.land.sheet.cols + goal[0]), name)
  }
})

test("Out of Nobody's Room she gets to the button and to the counter", () => {
  const result = explore(def, { from: from(guarded[nobody]), on: ['nobody'] })
  assert.ok(been(result, button) && been(result, openly['the counter']))
})
