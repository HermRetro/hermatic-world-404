import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { people } from '../../src/lands/harbour/texts.js'
import { flown } from '../../src/lands/harbour/parts/flags/grammar.js'
import { open } from '../helpers/land.mjs'

// Who lives in the harbour, met with the keys she walks with.
const { ada, bram } = people

function harbour([col, row], { hour = 9, ...more } = {}) {
  const game = open('harbour', {
    x: def.at[0] + 16 * col + 8,
    y: def.at[1] + 16 * row,
    ...more,
  })
  game.w.sky.setHour(hour)
  game.w.sky.setWeather('clear', 9000)
  // The rain she came in takes three seconds to end.
  game.run('', 400)
  /** Presses E until somebody has said all there is to this, and gives back what was said. */
  game.talk = () => {
    const said = []
    game.run('use', 3)
    for (let n = 0; n < 8 && game.w.line; n++) {
      said.push(game.w.line.text)
      game.run('', 260)
      if (game.w.line) game.run('use', 3)
      game.run('', 10)
    }
    return said
  }
  return game
}
const seconds = (n) => n * 120
/** What stands on the button. */
const button = ({ w, h }) => w.target(h)?.it.id

test('Ada says rain, and gives the visitor her own flag once she has answered', () => {
  const game = harbour([99, 18])
  assert.equal(button(game), 'harbour/ada')
  assert.deepEqual(game.talk(), ada.first)
  game.w.set(game.land, 'answered', true, true)
  game.run('', seconds(12))
  if (!game.w.found.has('item:flag')) game.talk()
  assert.ok(game.w.found.has('item:flag'))
})

test('Bram says no rain', () => {
  const game = harbour([162, 22])
  assert.equal(button(game), 'harbour/bram')
  assert.deepEqual(game.talk(), [bram.first])
})

test('Both letters are taken, and in the evening they sit back to back in one house', () => {
  const west = harbour([99, 18], { found: ['letter:ada'] })
  west.run('use', 3)
  west.run('', seconds(6))
  assert.ok(west.w.found.has('sent:ada'))
  const east = harbour([162, 22], { found: ['letter:bram', 'sent:ada'] })
  assert.equal(east.w.on(east.land, 'sent:bram'), false)
  east.run('use', 3)
  east.run('', seconds(6))
  assert.ok(east.w.found.has('sent:bram'))
  const desk = harbour([171, 22], { found: [...east.w.found] })
  assert.equal(button(desk), 'harbour/letter-bram')
  assert.equal(desk.w.target(desk.h)?.label, 'Read')
  const night = harbour([124, 42], { hour: 20, found: ['sent:ada', 'sent:bram'] })
  const there = (id) => night.w.here(night.thing(id)) && !night.thing(id).away
  night.run('', seconds(1))
  assert.ok(there('ada-tea') && there('bram-tea'))
  assert.ok(!there('ada') && !there('bram'))
  const house = night.thing('house')
  assert.ok(night.thing('ada-tea').x < house.x && night.thing('bram-tea').x > house.x)
})

test('With his crank the chart draws again', () => {
  const still = harbour([174, 22])
  assert.notEqual(button(still), 'harbour/chart')
  const game = harbour([174, 22], { hour: 13.5, found: ['sent:bram'] })
  assert.equal(button(game), 'harbour/chart')
  game.run('use', 3)
  game.run('', seconds(3))
  assert.ok(new Set(game.thing('chart').line).size > 2)
})

test('A puffin comes and sits beside her, and goes back when she gets up', () => {
  const { run, thing, h } = harbour([229, 34], { hour: 15 })
  const crew = thing('crew-field')
  run('down', seconds(6))
  const beside = crew.birds.filter((one) => one.beside)
  assert.equal(beside.length, 1)
  assert.ok(Math.abs(beside[0].x - h.x) < 24)
  run('', seconds(1))
  run('right', 40)
  run('', seconds(6))
  assert.ok(crew.birds.every((one, n) => !one.beside && Math.abs(one.x - crew.x - crew.seats[n]) < 32))
})

test('At night one of the crew has the watch, and all lie flat at a bang', () => {
  const { w, run, thing } = harbour([229, 34], { hour: 23.5 })
  const crew = thing('crew-field')
  run('', seconds(1))
  assert.equal(crew.birds.filter((one) => !one.sleeps).length, 1)
  w.call('thud', crew.x, crew.y, null, 300)
  run('', 2)
  assert.ok(crew.fear > 0)
})

test('Nobody who lives here takes the button from a line', () => {
  for (const [mast, col, row] of [
    ['ada', 105, 18],
    ['bram', 154, 22],
    ['field', 227, 34],
    ['row', 67, 37],
  ])
    for (const hour of [9, 12.5, 21])
      assert.equal(button(harbour([col, row], { hour })), 'harbour/line-' + mast)
})

test('They know what she has hoisted', () => {
  const { land, w, run, thing } = harbour([227, 34])
  const line = thing('line-field')
  Object.assign(line, { clips: ['she', 'not', null, null], up: true, hers: true, rise: 1 })
  run('', seconds(4))
  assert.ok(flown(land, 'field'))
  assert.ok(land.state.heard.trailing && land.state.heard.any)
  assert.equal(land.state.heard.trailing.mast, 'field')
  assert.ok(w)
})
