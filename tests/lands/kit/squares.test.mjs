import assert from 'node:assert/strict'
import test from 'node:test'
import bench from '../benches/squares.js'
import { newGame } from '../../../src/game/index.js'
import { lands } from '../../../src/stream/rules.js'
import { cost } from '../../helpers/cost.mjs'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'
import { allSquares } from '../../../src/lands/squares/index.js'
import { greats, squares } from '../../../src/lands/squares/list.js'
import { big } from '../../../src/lands/kit/parts/squares/big.js'
import { deliver, isWithHer } from '../../../src/lands/kit/parts/squares/company.js'
import { gridOf, kinds, viewOf } from '../../../src/lands/kit/parts/squares/faces.js'
import { lineOf } from '../../../src/lands/kit/parts/squares/flight.js'
import { gold } from '../../../src/lands/kit/parts/squares/gold.js'
import { greatHole, maskOf } from '../../../src/lands/kit/parts/squares/great-hole.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { cells, cellState, painted, paintFrame, paintPicture } from '../../../src/lands/road/picture.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { takeFrom } from '../../../src/lands/kit/parts/folk/gifts.js'

const [left, top] = bench.at
const names = Object.keys(squares)
const others = names.filter((art) => art !== 'gold')
const floorOf = (row) => top + 320 * row + 256
const at = (room, row, x, own = {}) => open(bench, { x: left + 640 * room + x, y: floorOf(row), ...own })
const count = ({ events }, name) => events.filter((one) => one === name).length
const again = (place, own) => {
  const saved = JSON.parse(JSON.stringify(lands().keep(place.w)))
  return open(bench, { x: Math.round(place.h.x), y: Math.round(place.h.y), found: saved.found, ...own })
}

// ---- the list ----

test('there are sixty-four loose squares, each with a picture, a place and a home of its own', () => {
  assert.equal(names.length, 64)
  const homes = names.map((art) => squares[art].home.join())
  assert.equal(
    new Set(homes.filter((one) => one.includes(',')).values()).size,
    homes.filter((one) => one.includes(',')).length,
  )
  for (const art of names) {
    const grid = gridOf(art, allSquares.loose[art].picture)
    assert.equal(grid.length, 256, art)
    assert.ok(new Set(grid).size > 1, art + ' shows something')
  }
})

test('no two of the pictures are alike', () => {
  for (const [i, one] of names.entries())
    for (const other of names.slice(i + 1)) {
      const [a, b] = [one, other].map((art) => gridOf(art, allSquares.loose[art].picture))
      const same = a.filter((tone, n) => tone === b[n]).length
      assert.ok(same < 170, one + ' and ' + other + ' share ' + same)
    }
})

test('there are eight great ones, and each fills its hole but for one corner', () => {
  assert.equal(Object.keys(greats).length, 8)
  for (const { picture, view } of Object.values(allSquares.great)) assert.ok(picture && view)
  for (const art of Object.keys(greats)) {
    const area = maskOf(greats[art].gap).reduce((sum, [, , w, h]) => sum + w * h, 0)
    assert.equal(area, 6400 - 256, art)
    const corner = greats[art].gap
    assert.ok(
      corner.every((n) => n === 0 || n === 4),
      art,
    )
  }
})

// Where they lie, as agreed: the middle of each.
const lies = {
  overflow: [-1896, 3100],
  samehill: [-11704, 212],
  thumbnail: [-8088, -772],
  seam: [6616, 3772],
  underside: [2304, 2788],
  still: [8200, 1390],
  unfinished: [15592, -1068],
  deadair: [4480, -3324],
}

test('every way home ends in its hole, and none is much longer than nine seconds', () => {
  for (const [art, [x, y]] of Object.entries(lies)) {
    const it = { ...big({ art }), ...greats[art], x, y: y + 40 }
    const line = lineOf(it, null)
    const { home, speed } = greats[art]
    const end = line.at(line.length)
    if (home) assert.ok(Math.abs(end.x - home.x) < 1 && Math.abs(end.y - home.y + 40) < 1, art)
    assert.ok(line.length / speed < 9.5, art + ' ' + line.length / speed)
  }
})

