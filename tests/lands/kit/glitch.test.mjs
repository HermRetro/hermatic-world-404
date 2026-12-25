import assert from 'node:assert/strict'
import test from 'node:test'
import bench, { screenOf } from '../benches/glitch.js'
import { open } from '../../helpers/land.mjs'
import { squareAt } from '../../../src/lands/kit/parts/squares/square.js'
import { oldMirror } from '../../../src/lands/kit/parts/oddities/shadows.js'
import { treasured } from '../../../src/lands/kit/parts/finds/treasures.js'
import { cover, visible } from '../../../src/lands/kit/screen/area.js'
import { strips } from '../../../src/lands/kit/screen/strips.js'
import { grain } from '../../../src/lands/kit/screen/mosaic.js'
import * as fx from '../../../src/lands/kit/screen/effects.js'

const yard = 6980
const floor = 7300
const roomAt = (n) => 56000 + 640 * n
const at = (x, y = floor, own = {}) => open(bench, { x, y, ...own })
const events = ({ events }, name) => events.filter((event) => event === name).length
/** Opens beside a thing of the bench, once its place is known. */
function beside(name, gap = 0, { y = floor, room = 0, ...own } = {}) {
  const { thing } = at(roomAt(room) + 300, y, own)
  const it = thing(name)
  assert.ok(it, name + ' is there')
  const place = at(it.x + gap, y, own)
  return { ...place, it: place.thing(name) }
}
const tap = ({ run }, keys = 'use') => {
  run(keys)
  run('', 30)
}

// ---- squares ----

test('two identical walks through the squares end the same to the last digit', () => {
  const walk = () => {
    const { run, land } = at(56200, yard)
    run('right', 300)
    run('down', 200)
    run('left+jump', 240)
    run('', 400)
    return JSON.stringify(land.things.map((it) => [it.name, it.x, it.y, it.mode, it.turn]))
  }
  assert.ok(walk() === walk())
})

test('a square keeps away from whoever runs at it', () => {
  const { it, run } = beside('grass', 90, { y: yard })
  const was = it.x
  const modes = new Set()
  run('left', 330, () => (modes.add(it.mode), false))
  assert.ok(!it.trusts)
  assert.ok(modes.has('flee') && modes.has('hide'), [...modes].join())
  assert.ok(it.x !== was && it.hidden, 'it ran and hid')
})

test('she sits still and it comes, follows, and leaps home beside its hole, for good', () => {
  const place = beside('grass', 70, { y: yard })
  const { it, run, w, h, land } = place
  assert.ok(
    run('down', 4000, () => it.trusts),
    'it came',
  )
  const met = it.x
  run('', 40)
  const crossed = run('right', 300, () => h.x > met + 150) && run('', 200)
  assert.ok(crossed !== null)
  assert.ok(Math.abs(it.x - h.x) < 60, 'it is behind her')
  const hole = place.thing('gap')
  for (let i = 0; i < 40 && it.mode !== 'home'; i++) run(i % 2 ? 'right+jump' : 'right', 60)
  run('', 200)
  assert.ok(it.mode === 'home', it.mode + ' at ' + (it.x - hole.x))
  assert.ok(events(place, 'square') === 1)
  assert.ok(w.on(land, 'mended'))
  const again = at(56200, yard, { found: [...w.found] })
  assert.ok(again.thing('grass').mode === 'home')
  assert.ok(again.thing('gap').filled)
  assert.ok(again.w.on(again.land, 'mended'))
})

test('a bang makes a square play dead for a while', () => {
  const { it, w, run } = beside('grass', 100, { y: yard })
  run('', 5)
  w.call('thud', it.x, it.y)
  run('', 2)
  assert.ok(it.mode === 'faint', it.mode)
  run('', 600)
  assert.ok(it.mode !== 'faint')
})

