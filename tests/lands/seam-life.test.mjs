import test from 'node:test'
import assert from 'node:assert/strict'
import { afloat, at, colOf, rowOf, seam } from '../helpers/seam.mjs'

// Who lives in the Seam and what there is to find in it, played with keys.
const toysOf = (land) => land.things.filter((it) => it.foot && (it.shore || it.sea))

test('small things: each stands on ground on its own side, and not in rock', () => {
  const { w, land } = seam(88, 38)
  const wrong = []
  for (const it of toysOf(land)) {
    if (it.free || it.place) continue
    for (const side of ['now', 'wet']) {
      if (!(side === 'now' ? it.shore : it.sea)) continue
      const [x, y] = [Math.round(it.x), Math.round(it.foot[side])]
      const where = `${colOf(it.x).toFixed(1)},${rowOf(y).toFixed(1)} ${side}`
      if (!w.plane.filled(x, y, y + 1, false, side)) wrong.push(where + ' has no ground')
      if (w.plane.filled(x, y - 12, y - 3, false, side)) wrong.push(where + ' stands in rock')
    }
  }
  assert.deepEqual(wrong, [])
})

test('small things: none stands on anything else that answers', () => {
  const { land } = seam(88, 38)
  const others = land.things.filter(
    (it) => it.kind.use && !it.foot && it.id !== 'pull' && it.id !== 'etta',
  )
  const wrong = []
  for (const it of toysOf(land))
    for (const other of others)
      if (Math.abs(other.x - it.x) < 14 && Math.abs(other.y - it.y) < 24)
        wrong.push(`${colOf(it.x).toFixed(1)},${rowOf(it.y).toFixed(1)}: ${other.name ?? other.id}`)
  assert.deepEqual(wrong, [])
})

const ettaOf = ({ thing }) => thing('etta')
const gapOf = ({ land }, it) => Math.abs(it.x - land.state.line) / 16

test('Etta works beside the line, goes over to its other side, and follows it when it is moved', () => {
  const s = seam(88, 38)
  const etta = ettaOf(s)
  s.run('', 30)
  assert.ok(gapOf(s, etta) < 6.5, 'within six squares')
  const sides = new Set()
  let worst = 0
  for (let n = 0; n < 60; n++) {
    s.run('', 90)
    if (!etta.feeds && !s.land.state.feeding && etta.fed)
      sides.add(Math.sign(etta.x - s.land.state.line))
    worst = Math.max(worst, etta.feeds ? 0 : gapOf(s, etta))
  }
  assert.equal(sides.size, 2, 'on both sides in 45 seconds')
  const far = seam(89, 38, { line: 90 })
  const her = ettaOf(far)
  far.run('', 60)
  assert.ok(gapOf(far, her) < 6.5)
  assert.ok(far.lead(80), 'she walks off with the line')
  far.run('', 700)
  assert.ok(her.feeds || gapOf(far, her) < 6.5, 'and Etta comes after it')
})

test('Etta feeds the tank once in a visit, with the desk dry', () => {
  const s = seam(80, 38, { line: 90 })
  const etta = ettaOf(s)
  let fed = 0
  let was = false
  for (let n = 0; n < 160; n++) {
    s.run('', 60)
    if (s.land.state.feeding && !was) fed++
    was = !!s.land.state.feeding
  }
  assert.equal(fed, 1)
  assert.ok(etta.fed)
  const wet = seam(80, 38, { line: 50, on: ['pin1'] })
  for (let n = 0; n < 60; n++) {
    wet.run('', 60)
    assert.ok(!wet.land.state.feeding, 'not while the desk is under water')
  }
})

const wordsNow = ({ w }) => w.line?.text ?? ''

test('Etta greets her once, and has something to say about what she did', () => {
  const s = seam(88, 38)
  const etta = ettaOf(s)
  s.run('', 20)
  Object.assign(s.h, { x: etta.x - 30 })
  s.run('', 40)
  assert.equal(wordsNow(s), 'Quiet, please. The books are asleep on that side.')
  s.run('use', 1)
  s.run('', 20)
  s.run('use', 1)
  s.run('', 200)
  const t = seam(80, 38, { line: 84, on: [] })
  const her = ettaOf(t)
  t.run('', 20)
  t.w.found.add('etta/met')
  Object.assign(t.h, { x: her.x + 40 })
  t.run('', 900)
  t.w.set(t.land, 'cage', true, true)
  let heard = false
  for (let n = 0; n < 80 && !heard; n++) {
    t.run('', 15)
    heard = wordsNow(t).startsWith('You may leave the cage open')
  }
  assert.ok(heard, 'what has just come true she remarks on')
})