test('each of the eight flies its real way over the old road and sets her down on the ground', () => {
  for (const [art, [x, y]] of Object.entries(lies)) {
    const { w, h, run } = open('road', { x: 300, y: 200 })
    const it = w.add(w.lands.get('road'), { ...big({ art }), x, y: y + 50 })
    run('', 2)
    Object.assign(h, { x: x - 45, y: y + 40, vy: 0 })
    it.kind.use(it, w, h)
    let ticks = 0
    assert.ok(
      run('', 1500, () => (ticks++, it.done)),
      art + ' arrives',
    )
    assert.ok(ticks / 120 < 11, art + ' takes ' + ticks / 120)
    assert.ok(
      run('', 400, () => !h.ride),
      art,
    )
    run('', 60)
    assert.ok(h.ground && Math.abs(h.x - it.x) < 140, art + ' sets her down at ' + h.x + ',' + h.y)
    assert.ok(w.found.has('road/home-' + art) || w.on(w.lands.get('road'), 'road/home-' + art), art)
  }
})

test('a name that is not in the list is refused at once', () => {
  const { w, land } = at(0, 1, 60)
  const lay = (it) => () => w.add(land, { ...it, x: left + 60, y: floorOf(1) })
  assert.throws(lay(square({ art: 'marsh-9' })), /marsh-9/)
  assert.throws(lay(hole({ art: 'marsh-9' })), /marsh-9/)
  assert.throws(lay(big({ art: 'marsh' })), /marsh/)
  assert.throws(lay(greatHole({ art: 'deadair' })), /no hole/)
})

test('the kit takes every square from the world it is in, and knows no list of its own', () => {
  const { w, land } = at(0, 1, 60)
  w.squares = {
    loose: { 'moon-1': { from: 'snow', picture: allSquares.loose['still-1'].picture } },
    great: { moon: { ...greats.seam, sets: 'moon/whole', picture: () => {}, view: () => {} } },
  }
  const place = { x: left + 60, y: floorOf(1) }
  const it = w.add(land, { ...square({ art: 'moon-1' }), ...place })
  assert.ok(it.from === 'snow' && it.what === 'square:snow' && it.work === 'snow' && it.picture)
  const piece = w.add(land, { ...big({ art: 'moon' }), ...place })
  assert.ok(piece.sets === 'moon/whole' && piece.speed === greats.seam.speed)
  const wound = w.add(land, greatHole({ art: 'moon' }))
  assert.ok(wound.x === greats.seam.home.x && wound.y === greats.seam.home.y)
})

// ---- loose squares ----

/** She sits in the first yard until marsh-2 is hers. */
function friends(own) {
  const place = at(0, 1, 60, own)
  const it = place.thing('marsh-2')
  assert.ok(
    place.run('down', 4800, () => it.trusts),
    'it came',
  )
  return { ...place, it }
}
function lifted(own) {
  const place = friends(own)
  const { it, run, h, w } = place
  run('right', 80)
  run('', 60)
  run('left', 6)
  run('', 40)
  run('use')
  run('', 40)
  assert.ok(w.carried === it, 'lifted at ' + (it.x - h.x))
  return place
}

test('one that is held somewhere until a signal comes does not try to run away before', () => {
  const { w, h, land, run } = at(0, 1, 60)
  const spot = { x: h.x + 40, y: h.y }
  const own = square({
    from: 'brick',
    id: 'frozen',
    trust: 'thaw',
    tame: true,
    place: () => [spot.x, spot.y],
  })
  const it = w.add(land, { ...own, ...spot })
  const modes = new Set()
  const look = () => (modes.add(it.mode), false)
  run('right', 20, look)
  run('jump', 200, look)
  w.call('thud', h.x, h.y, h, 200)
  run('', 200, look)
  assert.deepEqual([...modes], ['wait'])
  assert.deepEqual([it.x, it.y], [spot.x, spot.y])
  w.set(land, 'thaw', true)
  assert.ok(run('', 60, () => it.trusts))
})

test('whoever comes to her counts as hers, and lies in the save', () => {
  const place = friends()
  place.run('', 20)
  assert.ok(place.w.found.has('square:marsh-2'))
  assert.ok(!place.w.found.has('home:marsh-2'))
  assert.ok(isWithHer(place.w, 'marsh-2'))
  assert.ok(!isWithHer(place.w, 'marsh-1'))
})

