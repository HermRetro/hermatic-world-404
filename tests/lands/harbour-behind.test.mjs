import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { calm } from '../../src/lands/harbour/behind/calm.js'
import { sentences } from '../../src/lands/harbour/behind/station.js'
import { hung } from '../../src/lands/harbour/behind/visits.js'
import { open } from '../helpers/land.mjs'

// What goes on in the distance of the harbour: when it comes, what it answers to, and that no two large things
// come at once.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const seconds = (n) => Math.round(n * 120)

function harbour(at, on = [], more = {}) {
  const found = on.map((name) => 'on:harbour/' + name)
  const game = open('harbour', {
    x: x(at[0]),
    y: y(at[1]),
    ...more,
    found: [...found, ...(more.found ?? [])],
  })
  const { far, close } = game.land.state.behind
  /** Somebody of the distance, by name. */
  game.one = (name) => [...far, ...close].find((it) => it.name === name)
  return game
}

test('An anchor comes up before the quay after a minute, waits while she sits, and comes once', () => {
  const { one, run, w } = harbour([232, 52])
  const it = one('hauling')
  assert.ok(!run('', seconds(50), () => it.here))
  assert.ok(run('', seconds(20), () => it.here))
  run('', seconds(4))
  const sitting = run('down', seconds(6), () => w.quiet >= 1 && it.speed === 0)
  assert.ok(sitting, 'it hangs still')
  const { gone } = it
  run('down', seconds(3))
  assert.ok(it.gone === gone && it.turned > 0.5)
  assert.ok(run('', seconds(30), () => !it.here))
  run('', seconds(120))
  assert.ok(!it.here, 'not again on this visit')
})

test('The clouds write the last of her flags, not those of the keepers', () => {
  const { one, run, w, h, thing } = harbour([105, 18])
  const it = one('writing')
  run('', seconds(3))
  assert.ok(it.word === null)
  const line = thing('line-ada')
  assert.ok(w.target(h)?.it === line)
  const press = (key) => {
    run(key, 2)
    run('', 6)
  }
  press('use')
  press('right')
  press('down')
  for (let n = 0; n < 6; n++) press('right')
  press('up')
  assert.ok(run('', seconds(3), () => it.word))
  assert.equal(line.clips.filter(Boolean).join(' '), 'she up')
  assert.equal(it.word, 'up')
  assert.ok(it.t < -18, 'it takes its time')
})

test('The mast on the far rock says one more sentence on each day the lamp is lit', () => {
  const { one, run, land, w } = harbour([264, 22])
  const it = one('far-station')
  const lit = (is) => w.set(land, 'lens-lamp', is)
  // The ring of the lamp says for itself that it has no glass, so it is told again in every step.
  const wait = (is, ticks) => {
    for (let n = 0; n < ticks; n++) {
      run('', 1)
      lit(is)
    }
  }
  wait(true, seconds(4))
  assert.ok(it.says === null || it.says === sentences[0])
  it.act.step(it, w, 3)
  lit(true)
  it.act.step(it, w, 3)
  assert.ok(it.says === sentences[0] && land.kept.answers === 1)
  lit(false)
  it.act.step(it, w, 0.1)
  assert.ok(it.says === null)
  lit(true)
  it.act.step(it, w, 3)
  assert.ok(it.says === sentences[0], 'the same as long as it is the same day')
  land.kept.answerDay--
  lit(false)
  it.act.step(it, w, 0.1)
  lit(true)
  it.act.step(it, w, 3)
  assert.ok(it.says === sentences[1])
})

test('Forty chairs leave once, on an evening after both letters, and never while something else is there', () => {
  const { w, land, one } = harbour([112, 18], [], { found: ['sent:ada', 'sent:bram'] })
  const it = one('removal')
  assert.ok(it.comes.once)
  // What is there now keeps the others away for three quarters of a minute.
  land.state.wonder = w.time
  assert.ok(!calm(land, w) && !w.meets(it, it.comes.when))
  land.state.wonder = w.time - 46
  assert.ok(w.meets(it, it.comes.when))
  const other = harbour([112, 18], [], { found: ['sent:ada'] })
  assert.ok(!other.w.meets(other.one('removal'), it.comes.when), 'one letter is not enough')
})

test('The kite nobody holds is up, then only its line is there, then it lies on the Crown with a leaf', () => {
  const { w, land, thing } = harbour([210, 12])
  const visits = w.visits
  const after = (n) => {
    w.visits = () => n
    return hung({ land }, w)
  }
  assert.deepEqual([1, 8, 9, 10, 30].map(after), ['up', 'up', 'slack', 'down', 'down'])
  assert.ok(w.here(thing('tail')))
  after(9)
  assert.ok(!w.here(thing('tail')) && !w.here(thing('red-kite')))
  w.visits = visits
})
