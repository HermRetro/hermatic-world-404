import { test } from 'node:test'
import assert from 'node:assert/strict'
import { route } from '../helpers/halls.mjs'
import { jumpInputs } from '../../tools/walk-world.mjs'
import { rate, step } from '../../src/explore/walk.js'

function screening(east = false) {
  const r = route('cinema', east)
  if (east) {
    r.jump(1210, 8, 1123)
    r.climb(9, 10, 11, 5)
  } else {
    r.jump(170, 1, 266)
    r.climb(2, 3, 4, 5)
  }
  return r
}

function leap(r, from, to, id) {
  const deck = r.hall.site.journey.decks.find((w) => w.id === 'walk-' + id)
  r.go(from)
  jumpInputs(r.g, { deck, from: r.g.hero.ground, end: r.hall.left + to }, true)
  assert.ok(r.g.hero.ground === deck)
}

function miss(r, x) {
  r.go(x)
  step(r.g, { jump: true, held: true })
  for (let j = 0; j < rate && !r.g.hero.ground; j++) step(r.g, { held: true })
  assert.ok(r.g.hero.ground === r.hall.floors[5], r.g.hero.ground?.id)
}

test('The torn print cannot catch a boot. Missing the leap lands back at the splice.', () => {
  const r = screening()
  miss(r, 620)
  assert.equal(r.g.finds.has('held-print'), false)
  r.use(715, 'Splice film')
  miss(r, 800)
  assert.equal(r.g.finds.has('held-print'), false)
  leap(r, 622, 622, 'emulsion')
  assert.ok(r.g.finds.has('held-print'))
  // Walk into the break in the negative. The exposure stays open.
  r.go(713)
  assert.ok(r.g.hero.ground === r.hall.floors[5])
  assert.ok(r.reload().finds.has('held-print'))
  assert.equal(r.g.finds.has('lost-exposure'), false)
  leap(r, 600, 624, 'emulsion')
  leap(r, 673, 764, 'reversal')
  assert.ok(r.g.finds.has('lost-exposure'))
})

test('Three held exposures lead out onto the marquee, even with motion off', () => {
  for (const east of [false, true]) {
    const r = screening(east)
    r.use(715, 'Splice film')
    for (const [a, z, id, key] of [
      [658, 659, 'emulsion', 'held-print'],
      [673, 766, 'reversal', 'lost-exposure'],
      [759, 676, 'lantern', 'second-sunset'],
      [609, 519, 'leader', 'second-sunset'],
      [490, 483, 'matinee', 'rooftop-family'],
    ]) {
      r.g.reduced = east
      leap(r, a, z, id)
      assert.ok(r.reload().finds.has(key), key)
    }
    r.go(789)
    r.go(1074)
    assert.ok(r.g.hero.ground === r.hall.floors[7])
    r.go(1184)
    r.drop()
    r.go(-40)
    assert.equal(r.g.trail, '')
    assert.ok(r.reload().finds.has('rooftop-family'))
  }
})