test('a square leaps only into the hole that is named after it, and stays in it', () => {
  const place = friends()
  const { it, run, w } = place
  const [own, foreign] = [place.thing('hole-marsh-2'), place.thing('hole-burrows-1')]
  run('', 40)
  // Past the foreign hole first.
  for (let i = 0; i < 12 && place.h.x < foreign.x - 20; i++) run(i % 2 ? 'right' : 'right+jump', 40)
  assert.ok(place.h.x > foreign.x - 20)
  run('', 60)
  assert.ok(!foreign.filled)
  for (let i = 0; i < 30 && it.mode !== 'home'; i++) run(i % 2 ? 'right+jump' : 'right', 50)
  run('', 100)
  assert.ok(it.mode === 'home' && own.filled === 'marsh-2' && !foreign.filled)
  assert.ok(w.found.has('home:marsh-2') && !w.found.has('with:marsh-2'))
  assert.ok(count(place, 'square') === 1)
  assert.ok(own.kind.box(own), 'a solid hole can be stood on once it is whole')
  const later = again(place)
  assert.ok(later.thing('marsh-2').mode === 'home' && later.thing('hole-marsh-2').filled === 'marsh-2')
  assert.ok(later.run('', 60) && count(later, 'square') === 0)
})

test('one that was with her when the game was closed walks behind her again, and is there only once', () => {
  const place = friends()
  place.run('right', 60)
  const later = again(place)
  later.run('', 30)
  later.run('right', 60)
  later.run('', 60)
  const seen = later.w.awake.filter((it) => it.art === 'marsh-2' && it.mode === 'follow')
  assert.ok(seen.length === 1, seen.length + ' of them')
  assert.ok(Math.abs(seen[0].x - later.h.x) < 60)
  assert.ok(later.thing('marsh-2').mode === 'away', 'the one of the yard waits')
})

test('carried when the game was closed, it is with her as well', () => {
  const later = again(lifted())
  later.run('', 30)
  assert.ok([...later.w.company].some((it) => it.art === 'marsh-2'))
})

test('set down and left behind, it goes back to where it was found and still knows her', () => {
  const place = lifted()
  const { it, run, w, g } = place
  run('use')
  run('', 60)
  assert.ok(it.mode === 'put' && !w.found.has('with:marsh-2'))
  lands().visit(g, { land: 'squares', x: left + 1900, y: floorOf(3) })
  run('', 600)
  assert.ok(it.mode === 'wait' && Math.abs(it.x - it.homeX) < 60, it.mode + ' ' + (it.x - it.homeX))
  lands().visit(g, { land: 'squares', x: it.x + 50, y: floorOf(1) })
  assert.ok(
    run('', 600, () => it.mode === 'follow'),
    'it comes at once',
  )
})

test('it follows her far from its own land', () => {
  const { it, run, g, h, w } = friends()
  run('', 30)
  lands().visit(g, { land: 'road', x: 300, y: 200 })
  run('right', 120)
  run('', 60)
  assert.ok(it.mode === 'follow' && Math.abs(it.x - h.x) < 80, it.mode + ' ' + (it.x - h.x))
  assert.ok(!w.awake.some((one) => one.art === 'clockwork-1'), 'the others sleep')
})

test('it steps on what can leave only for as long as that says it is firm', () => {
  const [x, y] = [left + 320, floorOf(1) - 16]
  const kind = { paint() {}, box: () => ({ left: x - 80, right: x + 80, top: y, bottom: y + 16 }) }
  const block = { kind, id: 'block', x, y: y + 16, w: 160, h: 16 }
  const place = open(
    { ...bench, things: [...bench.things, block] },
    // Beside the ground it comes from, not yet upon the block.
    { x: x - 40, y: y + 16, found: ['square:marsh-2', 'with:marsh-2'] },
  )
  const { run, thing, w, h } = place
  run('right', 60)
  run('', 120)
  const it = w.awake.find((one) => one.art === 'marsh-2' && one.mode === 'follow')
  const gap = () => Math.round(h.x - it.x)
  assert.ok(gap() > 60, 'it waits where there was ground last: ' + gap())
  thing('block').firm = true
  run('', 120)
  assert.ok(gap() < 45 && Math.abs(it.y - y) < 2, 'it comes up to her: ' + gap())
  thing('block').firm = false
  run('', 120)
  assert.ok(gap() > 60, 'and goes back: ' + gap())
})