test('Etta sleeps on her thread as long as the lamp over the tank is out', () => {
  const s = seam(88, 38, { line: 92 })
  const etta = ettaOf(s)
  s.run('', 30)
  s.w.set(s.land, 'night', true)
  s.run('', 900)
  assert.ok(etta.sleeping, s.where(etta) + ' ' + etta.act + ' ' + etta.walking)
  assert.ok(gapOf(s, etta) < 2)
  assert.ok(s.go(s.lineOf()))
  assert.equal(s.w.target(s.h)?.it.name, 'pull', 'the line can still be taken')
})

const sitUntil = ({ run }, done, most = 3000) => run('down', most, done)

test('seam-1 is put out by HERMITS, rolls to the desk, and with it the winding stair has all its steps', () => {
  const s = seam(63, 38, { line: 96 })
  const square = s.land.things.find((it) => it.art === 'seam-1' && it.from)
  s.run('', 60)
  assert.ok(square.away || !s.w.meets(square), 'nobody has moved out yet')
  s.w.set(s.land, 'moved', true, true)
  s.run('', 1500)
  assert.ok(Math.abs(colOf(square.x) - 59.6) < 1.5, 'beside the desk: ' + s.where(square))
  assert.ok(s.go(60.6))
  sitUntil(s, () => s.w.found.has('square:seam-1'))
  assert.ok(s.w.found.has('square:seam-1'), 'it trusts whoever sits with it')
  // Up the post: from the board at row 29 the gap is before her eyes.
  Object.assign(s.h, at(58, 29), { vx: 0, vy: 0 })
  s.run('', 900)
  assert.ok(s.w.found.has('home:seam-1'), 'it leaps into its gap: ' + s.where(square) + square.mode)
  s.run('', 120)
  assert.ok(s.w.plane.boards(Math.round(square.land.left + 61 * 16), s.land.top + 26 * 16), 'a board')
  const later = s.again(63, 38)
  later.run('', 60)
  assert.ok(
    later.w.plane.boards(later.land.left + 61 * 16, later.land.top + 26 * 16),
    'also another day',
  )
})

test('seam-2 lives on the line and comes down to whoever sits beside it on the east gallery', () => {
  const s = seam(94, 18, { line: 96 })
  const square = s.land.things.find((it) => it.art === 'seam-2' && it.from)
  s.run('', 60)
  assert.equal(Math.round(colOf(square.x)), 96)
  assert.ok(rowOf(square.y) < 14)
  const far = seam(66, 38, { line: 64, on: ['pin1', 'pin2'] })
  const there = far.land.things.find((it) => it.art === 'seam-2' && it.from)
  far.run('', 60)
  assert.equal(Math.round(colOf(there.x)), 64, 'it goes wherever the line goes')
  sitUntil(s, () => s.w.found.has('square:seam-2'))
  const how = [s.where(square), s.where(), s.h.sit, square.waited, square.mode, s.w.quiet].join(' ')
  assert.ok(s.w.found.has('square:seam-2'), how)
})

test('Kit has left a leaf among the maps, and it is there once the sea has gone from the cabinet', () => {
  const dry = seam(125, 35, { line: 132, on: ['pin1', 'pin2'] })
  dry.run('', 60)
  assert.equal(dry.w.target(dry.h)?.it.name, 'page:kit-8')
  dry.run('use', 1)
  dry.run('', 30)
  assert.ok(dry.w.found.has('page:kit-8'))
  const wet = seam(125, 35, { line: 96 })
  wet.run('', 60)
  assert.notEqual(wet.w.target(wet.h)?.it.name, 'page:kit-8')
})

