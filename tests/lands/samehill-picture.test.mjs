import assert from 'node:assert/strict'
import test from 'node:test'
import { plantAt } from '../../src/lands/samehill/look/plants.js'
import { music, tuneOf } from '../../src/lands/samehill/sounds.js'
import { phrases } from '../../src/lands/sound/phrases.js'
import { open } from '../helpers/land.mjs'

// What stands, passes and sounds on Same Hill besides the riddles.
const [left, top] = [-12240, -316]
const size = 16

function hill(n, col, row, { face = 1, ...more } = {}) {
  const world = open('samehill', {
    x: left + col * size + size / 2,
    y: top + row * size,
    ...more,
    kept: { hill: n, answered: false, sips: 0, ...more.kept },
  })
  world.h.dir = face
  world.run('', 80)
  return world
}
/** Somebody of those behind her or before her, asked in now and nobody else. */
function visit({ land, run }, name, nth = 0) {
  const { far, close } = land.state.behind
  for (const it of [...far, ...close]) it.comes &&= { when: () => false }
  const it = [...far, ...close].filter((one) => one.act.name === name)[nth]
  it.comes = { when: () => true, rest: 1e6 }
  run('', 40)
  assert.ok(it.here, name + ' has not come')
  return it
}

test('the posts stir only on the side she turns her back to', () => {
  const { h, land, run } = hill(3, 146, 20)
  run('', 240)
  for (const [face, still, stirs] of /** @type {const} */ ([
    [1, 'right', 'left'],
    [-1, 'left', 'right'],
  ])) {
    h.dir = face
    const before = structuredClone(land.state.posts)
    run('', 360)
    const { posts } = land.state
    assert.deepEqual(posts[still], before[still], 'she looks at the ' + still)
    assert.notDeepEqual(posts[stirs], before[stirs], 'nobody looks at the ' + stirs)
  }
})

test('what grows on the ring grows there again after every round, and on both sides alike', () => {
  for (let col = 78; col <= 122; col++) assert.ok(plantAt(col) === plantAt(col + 80), 'column ' + col)
  for (let col = 100; col <= 180; col++) assert.ok(plantAt(col) === plantAt(280 - col), 'column ' + col)
  assert.ok(plantAt(100) && !plantAt(140), 'the crest belongs to the bench')
  for (let col = 173; col <= 178; col++)
    assert.ok(!plantAt(col), 'the fallen bench and milestone need room')
})

test('from hill to hill one note of the tune is another one, and stays so', () => {
  const notes = (n) =>
    tuneOf(n).flatMap((phrase, i) =>
      Object.entries(phrase.notes).map(([at, step]) => i + ' ' + at + ' ' + step),
    )
  assert.deepEqual(tuneOf(0), phrases.slice(0, 4))
  assert.deepEqual(notes(1), notes(0))
  for (const n of [2, 3, 4, 5, 7]) {
    const [before, now] = [notes(n - 1), notes(n)]
    assert.equal(before.filter((note) => !now.includes(note)).length, 1, 'hill ' + n)
    assert.equal(now.length, before.length, 'hill ' + n)
  }
})

test('in the sixth hill nothing plays, in the eighth only the low tone until somebody has sat down', () => {
  const sixth = hill(6, 104, 28)
  assert.equal(music(sixth.w, sixth.land).mix, 0)
  const eighth = hill(8, 104, 28)
  assert.deepEqual(music(eighth.w, eighth.land), { mix: { lead: 0 } })
  eighth.land.things.find((it) => it.name === 'newcomer').sat = true
  assert.deepEqual(music(eighth.w, eighth.land), { mix: { lead: 1 } })
})

test('the bell of the marsh is heard in the dips, always from the east, and only once it hangs', () => {
  for (const [col, hangs, wanted] of /** @type {const} */ ([
    [104, true, 1],
    [104, false, 0],
    [146, true, 0],
  ])) {
    const { h, land, w, run } = hill(5, col, col === 146 ? 20 : 28)
    const { on } = w
    w.on = (of, name) => (name === 'marsh/bell' ? hangs : on.call(w, of, name))
    let rings = 0
    for (let n = 0; n < 23 * 120; n++) {
      run('', 1)
      for (const noise of w.noises) if (noise.sound === 'bell' && noise.x > h.x + 300) rings++
    }
    assert.equal(Math.min(1, rings), wanted, 'column ' + col + (hangs ? ' with a bell' : ' without'))
    assert.ok(land.kept.hill === 5)
  }
})

test('the party of nine sits down when she does, and goes on when she does', () => {
  const world = hill(3, 134, 5)
  const party = visit(world, 'party')
  world.run('', 600)
  const gone = party.gone
  assert.ok(gone > 60, 'they have come ' + gone)
  world.run('down', 480)
  const sat = party.gone
  world.run('down', 240)
  assert.equal(party.speed, 0)
  assert.equal(party.gone, sat)
  world.run('', 600)
  assert.ok(party.gone > sat + 40)
})

test('whoever wears the hat lifts one finger while she sits, and is gone some time after she has got up', () => {
  const world = hill(3, 134, 5)
  const hat = visit(world, 'hatted')
  world.run('', 700)
  assert.equal(hat.up, 1)
  assert.equal(hat.lifted, 0)
  world.run('down', 500)
  assert.equal(hat.lifted, 1)
  world.run('', 2400)
  assert.ok(!hat.here)
})

test('the blades bend out of the way of somebody who runs, and are nowhere before the seventh hill', () => {
  const early = hill(3, 146, 20)
  early.run('', 2400)
  assert.ok(early.land.state.behind.close.every((it) => !(it.act.name === 'blades' && it.here)))
  const world = hill(7, 135, 20)
  const blades = visit(world, 'blades')
  world.run('right', 90)
  assert.ok(blades.lean > 0.4, 'they lean ' + blades.lean)
})

test('the night train comes once in a game, on the first crest after everything is as it was', () => {
  const before = hill(3, 146, 20)
  const train = (world) => world.land.state.behind.far.find((it) => it.act.name === 'train')
  before.run('', 1200)
  assert.ok(!train(before).here)
  before.w.set(before.land, 'kept', true, true)
  before.land.kept.hill = 0
  for (let n = 0; n < 40 && !train(before).here; n++) before.run('', 60)
  assert.ok(train(before).here)
  before.run('', 70 * 120)
  assert.ok(!train(before).here)
  before.run('', 6000)
  assert.ok(!train(before).here)
})

test('with reduced motion whoever visits stands still for a while and is gone', () => {
  for (const [name, col, row, n] of /** @type {const} */ ([
    ['hatted', 134, 5, 3],
    ['party', 134, 5, 3],
    ['sole', 134, 5, 3],
    ['blades', 146, 20, 7],
  ])) {
    const world = hill(n, col, row)
    world.g.world.reduced = true
    const it = visit(world, name)
    const x = it.x
    world.run('', 600)
    assert.equal(it.x, x, name + ' moves')
    world.run('', 1500)
    assert.ok(!it.here, name + ' is still there')
  }
})