test('the tune about home calls it from farther off', () => {
  const { thing, run, w, h } = at(0, 1, 330)
  const it = thing('marsh-2')
  run('', 10)
  w.call('tune:homeward', h.x, h.y, null, 500)
  assert.ok(
    run(
      '',
      1400,
      () => it.trusts || (w.ticks % 240 === 0 && w.call('tune:homeward', h.x, h.y, null, 500)),
    ),
  )
})

test('one that lies two squares below her jumps up to where she sits', () => {
  // Something firm in the yard, as high as a bank it may drop from and could not step up to.
  const bank = {
    kind: { box: (one) => ({ left: one.x - 40, right: one.x + 40, top: one.y - 34, bottom: one.y }) },
  }
  const place = at(0, 1, 200)
  const { w, h, land, run, thing } = place
  w.add(land, { ...bank, x: left + 200, y: floorOf(1), w: 80, h: 34 })
  run('', 2)
  Object.assign(h, { x: left + 200, y: floorOf(1) - 34, vx: 0, vy: 0 })
  const it = thing('marsh-2')
  assert.ok(it.y > h.y + 30)
  assert.ok(
    run('down', 4800, () => it.trusts),
    `it is at ${it.x - h.x}, ${it.y - h.y}`,
  )
})

test('one that only runs one way gets away from behind and falls flat when met', () => {
  const chase = at(1, 1, 40)
  const it = chase.thing('samehill-1')
  chase.run('', 10)
  chase.run('right', 100)
  assert.ok(it.x > chase.h.x, 'she never gets it')
  const met = at(1, 1, 190)
  const one = met.thing('samehill-1')
  met.run('', 4)
  met.run('left', 400, () => one.mode === 'faint')
  assert.ok(one.mode === 'faint' || one.x > one.homeX, one.mode)
})

test('one that is held by something goes along with it until she has won it', () => {
  const { thing, run } = at(1, 1, 20)
  const it = thing('clockwork-1')
  const seen = new Set()
  run('', 700, () => (seen.add(Math.round(it.x)), false))
  assert.ok(seen.size > 30)
})

test('a hole that waits for a signal is not there before', () => {
  const { thing, run, w, land } = at(1, 1, 200)
  const it = thing('hole-mines-2')
  run('', 10)
  assert.ok(!w.meets(it))
  w.set(land, 'mines/heart', true)
  assert.ok(w.meets(it))
})

test('one whose home hangs outside the world is handed over', () => {
  const { it, w, run } = lifted()
  assert.ok(!deliver(w, 'marsh-1'))
  assert.ok(deliver(w, 'marsh-2'))
  run('', 10)
  assert.ok(it.mode === 'home' && !w.carried && w.found.has('home:marsh-2'))
  assert.ok(!deliver(w, 'marsh-2'), 'only once')
})

test('two of them never lie in one place, however she chases them', () => {
  const place = at(0, 1, 120)
  const { w, h, land, run } = place
  const loose = [200, 232, 264].map((x, n) =>
    w.add(land, square({ id: 'loose-' + n, from: 'brick', x: left + x, y: floorOf(1) })),
  )
  let least = Infinity
  for (let n = 0; n < 12; n++)
    run(h.x > left + 420 || n % 4 === 3 ? 'left' : 'right', 60, () => {
      for (const [i, one] of loose.entries())
        for (const other of loose.slice(i + 1))
          if (!one.move && !other.move && Math.abs(one.y - other.y) < 14)
            least = Math.min(least, Math.abs(one.x - other.x))
      return false
    })
  assert.ok(least >= 14, 'two of them are ' + least + ' px apart')
})

test('a hole on the other page is no place to leap into', () => {
  const { it, run, w, land } = friends()
  const own = land.things.find((one) => one.name === 'hole-marsh-2')
  own.era = 'then'
  Object.assign(it, { x: own.x - 40 })
  Object.assign(w.hero, { x: own.x - 40, y: floorOf(1) })
  run('', 120)
  assert.ok(!own.filled && it.mode === 'follow')
  own.era = undefined
  assert.ok(run('', 120, () => !!own.filled))
})

test('what carries a waiting square takes it along, and without it the square comes down', () => {
  const { w, land, run } = at(0, 1, 560)
  const x = left + 300
  const under = w.add(land, crate({ x, y: floorOf(1) }))
  const it = w.add(land, square({ id: 'idle', from: 'brick', roam: 0, x, y: floorOf(1) - under.h }))
  run('', 30)
  assert.ok(it.mode === 'wait' && it.under === under && it.y === floorOf(1) - under.h)
  w.remove(under)
  run('', 90)
  assert.ok(it.y === floorOf(1), 'it hangs ' + (floorOf(1) - it.y) + ' px high')
  const held = w.add(land, square({ id: 'held', free: true, roam: 0, x, y: floorOf(1) - 60 }))
  run('', 10)
  assert.ok(held.y > floorOf(1) - 80 && held.y <= floorOf(1) - 60, 'one that was put there floats')
})

