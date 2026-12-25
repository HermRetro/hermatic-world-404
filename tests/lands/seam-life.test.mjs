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

/** Up a stair of boards that take turns: `treads` are `[column, row]`, from below. */
function climbs(s, treads) {
  const { run, h } = s
  for (const [col, row] of treads) {
    const { x } = at(col, 0)
    const way = () => (h.x < x - 5 ? 'right' : h.x > x + 5 ? 'left' : '')
    for (let n = 0; n < 8 && !(h.ground && Math.abs(rowOf(h.y) - row) < 0.6); n++) {
      run('jump', 1)
      for (let k = 0; k < 80; k++) run([way(), k < 45 && 'jump'].filter(Boolean).join('+'), 1)
    }
    if (Math.abs(rowOf(h.y) - row) > 0.6) return false
  }
  return true
}

test('With nothing in her hands she falls through the well and comes back to the lift she came with', () => {
  const s = seam(27, 18, { line: 96 })
  const { run, h, where } = s
  // Down the well, out of the bottom of the sea, down to the floor below the Hem.
  run('right', 25)
  run('', 60)
  run('jump', 20)
  run('', 200)
  assert.ok(
    run('down', 1500, () => h.y > at(0, 31).y && !h.swimming),
    where(),
  )
  run('', 200)
  assert.ok(s.go(23), where())
  run('', 200)
  assert.equal(Math.round(rowOf(h.y)), 58, where())
  // East to the Low Stacks and up its stair: the grating lifts from below for everybody.
  assert.ok(s.go(71, { most: 500 }), where())
  run('', 30)
  const up = climbs(s, [
    [71, 55],
    [74, 53],
    [71, 50],
    [74, 47],
    [71, 44],
    [74, 41],
  ])
  assert.ok(up, where())
  run('jump', 60)
  run('right', 30)
  run('', 60)
  assert.equal(Math.round(rowOf(h.y)), 38, 'in the hall: ' + where())
  // She brings the sea to the pin, swims up in it, and kicks off to the gallery and home.
  assert.ok(s.go(s.lineOf() - 1, { most: 400 }), where())
  assert.ok(s.lead(66), [s.lineOf(), s.where(), s.w.target(s.h)?.it.name, h.hold?.kind].join(' '))
  assert.ok(s.go(68), where())
  assert.ok(
    run('jump+up', 2000, () => rowOf(h.y) < 17.6),
    where(),
  )
  run('left', 200, () => !h.swimming)
  run('left', 6)
  run('left+jump', 1)
  run('left+jump', 120, () => h.ground)
  assert.ok(h.ground && rowOf(h.y) < 18.2, 'on the gallery: ' + where())
  assert.ok(s.go(12, { most: 500 }), where())
})

test('From the bucket she comes down with the river and out of the sea', () => {
  const s = seam(194, 4, { line: 96 })
  const { run, h, where } = s
  run('left', 600, () => h.swimming)
  assert.ok(h.swimming, where())
  run('left', 2000, () => colOf(h.x) < 167)
  assert.ok(
    run('down', 2000, () => rowOf(h.y) >= 33),
    where(),
  )
  for (let n = 0; n < 900 && h.swimming; n++)
    run('left' + (rowOf(h.y) > 35 ? '+up' : rowOf(h.y) < 34 ? '+down' : ''), 10)
  assert.ok(!h.swimming && colOf(h.x) < 97, where())
})

/** Why the line does not come along: where she is, what she holds and what stands near her. */
const halted = ({ w, h, land, lineOf, where }) =>
  [
    lineOf(),
    where(),
    h.hold?.kind,
    JSON.stringify(land.state.snag),
    ...w.boxes
      .filter((b) => b.right > h.x - 40 && b.left < h.x + 40 && b.bottom > h.y - 40 && b.top < h.y + 8)
      .map((b) => b.thing?.name),
  ].join(' ')

test('From where the line rests in a new game she can walk it to the first pin, and to the table the other way', () => {
  const west = seam(94, 38)
  west.run('', 30)
  assert.ok(west.lead(66), halted(west))
  const east = seam(94, 38)
  east.run('', 30)
  east.lead(110)
  assert.equal(east.lineOf(), 98, halted(east))
})

/** Walks to a column, over what is in the way, and on her knees where it is low. */
function strides({ run, h }, goal) {
  const way = goal > colOf(h.x) ? 'right' : 'left'
  const there = () => (way === 'right' ? colOf(h.x) >= goal : colOf(h.x) <= goal)
  const low = (col) => (col > 122 && col < 131.5) || (col > 148 && col < 157)
  for (let n = 0, x = NaN; n < 400 && !there(); n++) {
    const stuck = Math.abs(h.x - x) < 2
    x = h.x
    if (low(colOf(h.x)) && rowOf(h.y) > 54) run('down+' + way, 10, there)
    else run(stuck ? way + '+jump' : way, stuck ? 24 : 10, there)
  }
  run('', 30)
  return there()
}

/** From the floor of the tunnel up to the case, and the volume into one of its gaps. */
function toTheCase(s, name) {
  assert.ok(strides(s, 136.8), 'onto the stone below the case: ' + s.where())
  for (let n = 0; n < 6 && rowOf(s.h.y) > 52.4; n++) {
    s.run('', 20)
    s.run('jump', 22)
    s.run('jump+right', 60)
    if (rowOf(s.h.y) > 52.4) strides(s, 136.8)
  }
  assert.equal(Math.round(rowOf(s.h.y)), 52, 'up to the case: ' + s.where())
  assert.ok(s.w.carried === s.thing(name), 'it is still on her head')
  assert.ok(s.go(141.5), s.where())
  assert.ok(s.use('gap-1'), s.where() + ' ' + s.w.target(s.h)?.it.name)
}