test('a square that trusts her is lifted, set down as a step, and found by what it is', () => {
  // However short or long she turns round to it, it waits for her.
  for (const turned of [2, 6, 10]) {
    const { it, run, w } = beside('night', 0, { y: yard })
    assert.ok(run('down', 1500, () => it.trusts))
    run('right', 90)
    run('', 60)
    run('left', turned)
    run('', 40)
    assert.ok(it.kind.prompt(it, w) === 'Lift', 'after ' + turned)
    run('use')
    run('', 40)
    assert.ok(w.carried === it, 'lifted')
    run('right', 60)
    run('use')
    run('', 60)
    assert.ok(w.carried !== it && it.mode === 'put', 'set down')
    assert.ok(squareAt(w, it.x, it.y - 8, 'night') === it)
    assert.ok(squareAt(w, it.x, it.y - 8, 'snow') === null)
    assert.ok(it.kind.box(it).top === Math.round(it.y) - 16, 'a step of one square')
  }
})

test('the great square carries her home and stays there', () => {
  const place = at(57528, yard)
  const { run, w, thing } = place
  const it = thing('big')
  run('', 10)
  run('use')
  run('', 20)
  assert.ok(it.trip)
  assert.ok(
    run('', 1200, () => w.kept(it)),
    'home',
  )
  assert.ok(events(place, 'square') === 1)
  const again = at(57528, yard, { found: [...w.found] }).thing('big')
  assert.ok(again.done && again.x === it.x && again.y === it.y)
  assert.ok(it.x === it.home.x && it.y === it.home.y)
})

// ---- oddities ----

const mends = [
  ['tile', 0, 0, 'tiled'],
  ['sign', 1, 0, 'read'],
  ['picture', 1, 0, null],
  ['well', 1, 0, 'water'],
  ['bird', 0, 26, null],
  ['clock', 1, 0, null],
]
for (const [name, room, gap, signal] of mends)
  test(`the ${name} can be put right, and stays so`, () => {
    const place = beside(name, gap, { room })
    const { it, run, w, land } = place
    for (let i = 0; i < 6 && !w.kept(it); i++) {
      tap(place)
      run('', 200)
    }
    if (!w.kept(it)) run('down', 3000, () => w.kept(it))
    assert.ok(w.kept(it), 'mended')
    if (signal) assert.ok(w.on(land, signal))
    const again = at(roomAt(room) + 300, floor, { found: [...w.found] })
    assert.ok(again.w.kept(it))
    if (signal) assert.ok(again.w.on(again.land, signal))
  })

test('the marked piece of wall can be dragged and stood on', () => {
  const place = beside('picked', -20, { room: 1 })
  const { it, run, h } = place
  const was = it.x
  tap(place)
  run('right', 90)
  tap(place)
  run('', 60)
  assert.ok(it.x > was + 20, 'moved ' + (it.x - was))
  const box = it.kind.box(it, place.w)
  assert.ok(box, 'solid once it is let go')
  assert.ok(Number.isFinite(h.y))
})

test('oddities run on without a word when nobody touches them', () => {
  for (const room of [0, 1, 2]) {
    const { run, land } = at(roomAt(room) + 20)
    run('right', 700)
    run('', 300)
    assert.ok(land.things.every((it) => Number.isFinite(it.x + it.y)))
  }
})

// ---- finds ----

for (const look of treasured)
  test(`${look} can be taken, and is kept`, () => {
    const place = beside(look, -30, { room: 3 })
    const { it, run, w, events: seen } = place
    const reached = () => w.kept(it)
    for (let i = 0; i < 400 && !reached(); i++) {
      // Slowly, a tap at a time, and E at whatever is there.
      run(it.x > place.h.x + 3 ? 'right' : it.x < place.h.x - 3 ? 'left' : '', 6)
      run('', 20)
      run('use')
      run('', 14)
    }
    assert.ok(reached())
    assert.ok(seen.includes('found'))
    const again = at(roomAt(3) + 300, floor, { found: [...w.found] })
    assert.ok(again.w.kept(again.thing(look)))
  })

test('the old mirror shows her a second late, or as late as it is told', () => {
  for (const late of [1, 2]) {
    const { w, h, land, run } = at(56200, yard)
    const mirror = w.add(land, { ...oldMirror({ late }), x: h.x, y: h.y })
    run('', 600)
    const from = h.x
    run('right', 120 * late - 12)
    assert.equal(mirror.seen[0].x, from, 'not yet')
    run('right', 40)
    assert.ok(mirror.seen[0].x > from)
  }
})