test('one that was given away does not lie at its old place again', () => {
  const place = lifted()
  takeFrom(place.w, 'squares/somebody/has/marsh-2')
  place.run('', 10)
  const later = again(place)
  later.run('', 60)
  assert.ok(later.thing('marsh-2').mode === 'away')
  assert.ok(!isWithHer(later.w, 'marsh-2'), 'nor does one walk in its place')
})

test('sixty-four of them awake cost less than a tenth of a millisecond each', () => {
  const { run } = at(1, 0, 20)
  run('', 200)
  const each = cost(() => run('')) / 64
  assert.ok(each < 0.1, each + ' ms')
})

// ---- great squares ----

function aboard(room, row, name, own = {}) {
  const place = at(room, row, 72, own)
  const it = place.thing(name)
  place.run('', 6)
  place.run('use')
  return { ...place, it }
}

test('she sits down on it and it takes her through three halls into its hole', () => {
  const place = aboard(0, 2, 'long')
  const { it, h, w, run, land } = place
  assert.ok(it.trip && h.ride.stance === 'rest')
  let fastest = 0
  let heard = 0
  const listener = { hear: (one, world, { name }) => (heard += Number(name === 'square')) }
  w.add(land, { kind: listener, x: left + 900, y: floorOf(2) - 60 })
  assert.ok(run('', 1200, () => ((fastest = Math.max(fastest, it.v)), it.done)))
  assert.ok(fastest > 500 && fastest <= 620, 'past rooms it is slower: ' + fastest)
  assert.ok(heard > 0, 'somebody looked up')
  run('', 200)
  assert.ok(!h.ride && h.ground && it.x === it.home.x && it.y === it.home.y)
  assert.ok(Math.abs(h.x - it.x) < 130)
  assert.ok(w.on(land, 'long-home') && count(place, 'square') === 1)
  // Home is home.
  assert.ok(it.kind.prompt(it, w) === null && it.kind.box(it, w) === null)
  const later = again(place)
  assert.ok(later.thing('long').done && later.thing('long').x === it.home.x)
})

test('E after a second takes her to the last stretch, and not before', () => {
  const { it, run, h, g } = aboard(0, 2, 'long')
  run('', 80)
  const early = it.s
  run('use')
  assert.ok(it.s - early < 30, 'too early')
  run('', 100)
  assert.ok(h.ride.prompt(), 'the button says so')
  const cuts = g.warp
  run('use')
  assert.ok(it.line.length - it.s <= 600 && g.warp === cuts + 1)
  assert.ok(run('', 400, () => it.done))
})

test('with the land at the far end still on its way it waits high up, but not for ever', () => {
  const land = { id: 'far', left: 0, right: 0, top: 0, bottom: 0 }
  let missing = [land]
  const slow = ({ w }) => Object.defineProperty(w, 'missing', { get: () => missing, set: () => {} })
  const { it, run, ...place } = aboard(0, 2, 'long')
  slow(place)
  run('', 900)
  assert.ok(!it.done && it.line.length - it.s > 300 && it.v < 20)
  missing = []
  assert.ok(run('', 400, () => it.done))
  const patient = aboard(0, 2, 'long')
  missing = [land]
  slow(patient)
  assert.ok(patient.run('', 2600, () => patient.it.done))
})

test('with something on her head she sits down all the same', () => {
  const place = at(0, 2, 262)
  const { run, w, h, thing } = place
  run('', 4)
  run('use')
  run('', 40)
  assert.ok(w.carried, 'she has the crate')
  const load = w.carried
  run('left', 400, () => h.x < left + 172)
  run('', 10)
  run('use')
  assert.ok(thing('long').trip, 'she sits')
  assert.ok(run('', 1200, () => thing('long').done))
  run('', 200)
  assert.ok(w.carried === load && !h.ride)
})

