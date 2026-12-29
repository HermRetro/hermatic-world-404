import assert from 'node:assert/strict'
import test from 'node:test'
import { cryptPerch } from '../../src/nature/perches.js'
import { winch } from '../../src/trails/regions/whispering-pines.js'
import { floorAt } from '../../src/trails/atlas.js'
import { brush } from '../../src/art/brush.js'
import { newGame } from '../../src/game/index.js'
import { wildlifeArt, critter } from '../../src/nature/fauna.js'
import { advanceWorld, setTime } from '../../src/nature/simulation.js'

function pixels() {
  const mask = new Set()
  const art = brush({
    fillRect(x, y, w, h) {
      for (let i = x; i < x + w; i++) for (let j = y; j < y + h; j++) mask.add(i + ',' + j)
    },
  })
  return { art, has: (x, y) => mask.has(x + ',' + y) }
}

test('Every owl has a permanent ledge or rooted branch, including while asleep', () => {
  const g = newGame()
  const owls = g.world.animals.flat().filter((a) => a.kind === 'owl')
  assert.equal(owls.length, 4)
  setTime(g.world, { hour: 12 })
  for (const owl of owls) {
    assert.equal(owl.mode, 'sleep')
    // Isolate this habitat so unrelated background pixels cannot support it.
    g.world.animals = [[owl]]
    const x = owl.home
    const y = x === winch.perch ? floorAt(winch.x) - winch.height - 2 : floorAt(x) - 54
    const { art, has } = pixels()
    wildlifeArt(art, g, 0, x - 48, y - 24, 96, 110)
    for (let u = x - 5; u <= x + 5; u++) assert.ok(has(u, y), 'feet at ' + u)
    assert.equal(owl.perch.y, y)
    if (x === winch.perch) {
      for (let v=y;v<floorAt(x+6);v++)assert.ok(has(x+6,v),'winch brace at '+v)
    } else if (x === cryptPerch) {
      for (let u = x-10; u <= x+14; u++) assert.ok(has(u, y), 'corbel at ' + u)
      for (let v = y; v < floorAt(x-6); v++) assert.ok(has(x-6, v), 'buttress at ' + v)
    } else {
      for (let u = x - 20; u <= x - 12; u++)
        for (let v = y; v < floorAt(u); v++) assert.ok(has(u, v), 'root at ' + u)
    }
  }
})

test('At dusk the owl takes off from its ledge before hunting over the path', () => {
  const g = newGame()
  const owl = g.world.animals.flat().find((a) => a.home === cryptPerch)
  setTime(g.world, { hour: 19.5 })
  assert.equal(owl.mode, 'perch')
  assert.equal(owl.y, owl.perch.y)
  Object.assign(g.hero, { x: owl.home + 300, y: floorAt(owl.home) })
  for (let i = 0; i < 4; i++) advanceWorld(g)
  assert.equal(owl.mode, 'hunt')
  assert.ok(Math.abs(owl.y - owl.perch.y) <= 4)
})

test('The owl keeps its wings extended until it reaches the ledge on both axes', () => {
  const g = newGame()
  const owl = g.world.animals.flat().find((a) => a.home === cryptPerch)
  setTime(g.world, { hour: 20 })
  assert.equal(owl.mode, 'perch')
  Object.assign(g.hero, { x: owl.home + 300, y: floorAt(owl.home) })
  Object.assign(owl, { x: owl.home + 8, y: owl.perch.y - 35, mode: 'scatter' })
  for (let i = 0; i < 16; i++) advanceWorld(g)
  assert.equal(owl.x, owl.home)
  assert.ok(owl.y < owl.perch.y)
  assert.equal(owl.mode, 'return')
  const { art, has } = pixels()
  critter(art, 'owl', 0, owl.mode)
  assert.ok(has(14, -8))
  for (let i = 0; i < 28; i++) advanceWorld(g)
  assert.equal(owl.mode, 'perch')
  assert.equal(owl.y, owl.perch.y)
})