test('a full shelf says so, and one with a gap does not', () => {
  const ids = treasured.map((one) => 'glitch/' + one)
  const { x } = at(roomAt(3) + 300).thing('shelf')
  const full = at(x, floor, { found: ids })
  full.run('', 60 * ids.length)
  assert.ok(full.w.on(full.land, 'full'))
  const nearly = at(x, floor, { found: ids.slice(1) })
  nearly.run('', 60 * ids.length)
  assert.ok(!nearly.w.on(nearly.land, 'full'))
})

test('a tool is held up, is hers, and lets her go again', () => {
  const place = at(58616, floor)
  const { run, w, h } = place
  run('', 20)
  run('use')
  run('', 100)
  assert.ok(h.ride, 'she holds it up')
  run('', 300)
  assert.ok(!h.ride)
  assert.ok(w.gear.has('handheld') === true)
  assert.ok(events(place, 'gear') === 1)
  const x = h.x
  run('right', 60)
  assert.ok(h.x > x + 20)
})

test('a page opens and is kept, a pinned one can be read again', () => {
  for (const [name, room] of [
    ['postcard', 4],
    ['pinned', 4],
  ]) {
    const place = beside('page:' + name, 0, { room })
    place.run('', 10)
    place.run('use')
    assert.ok(place.w.found.has('page:' + name), name)
    assert.ok(place.w.paper, name + ' is open')
  }
})

// ---- effects ----

const areas = [
  { left: 100, top: 60, right: 420, bottom: 250 },
  { left: -90, top: -40, right: 133, bottom: 77 },
  { x: 300, y: 170, radius: 90 },
]
const views = [
  { ox: 0, oy: 0, W: 640, H: 360 },
  { ox: 57, oy: 31, W: 320, H: 180 },
  { ox: -200, oy: 100, W: 480, H: 270 },
]
const inside = ([x, y, w, h], box) =>
  x >= box.x && y >= box.y && x + w <= box.x + box.w && y + h <= box.y + box.h && w > 0 && h > 0
function eachBox(look) {
  for (const area of areas)
    for (const view of views) {
      const box = visible(area, view)
      if (box) look(box, area, view)
    }
}

test('an effect covers nothing outside its area, at any strength', () => {
  eachBox((box, area, view) => {
    assert.ok(inside([box.x, box.y, box.w, box.h], { x: 0, y: 0, w: view.W, h: view.H }))
    let last = -1
    for (const level of [0, 0.3, 0.7, 1]) {
      const squares = cover(area, box, level, view)
      assert.ok(squares.every((one) => inside(one, box)))
      const size = squares.reduce((sum, [, , w, h]) => sum + w * h, 0)
      assert.ok(size >= last, 'it only grows')
      last = size
    }
    if (!('radius' in area)) assert.ok(last === box.w * box.h)
  })
  assert.ok(visible(areas[0], { ox: 900, oy: 0, W: 320, H: 180 }) === null)
})

test('what moves parts of the picture takes and leaves them in its area', () => {
  for (const kind of Object.keys(strips))
    eachBox((box, area, view) => {
      if ('radius' in area) return
      for (const t of [0, 1.7, 40.3])
        for (const level of [0.2, 1])
          for (const [x, y, w, h, ...to] of strips[kind](fx[kind]({ area }), box, view, t, level)) {
            assert.ok(inside([x, y, w, h], box), kind + ' takes')
            assert.ok(inside(to, box), kind + ' leaves ' + [box.x, box.y, box.w, box.h, ...to])
          }
    })
})

test('the picture is fine beside a lamp and coarse far from one', () => {
  const x = roomAt(screenOf.mosaic)
  const { w, run, land } = at(x + 200, 6660)
  run('', 4)
  const lamp = land.things.find((it) => it.x > x && it.x < x + 640 && it.kind.light)
  const effect = fx.mosaic({ her: false })
  assert.ok(grain(w, lamp.x, lamp.y - 32, effect) === 1)
  assert.ok(grain(w, x + 620, 6450, effect) >= 4)
})

test('a square comes to her with less motion too', () => {
  const { it, run, w } = beside('grass', 70, { y: yard })
  w.reduced = true
  assert.ok(run('down', 4000, () => it.trusts))
})