test('closed on the way, she and it are where they began', () => {
  const place = aboard(0, 2, 'long')
  place.run('', 200)
  const later = open(bench, { x: left + 60, y: floorOf(2), found: [...place.w.found] })
  const it = later.thing('long')
  later.run('', 4)
  assert.ok(!it.done && it.x === it.homeX && !later.h.ride)
})

test('taken off it on the way, she finds it where it lay', () => {
  const { it, run, g, h } = aboard(0, 2, 'long')
  run('', 200)
  lands().visit(g, { land: 'squares', x: left + 72, y: floorOf(2) })
  run('', 4)
  assert.ok(!it.trip && it.x === it.homeX)
  run('use')
  assert.ok(it.trip && h.ride, 'and may try again')
})

test('nothing on the way can hurt her, and jumping does not let go', () => {
  const { run, h, w } = aboard(0, 2, 'long')
  run('', 120)
  w.hurt(h)
  assert.ok(!w.rewinding && h.ride)
  run('jump', 4)
  assert.ok(h.ride)
})

test('one that waits only jolts until its signal is on', () => {
  const place = aboard(0, 3, 'waits')
  const { it, run, w, land } = place
  assert.ok(!it.trip && it.jolt > 0 && count(place, 'locked') === 1)
  w.set(land, 'lever', true)
  run('', 40)
  run('use')
  assert.ok(it.trip)
  assert.ok(run('', 900, () => it.done))
})

test('with something in the way at the far end it goes a round and brings her back', () => {
  const place = aboard(1, 3, 'rounds')
  const { it, run, w, h, land } = place
  const from = h.x
  assert.ok(it.trip)
  assert.ok(run('', 1500, () => !it.trip))
  assert.ok(!it.done && Math.abs(h.x - from) < 3 && h.ground && it.x === it.homeX)
  assert.ok(count(place, 'square') === 0)
  w.set(land, 'free', true)
  run('', 30)
  run('use')
  assert.ok(run('', 900, () => it.done))
})

test('one that hangs head down turns over at the end, and she with it', () => {
  const { it, run, h } = aboard(2, 3, 'hangs')
  assert.ok(it.trip)
  run('', 60)
  assert.ok(h.turned && h.y >= it.y - 1, 'she hangs below it')
  assert.ok(run('', 900, () => it.done))
  assert.ok(!h.turned)
  run('', 200)
  assert.ok(h.ground && !h.turned)
})

test('a land may carry it somewhere else before she gets on', () => {
  const { run, thing, g } = at(0, 2, 72)
  const one = thing('long')
  one.x += 60
  lands().visit(g, { land: 'squares', x: one.x - 48, y: floorOf(2) })
  run('', 6)
  run('use')
  assert.ok(one.trip)
  const start = one.line.at(0)
  assert.ok(Math.abs(start.x - one.homeX - 60) < 1)
  assert.ok(run('', 1200, () => one.done))
})

test('with less motion it still goes, and nothing shakes', () => {
  const { it, run, g, w } = aboard(0, 2, 'long')
  g.world.reduced = true
  assert.ok(run('', 1200, () => it.done))
  assert.ok(w.shake === 0)
})

test('the half of the moon rises by itself once she is down, only at night', () => {
  const place = at(2, 4, 80)
  const { run, w, h, thing } = place
  const it = thing('moon')
  w.hour = () => 12
  run('', 6)
  run('use')
  assert.ok(run('', 900, () => it.done && !h.ride))
  run('', 400)
  assert.ok(it.rise.up === 0, 'by day it waits')
  w.hour = () => 21
  assert.ok(run('', 1200, () => !it.rise))
  assert.ok(!w.company.has(it))
})

// ---- gold ----

/** From one evening to the next. */
function sleep({ w, run }) {
  for (const hour of [23, 5, 11, 14, 18]) {
    w.sky.setHour(hour)
    run('', 31)
  }
}
const near = (own = {}) => {
  const place = at(0, 1, 60, { found: ['home:marsh-2'], ...own })
  return { ...place, it: place.thing('gold') }
}
/** The gold one lies in the yard at 140; she sits beside it until it sits beside her. */
function tamed(own) {
  const place = near(own)
  const { it, run } = place
  assert.ok(
    run('down', 4800, () => it.trusts),
    'it came',
  )
  run('', 60)
  return place
}

test('the gold one comes when she sits, and never walks behind her', () => {
  const { it, run, h } = tamed()
  assert.ok(Math.abs(it.x - h.x) < 40)
  run('left', 40)
  run('', 200)
  assert.ok(it.mode !== 'follow')
})

