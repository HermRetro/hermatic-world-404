import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'
import { turn } from '../../src/lands/waterworks/waters.js'

// The second half of the puzzles, 8 to 14, played with keys. Columns and rows of the land; a row is a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const second = 120

/** She stands somewhere in the land as somebody left it. */
function stand(col, row, { kept = {}, ...more } = {}) {
  const world = open('waterworks', { ...at(col, row), kept, ...more })
  world.run('', 30)
  /** Puts her elsewhere without walking there. */
  const put = (c, r) => {
    Object.assign(world.h, { ...at(c, r), vx: 0, vy: 0, ground: null, lastFloor: at(c, r).y })
    world.run('', 30)
  }
  /** Turns a control she is not at. */
  const flow = (control) => {
    const next = turn(world.land.kept, control)
    assert.ok(next, control + ' refuses')
    Object.assign(world.land.kept, next)
    world.run('', 3 * second)
  }
  /** What a save would hold, and the same land raised from it with her at the same place. */
  const again = () =>
    stand(colOf(world.h.x), rowOf(world.h.y), {
      ...more,
      kept: JSON.parse(JSON.stringify(world.land.kept)),
      found: [...world.w.found],
    })
  return { ...world, put, flow, again }
}
const marks = ({ kept: { b, n, w, t } }) => [b, n, w, t].join('')

test('The newt comes through the Throat to the bell only while both waters stand equally high', () => {
  const world = stand(151, 36)
  const { land, run, flow, thing } = world
  const newt = thing('newt')
  // 0213: the Tank stands higher. It looks through the bars and stays.
  run('use', 1)
  assert.ok(
    run('', 12 * second, () => newt.gaze > 0 && colOf(newt.x0) > 56),
    'it has come to the Throat',
  )
  run('', 3 * second)
  assert.equal(land.kept.newt, 't')
  assert.equal(marks(land), '0213')
  flow('pump')
  flow('tap')
  assert.equal(marks(land), '1212')
  run('use', 1)
  assert.ok(run('', 14 * second, () => land.kept.newt === 'n'))
  assert.equal(marks(land), '1311', 'its mark has come along')
  assert.ok(run('', 14 * second, () => !land.state.crossing && colOf(newt.x0) > 135))
  flow('tap')
  assert.equal(marks(land), '1320')
  assert.equal(turn(land.kept, 'tap'), null)
})

test('The organ sings four verses in their order, and the last only when the newt is at home', () => {
  const world = stand(119, 36, { kept: { b: 0, n: 3, w: 0, t: 3 } })
  const { land, run, w } = world
  const blow = () => {
    run('use', 1)
    run('', 10 * second)
  }
  const sung = () => [1, 2, 3, 4].filter((n) => w.on(land, 'verse-' + n)).length
  const state = (b, n, wl, t, newt) => (Object.assign(land.kept, { b, n, w: wl, t, newt }), run('', 4 * second)) // prettier-ignore
  // Too early: the last one first.
  state(0, 2, 1, 3, 't')
  blow()
  assert.equal(sung(), 0)
  state(0, 3, 0, 3, 't')
  blow()
  assert.equal(sung(), 1)
  // The same again is not the next one.
  blow()
  assert.equal(sung(), 1)
  state(2, 1, 1, 2, 't')
  blow()
  assert.equal(sung(), 2)
  // Left in the middle and loaded again.
  const later = world.again()
  assert.equal(
    [1, 2].every((n) => later.w.on(later.land, 'verse-' + n)),
    true,
  )
  state(1, 3, 2, 0, 'n')
  blow()
  assert.equal(sung(), 3)
  state(0, 2, 1, 3, 'n')
  blow()
  assert.equal(sung(), 3, 'one puff is missing')
  assert.ok(!w.on(land, 'organ'))
  state(0, 2, 1, 3, 't')
  blow()
  assert.ok(w.on(land, 'organ'))
  // Then the tallest pipe takes her up to the room behind it.
  world.put(123, 36)
  run('use', 1)
  assert.ok(
    run('', 10 * second, () => !world.h.ride && rowOf(world.h.y) === 22),
    where(world.h),
  )
  run('right', 60)
  assert.ok(colOf(world.h.x) > 127, where(world.h))
  world.run('left', 80)
})