test('Reduced motion brings hunting owls and startled kingfishers to their supports', () => {
  const g = newGame()
  g.world.reduced = true
  for (const [kind, hour] of [
    ['owl', 22],
    ['bird', 10],
  ]) {
    const birds = g.world.animals.flat().filter((a) => a.kind === kind)
    for (const a of birds) Object.assign(a, { mode: 'scatter', x: a.home - 12, alarm: 1 })
    setTime(g.world, { hour })
    for (const a of birds) {
      assert.equal(a.mode, 'perch')
      assert.equal(a.x, a.home)
      const height = kind === 'owl' ? 54 : a.home === 168 ? 44 : 0
      if (a.home === winch.perch) {
        assert.equal(a.y,floorAt(winch.x)-winch.height-2)
        continue
      }
      assert.equal(a.y, floorAt(a.home) - height)
    }
  }
})

test('Hooves and the bases of placed scenery follow individual ground heights', async () => {
  const { stag } = await import('../../src/trails/scenery/wildlife.js')
  const { drawProp } = await import('../../src/trails/scenery/props.js')
  for (const sign of [-1, 1]) {
    const ground = (x) => Math.round(sign * x * 0.6)
    const deer = pixels()
    stag(deer.art, -14, 0, 0, 0, 0, false, ground)
    for (const x of [-13, 4, -4, 13]) assert.ok(deer.has(x, ground(x) - 1))
    const pine = pixels()
    drawProp(pine.art, 'pine', 0, 0, 117, 0, ground)
    for (let dx = -1; dx <= 1; dx++) assert.ok(pine.has(dx, ground(dx) - 1))
    const grazing = pixels()
    stag(grazing.art, -14, 0, Math.PI / (2 * 0.89), 400, 0, false, ground)
    assert.ok(grazing.has(-34, ground(-34) - 5), 'nose tracks the grass on both slopes')
    for (const kind of ['flowers', 'boulder', 'lantern', 'mushroom']) {
      const { art, has } = pixels()
      drawProp(art, kind, 0, 0, 20, 0, ground)
      const supports =
        kind === 'flowers'
          ? [-10, -5, 0, 5, 10]
          : kind === 'boulder'
            ? [-14, -10, 0, 10, 14]
            : [-2, 0, 2]
      for (const dx of supports) {
        // The wide, tapered base of a boulder can be embedded in the uphill bank.
        const contact = kind === 'boulder' ? Math.max(0, ground(dx) - 1) : ground(dx) - 1
        assert.ok(has(dx, contact), kind + ' at ' + dx)
      }
    }
  }
})

test('Canopy finches react to nearby footsteps, settle, then return after the walk clears', async () => {
  const { wildlife } = await import('../../src/trails/scenery/wildlife.js')
  const g = newGame()
  g.world.animals = []
  const home = -1945
  const deck = floorAt(home, 'Pine Crown')
  function frame(tick) {
    g.world.ticks = tick
    const birds = []
    const ctx = {
      fillRect(x, y) {
        if (this.fillStyle === '#bb5a4d') birds.push([x + 5, y + 8])
      },
    }
    wildlife(ctx, g, tick / 120, home - 190, deck - 125, 380, 210)
    return birds
  }
  Object.assign(g.hero, { x: home - 25, y: floorAt(home), vx: 120 })
  const resting = frame(0)
  assert.deepEqual(resting[0], [home, deck], 'footsteps below the bridge do not startle birds')
  g.hero.y = deck
  assert.deepEqual(frame(4), resting)
  const flying = frame(44)
  assert.equal(flying.length, 2)
  assert.ok(flying.every(([x, y]) => x > home && y < deck - 35))
  const landed = frame(180)
  for (const [x, y] of landed) {
    assert.ok(x > home + 90)
    assert.equal(y, floorAt(x, 'Pine Crown'))
  }
  assert.deepEqual(frame(300), landed, 'birds keep their distance while the player lingers')
  g.hero.x = home + 250
  assert.deepEqual(frame(304), landed)
  assert.deepEqual(frame(450), resting)
  g.hero.x = home + 25
  frame(454)
  assert.ok(frame(494)[0][0] < home, 'approaching from the other side reverses the flight')
  g.world.reduced = true
  assert.deepEqual(frame(498), resting)
  assert.deepEqual(frame(560), resting)
})