test('hurried it rolls', () => {
  const { it, run, h } = near()
  const was = it.x
  run('right', 200)
  assert.ok(it.x > was + 30 && it.x > h.x, 'it rolled ' + (it.x - was))
})

test('landed beside, it plays dead', () => {
  const { it, run, w } = near()
  run('', 4)
  w.call('thud', it.x, it.y)
  run('', 3)
  assert.ok(it.mode === 'faint')
})

function raised(own) {
  const place = tamed(own)
  const { it, run, w, h } = place
  for (let i = 0; i < 6 && w.carried !== it; i++) {
    if (w.target(h)?.it === it) run('use')
    else run(it.x > h.x ? 'right' : 'left', 6)
    run('', 30)
  }
  assert.ok(w.carried === it, 'lifted')
  return place
}

test('lifted it grows heavy, tips off after eight steps and rolls away', () => {
  const { it, run, w, h } = raised()
  assert.ok(w.found.has('square:gold') && !w.found.has('with:gold'))
  const light = it.weight
  run('right', 60)
  assert.ok(it.weight > light)
  // To and fro over the crate that lies there. It never tips off while she is in the air.
  let walked = it.borne
  const gone = () => ((walked = Math.max(walked, it.borne)), w.carried !== it)
  for (let i = 0; i < 40 && !gone(); i++)
    run((i % 4 < 2 ? 'right' : 'left') + (i % 2 ? '' : '+jump'), 40, gone)
  assert.ok(gone() && walked > 7.8 * 44 && walked < 8 * 44 + 90, 'after ' + walked)
  const there = it.x
  run('', 200)
  assert.ok(Math.abs(it.x - there) > 40 && !it.trusts, 'it is off')
  assert.ok(!h.carry)
})

test('it is somewhere else every evening, unseen, and never twice in a row at one place', () => {
  const place = at(3, 4, 300)
  const { thing, run } = place
  const gold = thing('gold')
  run('', 40)
  const seen = [gold.homeX]
  for (let day = 1; day < 9; day++) {
    sleep(place)
    seen.push(gold.homeX)
  }
  for (let i = 1; i < seen.length; i++) assert.ok(seen[i] !== seen[i - 1], seen.join())
  assert.ok(new Set(seen).size > 2)
})

test('it does not vanish while she looks at it or carries it', () => {
  const place = raised()
  const { it, w } = place
  const x = it.homeX
  sleep(place)
  assert.ok(w.carried === it && it.homeX === x)
})

test('with the others home it sits by the fire, and lifted it stays light', () => {
  const found = others.map((art) => 'home:' + art)
  const place = near({ found })
  const { it, run, w, h } = place
  assert.ok(it.homeX === left + 40 && it.trusts)
  run('', 40)
  for (let i = 0; i < 8 && w.carried !== it; i++) {
    if (w.target(h)?.it === it) run('use')
    else run(it.x > h.x ? 'right' : 'left', 6)
    run('', 30)
  }
  assert.ok(w.carried === it)
  run('right', 400)
  assert.ok(w.carried === it && it.weight < 0.5)
  assert.ok(deliver(w, 'gold') && w.found.has('home:gold') && !w.carried)
  const lacking = near({ found: found.slice(1) })
  assert.ok(lacking.it.homeX === left + 140)
})

test('the bench stands on nobody else', () => {
  const g = newGame()
  const w = lands().wake(g, null)
  assert.ok(!w.plane.landAt(left + 10, top + 100))
  assert.ok(squares.gold.places.length === 8)
})

// ---- the picture in the cabin ----

/** Something to paint on that only remembers which parts of the picture were laid down. */
function canvasOf() {
  const parts = []
  const marks = []
  const ctx = { drawImage: (image, ...at) => parts.push(at) }
  return { b: { ctx, d: (...mark) => marks.push(mark) }, parts, marks }
}

// The painting itself is made once, on a canvas that does nothing here.
class Blank {
  getContext() {
    return new Proxy({}, { get: () => () => {}, set: () => true })
  }
}
test.before(() => (globalThis.OffscreenCanvas = /** @type {any} */ (Blank)))
test.after(() => delete globalThis.OffscreenCanvas)