test('The sign at the Bottom can be had once the gravel is gone', () => {
  const before = seam(166, 58, { line: 150, on: ['pin1', 'pin2'] })
  before.go(172)
  assert.ok(!before.w.found.has('odd:seam'))
  const s = seam(166, 58, { line: 196, on: ['pin1', 'pin2', 'pin3'], kept: { swept: true } })
  s.run('', 30)
  s.go(173)
  s.run('', 60)
  assert.ok(s.w.found.has('odd:seam'))
})

test('Exactly at the line in the hall the handheld shows somebody who reads about whales', () => {
  const s = seam(72, 38, { line: 68, on: ['pin1', 'pin2'], gear: ['handheld'] })
  s.run('', 60)
  assert.ok(!s.w.found.has('girl:seam'))
  // A step beside it, or she would take the line in her hand.
  assert.ok(s.go(70))
  assert.equal(s.w.target(s.h)?.it.name, undefined, 'nothing else to press E for')
  s.run('use', 200)
  assert.ok(s.h.old)
  assert.ok(s.w.found.has('girl:seam'))
})

test('Ringing at the small library: whoever opens looks out for a minute, and Etta knows about it', () => {
  const s = seam(58.3, 38, { line: 50, on: ['pin1', 'pin2'] })
  s.run('', 30)
  assert.ok(s.use('doorstep'), s.where() + ' ' + s.w.target(s.h)?.it.name + s.w.line?.text)
  assert.ok(s.land.state.bell > 55)
  assert.ok(s.land.state.catfish, 'the cat has become one')
  s.run('', 60 * 120 + 60)
  assert.equal(s.land.state.bell, 0)
  assert.equal(s.w.line ?? null, null)
})

test('The cat is a catfish as long as her place is under water, and a cat again afterwards', () => {
  const s = seam(70, 38, { line: 66, on: ['pin1', 'pin2'] })
  s.run('', 30)
  assert.ok(!s.land.state.catfish)
  const wet = seam(62, 38, { line: 52, on: ['pin1', 'pin2'] })
  wet.run('', 30)
  assert.ok(wet.land.state.catfish)
  wet.land.kept.at = 60
  wet.w.change(wet.land, { line: wet.land.left + 60 * 16 }, { if: 'lift' })
  wet.run('', 30)
  assert.ok(!wet.land.state.catfish && wet.land.state.catBack)
})

test('The two rolling shelves do not part for whoever leans on them, but for whoever sits down', () => {
  const s = seam(82, 58, { line: 96 })
  const shelves = s.thing('rolling')
  s.run('', 30)
  assert.ok(s.use('rolling'))
  s.run('', 200)
  assert.equal(shelves.part, 0)
  sitUntil(s, () => shelves.part === 1, 600)
  assert.equal(shelves.part, 1)
  assert.ok(s.w.found.has('seam/shelfmouse'))
  s.go(92)
  s.run('', 200)
  assert.equal(shelves.part, 0, 'they shut behind her')
})

test('On the fin of the whale she goes down along the gravel and up on its breath, and never gets stuck', () => {
  const s = afloat(100, 15, { line: 70, on: ['whale', 'pin1', 'pin2'], kept: { swept: true } })
  const [whale] = s.land.state.whales
  s.run('', 5)
  let rides = 0
  const notes = []
  for (let from = 0; from < 5; from++) {
    s.run('', 700)
    const fin = s.thing('spout')
    Object.assign(s.h, { x: fin.x, y: fin.y + 8, vx: 0, vy: 0, hold: null })
    s.run('', 2)
    if (!s.use('spout')) {
      notes.push('no fin ' + whale.place + s.where() + s.h.swimming)
      continue
    }
    let deepest = 0
    let highest = 99
    s.run('', 2400, () => {
      const row = rowOf(s.h.y)
      deepest = Math.max(deepest, row)
      highest = Math.min(highest, row)
      return !s.h.hold
    })
    assert.ok(!s.h.hold, 'let go of again')
    assert.ok(!whale.ridden)
    notes.push(highest.toFixed(1) + '-' + deepest.toFixed(1) + '@' + s.where())
    if (highest < 6.2 && deepest > 15) rides++
    s.run('', 60)
    assert.ok(s.h.swimming, 'back in the sea')
  }
  assert.ok(rides >= 3, 'rides that went all the way: ' + rides + ' ' + notes.join(' '))
})