const opened = ['pin1', 'pin2', 'pin3', 'card', 'cage', 'hearth']
const doors = ['seam/fire-door', 'seam/grate']

test('Volume Three goes all the way from the ash room to the case', () => {
  const s = seam(46, 49, { line: 160, on: opened, found: doors })
  s.run('', 20)
  assert.ok(s.go(45.5) || s.go(45), s.where())
  assert.ok(s.use('volume-3'), s.where() + ' ' + s.w.target(s.h)?.it.name)
  assert.ok(
    s.run('right', 300, () => colOf(s.h.x) >= 48.5),
    s.where(),
  )
  s.run('', 160)
  assert.ok(rowOf(s.h.y) > 55, 'down through the flap: ' + s.where())
  toTheCase(s, 'volume-3')
})

test('Volume Four goes all the way from the last shelf to the case', () => {
  const s = seam(192, 30, { line: 196, on: opened, found: doors })
  s.run('', 20)
  assert.ok(s.go(193.4), s.where())
  assert.ok(s.use('volume-4'), s.where() + ' ' + s.w.target(s.h)?.it.name)
  // Over the roof of the sunken house, down to the bed of the river and down the shaft.
  assert.ok(strides(s, 172), s.where())
  s.run('', 120)
  assert.ok(strides(s, 164.5), s.where())
  s.run('', 200)
  for (let n = 0; n < 12 && rowOf(s.h.y) < 57.5; n++) {
    s.run('down', 1)
    s.run(n % 2 ? 'left' : 'right', 14)
    s.run('', 70)
  }
  assert.equal(Math.round(rowOf(s.h.y)), 58, s.where())
  toTheCase(s, 'volume-4')
})

const kindsOf = ({ land }, test) => land.things.filter(test)

test('Poems are fish, come down as booklets when the line passes, and are fish again when it comes back', () => {
  const s = seam(76, 58, { line: 78 })
  const [shoal] = kindsOf(s, (it) => it.all && it.many === 4 && it.roam === 44)
  const count = (how) => shoal.all.filter((one) => one.is === how).length
  s.run('', 30)
  assert.equal(count('swims'), 4, 'fish')
  assert.ok(s.lead(89), halted(s))
  assert.equal(count('swims'), 0)
  assert.ok(count('falls') + count('lies') > 0, 'booklets')
  for (const one of shoal.all) if (one.is === 'lies') assert.ok(rowOf(one.y) > 54, 'on the ground')
  s.run('', 120 * 18)
  assert.equal(count('gone'), 4, 'back on their shelf')
  assert.ok(s.lead(78), halted(s))
  s.run('', 30)
  assert.equal(count('swims'), 4, 'and fish again')
})

test('Silverfish run from her feet, and round whoever sits still', () => {
  const s = seam(64, 38, { line: 96 })
  const [some] = kindsOf(s, (it) => it.all && it.roam === 130 && Math.abs(colOf(it.homeX) - 66.5) < 1)
  let fled = false
  for (let n = 0; n < 40 && !fled; n++) {
    Object.assign(s.h, { x: some.all[0].x + 20 })
    s.run('', 6)
    fled = some.all[0].fear > 0
  }
  assert.ok(fled)
  assert.ok(
    some.all.every((one) => Math.abs(one.y - some.homeY) < 2 && Math.abs(one.x - some.homeX) < 200),
  )
})

test('What swims over the Hem stops above whoever sits down there, and goes on afterwards', () => {
  const s = seam(16, 58, { line: 96 })
  const belly = s.thing('belly')
  assert.ok(
    sitUntil(s, () => belly.calm, 4000),
    s.where(belly),
  )
  assert.ok(Math.abs(belly.x - s.h.x) < 3)
  const { x } = belly
  s.run('right', 120)
  s.run('', 240)
  assert.ok(Math.abs(belly.x - x) > 5)
})

test('Another day Etta has a new word, and one more date on the card', () => {
  const s = seam(88, 38, { line: 92, on: ['card'] })
  s.run('', 60)
  const later = s.again(88, 38, { found: ['etta/met'] })
  later.w.set(later.land, 'card', true, true)
  later.w.visits = () => 2
  const etta = ettaOf(later)
  const said = new Set()
  later.run('', 20)
  Object.assign(later.h, { x: etta.x + 30 })
  for (let n = 0; n < 60; n++) {
    later.run(n % 12 === 0 ? 'use' : '', 30)
    if (wordsNow(later)) said.add(wordsNow(later))
  }
  assert.equal(later.land.kept.stamps, 1, [...said].join(' | '))
  assert.ok(said.size >= 2, [...said].join(' | '))
})

test('Whoever lives in the hole beside the owl shuts its eyes when she knocks, and nobody moves out for that', () => {
  const s = afloat(119, 22, { line: 96 })
  s.run('', 10)
  assert.ok(s.use('knocking'), s.where() + ' ' + s.w.target(s.h)?.it.name)
  assert.ok(s.w.time - s.thing('den').knocked < 1)
  assert.ok(!s.w.on(s.land, 'moved'))
})
