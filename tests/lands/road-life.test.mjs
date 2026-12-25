import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action } from '../../src/game/index.js'
import { floorAt } from '../../src/trails/atlas.js'
import { setTime } from '../../src/nature/simulation.js'
import { people } from '../../src/lands/road/texts.js'

const road = (x, { hour = 17.5, weather = 'clear', ...more } = {}) => {
  const world = open('road', { x, y: floorAt(x) - 6, ...more })
  const on = (at) => {
    setTime(world.g.world, { hour: at, weather })
    world.run('', 3)
  }
  on(hour)
  return { ...world, on }
}

test('Nell goes round the road once a day, on the ground, whatever is shut', () => {
  const { thing, on } = road(6000)
  const nell = thing('nell')
  for (const [hour, x] of [
    [17.6, null],
    [18.15, 186],
    [19.9, 627],
    [20.3, null],
    [21, -62],
    [22, -62],
    [23, null],
    [4, null],
    [10, -1300],
    [12.9, 1880],
    [14.5, 3410],
    [17.4, null],
  ]) {
    on(hour)
    assert.equal(nell.away, x === null, 'at ' + hour)
    if (x === null) continue
    assert.ok(Math.abs(nell.x - x) < 6, 'at ' + hour + ' she is at ' + nell.x)
    assert.ok(Math.abs(nell.y - floorAt(x)) < 4)
  }
})
