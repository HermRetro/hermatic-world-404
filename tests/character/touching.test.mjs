import assert from 'node:assert/strict'
import { test, before, after } from 'node:test'
import { armLength } from '../../src/character/limbs.js'
import { stand } from '../../src/character/stances.js'
import { handling, reaching, wanting } from '../../src/character/handling.js'
import { stances, hands } from '../../src/lands/kit/stance.js'
import { open } from '../helpers/land.mjs'
import machines from '../lands/benches/machines.js'
import places from '../lands/benches/places.js'

class Frame {
  getContext() {
    return this
  }
  fillRect() {}
  getImageData() {
    return { data: new Uint32Array(104 * 104) }
  }
}
const original = globalThis.OffscreenCanvas
before(() => (globalThis.OffscreenCanvas = Frame))
after(() => (globalThis.OffscreenCanvas = original))

// She presses E beside a thing, and her picture is asked for in the same step.
function pressed(bench, upon, dx, use = 'use') {
  const game = open(bench, { upon })
  const { h } = game
  const it = game.thing(upon)
  h.x = it.x + dx
  h.y = it.y
  const draw = stances()
  let time = 0
  const look = (event) =>
    draw({}, game.g, h, event, { dt: 1 / 60, time: (time += 1 / 60), still: false, away: false })
  const film = (keys, ticks) => {
    for (let n = 0; n < ticks; n++) {
      const from = game.events.length
      game.run(keys, 1)
      look(game.events[from])
    }
  }
  film('', 30)
  film(dx > 0 ? 'left' : 'right', 1)
  film(use, 1)
  return { ...game, it, film }
}
const apart = ({ it, h }) => {
  const { front } = hands(h)
  const [x, y] = it.kind.grip(it, h)
  return Math.max(Math.abs(front.x - x), Math.abs(front.y - y))
}

test('Her hand is on it in the very picture in which it answers, from both sides', () => {
  for (const [name, far] of [
    ['lever', 14],
    ['button', 18],
    ['sun', 24],
    ['locked', 16],
  ])
    for (const dx of [-far, far]) {
      const game = pressed(machines, name, dx)
      assert.ok(game.events.length, name + ' answers')
      assert.ok(apart(game) <= 4, `${name} from ${dx}: her hand is ${apart(game)} px away`)
    }
})

test('She turns a wheel hand over hand, and one of them always goes with its rim', () => {
  const game = pressed(machines, 'valve', -20)
  const { h, it } = game
  const [cx, cy] = [it.x, it.y - 28]
  let turned = 0
  for (let n = 0; n < 60 && h.hold; n++) {
    game.film('use', 1)
    turned++
    const knobs = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const a = (k * Math.PI) / 4 + it.turn * it.turns * 2 * Math.PI
      return [cx + 13 * Math.cos(a), cy + 13 * Math.sin(a)]
    })
    const { front, back } = hands(h)
    const gap = Math.min(
      ...[front, back].flatMap((hand) => knobs.map(([x, y]) => Math.hypot(hand.x - x, hand.y - y))),
    )
    assert.ok(gap < 5, `after ${n} steps the nearest hand is ${gap.toFixed(1)} px from where it holds`)
  }
  assert.ok(turned > 30)
})

test('What she reaches for is never farther from her shoulder than her arm is long', () => {
  for (let x = -30; x < 12; x += 3)
    for (let y = -20; y < 44; y += 3) {
      const [sleeve] = reaching([x, y]).arms.slice(1)
      const [[u, v], [a, b]] = sleeve.path
      assert.ok(Math.hypot(a - u, b - v) <= armLength + 1)
    }
})

test('Her hand comes back to where it was, without a leap at the end', () => {
  const one = handling(0.4)
  const to = [-8, 20]
  const end = one.over(stand(), 1, to, wanting(to))
  assert.deepEqual(end.crownAt, stand().crownAt)
  assert.deepEqual(
    end.legs.map((leg) => leg.path),
    stand().legs.map((leg) => leg.path),
  )
})

test('On a stool she comes to sit from above it and not through it', () => {
  const game = pressed(places, 'stool', -14)
  game.film('', 40)
  assert.equal(game.h.hold?.kind, 'seat')
})