test('the picture has a cell for each of the sixty-four, high lands high and deep ones deep', () => {
  assert.equal(cells.length, 64)
  assert.deepEqual([...cells].sort(), [...names].sort())
  assert.equal(cells[0], 'sleeper-1')
  assert.equal(cells[27], 'gold')
  assert.equal(cells[63], 'seam-2')
})

test('a cell is bare, a line, or painted', () => {
  const found = new Set(['square:marsh-2', 'home:marsh-3', 'square:marsh-3'])
  assert.equal(cellState(found, 'marsh-1'), 'bare')
  assert.equal(cellState(found, 'marsh-2'), 'seen')
  assert.equal(cellState(found, 'marsh-3'), 'home')
  assert.equal(painted(found), 1)
  for (const size of [48, 192]) {
    const { b, parts } = canvasOf()
    paintPicture(b, 100, 50, found, { size })
    const n = size / 8
    const [col, row] = [cells.indexOf('marsh-3') % 8, Math.floor(cells.indexOf('marsh-3') / 8)]
    assert.deepEqual(parts, [[col * n, row * n, n, n, 100 + col * n, 50 + row * n, n, n]])
  }
})

test('views of squares are kept while they are in use, and not every one there ever was', () => {
  const first = viewOf('grass', undefined, 0, 0)
  assert.ok(viewOf('grass', undefined, 0, 0) === first)
  for (const face of kinds)
    for (let n = 0; n < 32; n++) viewOf(face, undefined, n >> 3, (n >> 1) % 4, n % 2 === 0)
  assert.ok(viewOf('grass', undefined, 0, 0) !== first)
})

test('a part that has just come home is painted bit by bit', () => {
  const found = new Set(['home:marsh-3'])
  const { b, parts } = canvasOf()
  paintPicture(b, 0, 0, found, { size: 192, fresh: { 'marsh-3': 0.5 } })
  assert.equal(parts[0][3], 12)
  const none = canvasOf()
  paintPicture(none.b, 0, 0, found, { size: 192, fresh: { 'marsh-3': 0 } })
  assert.equal(none.parts.length, 0)
})

test('the lamp of the picture burns once the corner of its frame is back', () => {
  assert.ok(!paintFrame(canvasOf().b, 0, 0, new Set()))
  assert.ok(paintFrame(canvasOf().b, 0, 0, new Set(['home:blank-2'])))
})

test('a square walks to her over a floor that is only a thing, as over ground', () => {
  const air = ('.'.repeat(40) + '\n').repeat(19) + '#'.repeat(40)
  const bough = {
    floorAt: { kind: 'boards' },
    floor: (it, x) => (Math.abs(x - it.x) < 200 ? it.y : null),
  }
  const def = {
    id: 'high-line',
    at: bench.at,
    rooms: [{ at: [0, 0], name: 'High up', map: air }],
    things: [
      { kind: bough, id: 'bough', x: left + 320, y: top + 160, w: 400, h: 4, free: true },
      { ...square({ art: 'marsh-2', roam: 0 }), x: left + 230, y: top + 160, free: true },
    ],
  }
  const { h, w, run, land } = open(def, { x: left + 340, y: top + 150 })
  const it = land.things.find((one) => one.art === 'marsh-2')
  // The game puts her down on solid ground first.
  h.y = top + 150
  run('', 60)
  assert.equal(h.y, top + 160)
  run('down', 1500)
  assert.equal(h.y, top + 160)
  assert.ok(Math.abs(it.x - h.x) < 40, 'it has come to her')
  assert.ok(w.found.has('square:marsh-2'))
})

test('one with moods of its own keeps the usual ones for all the rest', () => {
  const brave = { ...square({ id: 'brave', roam: 0, from: 'soil' }), x: 170100, y: 9764 }
  brave.moods = { wait: (it) => (it.waited = true) }
  const map = [
    '='.repeat(40),
    ...Array(9).fill('=' + '.'.repeat(38) + '='),
    ...Array(10).fill('='.repeat(40)),
  ]
  const hall = { id: 'hall', at: [170000, 9604], look, rooms: [{ at: [0, 0], map }], things: [brave] }
  const { run, thing } = open(hall, { x: 170060, y: 9764 })
  run('right', 30)
  const it = thing('brave')
  assert.ok(it.waited && it.mode === 'wait', 'It does not run away as the others do')
  Object.assign(it, { mode: 'flee', since: 0 })
  run('', 30)
  assert.ok(Math.abs(it.x - 170100) > 8)
})
