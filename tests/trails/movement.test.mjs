import assert from 'node:assert/strict'
import { test } from 'node:test'
import { follow, ladderX } from '../../src/scene/camera.js'
import { floorAt, shafts, start } from '../../src/trails/atlas.js'
import { advance, newGame, step } from '../../src/game/index.js'

function run(game, count, keys = {}) {
  const events = []
  for (let i = 0; i < count; i++) {
    const event = advance(game, {
      left: false,
      right: false,
      ...keys,
      jump: i === 0 && keys.jump,
      drop: i === 0 && keys.drop,
    })
    if (event) events.push(event)
  }
  return events
}

test('No autoplay, continuous movement, and no dropping through solid banks', () => {
  const game = newGame()
  const initialX = game.hero.x
  run(game, 20 / step)
  assert.equal(game.started, false)
  assert.equal(game.hero.x, initialX)
  run(game, 10, { drop: true })
  assert.equal(game.hero.ground, start)
  run(game, 15, { left: true })
  assert.ok(game.hero.x < initialX)
  assert.equal(game.hero.ground, start)
  run(game, 36, { right: true })
  assert.ok(game.hero.x > initialX)
  assert.ok(!('coins' in game))
})
test('Jump height follows the hold, with no second jump in the air', () => {
  const short = newGame(),
    high = newGame()
  run(short, 36, { jump: true })
  run(high, 36, { jump: true, held: true })
  assert.ok(short.hero.y - high.hero.y > 30)
  const velocity = high.hero.vy
  run(high, 1, { jump: true, held: true })
  assert.ok(high.hero.vy > velocity)
})

test('The path follows the bridge, turns on the next step, and stops cleanly', () => {
  const g = newGame()
  const events = run(g, 108, { right: true })
  assert.equal(g.hero.vx, 196)
  assert.equal(g.hero.y, floorAt(g.hero.x))
  assert.ok(g.hero.y > 239)
  assert.ok(!events.includes('coin'))
  run(g, 1, { left: true })
  assert.ok(g.hero.vx < 0)
  run(g, 6)
  assert.equal(g.hero.vx, 0)
})
test('A quiet visit still wakes the pool without awarding a pickup', () => {
  const g = newGame()
  run(g, 674, { right: true })
  run(g, 25, { jump: true })
  assert.ok(g.quiet === 0)
  const events = run(g, 340)
  assert.ok(g.quiet > 2)
  assert.ok(!events.includes('coin'))
})
test('The opening trail is safe in either direction even during a buffered jump', () => {
  const g = newGame()
  run(g, 65, { right: true, jump: true, held: true })
  run(g, 14, { right: true, jump: true, held: true })
  run(g, 100, { left: true })
  assert.equal(g.hero.y, floorAt(g.hero.x))
  assert.equal(g.phase, 'playing')
})

test('Outdoor climbs keep their travel time and a steady screen position between landings', (t) => {
  // The shipped trail rides lifts. An edited one can still ask for a ladder.
  for (const shaft of shafts.filter((s) => s.kind === 'lift')) {
    t.mock.property(shaft, 'kind', 'ladder')
    const { top, bottom, x } = shaft
    const game = newGame()
    const h = game.hero
    game.trail = top.trail
    Object.assign(h, { x, y: top.y, lastFloor: top.y, ground: top })
    const view = { x: 0, y: top.y, warp: game.warp }
    const ticks = Math.ceil((bottom.y - top.y) / (155 * step))
    for (const down of [true, false]) {
      const goal = down ? bottom : top
      const input = down ? { drop: true } : { upTap: true }
      h.x = x - 12
      for (let i = 0; i < ticks; i++) {
        advance(game, i === 0 ? input : {})
        follow(view, game, step, { W: 512, H: 320 }, false, 239)
        if (i === 0) {
          assert.ok(ladderX(h, false) < x)
          assert.equal(ladderX(h, true), x)
          assert.equal(h.ladderStart.rungY, bottom.y - 5)
        }
        if (i === ticks - 1) break
        assert.equal(h.climbing, goal)
        if (Math.abs(h.y - h.ladderStart.y) >= 18) {
          assert.equal(ladderX(h, false), x)
          assert.equal(Math.round(h.y) - Math.round(view.y - 239), down ? 248 : 230)
        }
      }
      assert.equal(h.ground, goal)
      assert.equal(h.ladderStart, null)
    }
  }
})
