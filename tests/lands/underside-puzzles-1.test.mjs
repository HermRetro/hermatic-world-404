import assert from 'node:assert/strict'
import test from 'node:test'
import underside from '../../src/lands/underside/index.js'
import { lands } from '../../src/stream/rules.js'
import { open } from '../helpers/land.mjs'

// The first six puzzles, played with keys: right, and wrong in all the ways somebody might.
const [left, top] = underside.at
const col = (h) => (h.x - left) / 16
const row = (h) => (h.y - top) / 16
const where = (h) => col(h).toFixed(1) + ',' + row(h).toFixed(1) + (h.turned ? ' turned' : '')

/** Her in the middle of a column with her feet at the upper edge of a row; `turned` she hangs from there. */
function at(c, r, { turned = false, ...more } = {}) {
  const [x, y] = [left + 16 * c + 8, top + 16 * r]
  const game = open('underside', { x, y, ...more })
  Object.assign(game.h, { x, y, vx: 0, vy: 0, ground: null, turned, lastFloor: y })
  game.run('', 20)
  return game
}
/** What is kept is all that comes back. */
function again({ w }, c, r, more = {}) {
  const saved = JSON.parse(JSON.stringify(lands().keep(w)))
  return at(c, r, { found: saved.found, kept: saved.kept?.underside, ...more })
}

// ---- the bucket

test('A bucket set down gently stays full, and one that lands hard turns her over and not itself', () => {
  const { h, w, run, thing } = at(125, 14)
  const pail = thing('bucket-floor')
  assert.ok(pail.full && !pail.turned)
  run('right', 200, () => Math.abs(h.x - pail.x) < 10)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('left', 14)
  run('', 10)
  run('use', 2)
  run('', 60)
  assert.ok(pail.full && !w.carried, 'set down')
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('up+use', 2)
  run('down', 200, () => h.turned)
  assert.ok(h.turned, 'turned over by it: ' + where(h))
  assert.ok(!pail.full && !pail.turned)
  run('', 120)
  assert.ok(h.ground && h.turned && row(h) < 5.2, where(h))
})

test('Thrown up over her own head it comes back to her hands, full', () => {
  const { h, w, run, thing } = at(126, 14)
  const pail = thing('bucket-floor')
  run('use', 2)
  run('up+use', 2)
  run('', 240, () => w.carried === pail)
  assert.equal(w.carried === pail, true)
  assert.ok(pail.full && !h.turned)
})

test('A tap fills it at once when she holds it out, and by itself when it stands there long enough', () => {
  const { h, w, run, thing } = at(126, 14)
  const pail = thing('bucket-floor')
  const empty = () => Object.assign(pail, { full: false, pose: 0 })
  run('use', 2)
  empty()
  run('left', 200, () => h.x < thing('tap-floor').x - 6)
  run('', 10)
  run('use', 2)
  assert.ok(pail.full && w.carried === pail, 'held out')
  const other = at(140, 14)
  const alone = other.thing('bucket-floor')
  Object.assign(alone, { full: false, pose: 0 })
  assert.ok(other.run('', 120 * 25, () => alone.full))
})

test('The bucket of the ceiling stands on the ceiling, and works the other way round', () => {
  const { h, w, run, thing } = at(127, 5, { turned: true })
  const pail = thing('bucket-ceiling')
  assert.ok(pail.turned && Math.abs(pail.y - pail.h - (top + 80)) < 2, String((pail.y - top) / 16))
  assert.ok(h.turned && h.ground)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('up+use', 2)
  run('down', 200, () => !h.turned)
  assert.ok(!h.turned && pail.turned)
})

test('Carried through the falls an empty bucket is full, and is turned over with her', () => {
  const { h, w, run, thing } = at(105, 13)
  const pail = thing('bucket-floor')
  Object.assign(pail, { x: h.x, y: h.y, full: false, pose: 0 })
  run('', 5)
  run('use', 2)
  assert.equal(w.carried === pail, true)
  run('left', 100, () => h.turned)
  run('', 10)
  assert.ok(h.turned && pail.turned && pail.full, where(h))
})
