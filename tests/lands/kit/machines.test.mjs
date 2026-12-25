import assert from 'node:assert/strict'
import test from 'node:test'
import { flock } from '../../../src/lands/kit/behind/index.js'
import { snake } from '../../../src/lands/kit/parts/creatures/index.js'
import { open } from '../../helpers/land.mjs'
import { lane } from '../../helpers/lane.mjs'
import machines from '../benches/machines.js'
import { at as square } from '../../../src/lands/kit/place.js'
import { basin } from '../../../src/lands/kit/parts/currents/basin.js'
import { belt } from '../../../src/lands/kit/parts/currents/belt.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { cart } from '../../../src/lands/kit/parts/rides/index.js'
import { pan } from '../../../src/lands/kit/parts/movers/pan.js'
import { spring } from '../../../src/lands/kit/parts/movers/spring.js'
import { wheel } from '../../../src/lands/kit/parts/movers/wheel.js'
import { wire } from '../../../src/lands/kit/parts/switches/wire.js'
import { chime } from '../../../src/lands/kit/parts/tapes/chime.js'
import { humming } from '../../../src/lands/kit/parts/tapes/humming.js'
import { listener } from '../../../src/lands/kit/parts/tapes/listener.js'
import { sings } from '../../../src/lands/kit/parts/tapes/sings.js'
import { vessel } from '../../../src/lands/kit/parts/water/vessel.js'
import { hand } from '../../../src/lands/kit/parts/loads/load.js'
import { reveal } from '../../../src/lands/kit/parts/movers/machinery.js'

const [left, top] = machines.at
/** A spot in the bench: a square, counted from its upper left corner. */
const at = (col, row = 15) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = (h) => (h.x - left) / 16
const start = (col, row, more) => open(machines, { ...at(col, row), ...more })
const on = (game, name) => !!game.w.on(game.land, name)
/** Puts a load down somewhere, as if she had carried it there. */
const put = ({ w, thing }, name, col, row = 16) => {
  const it = thing(name)
  hand(w, it, at(col).x, top + row * 16)
  return it
}
/** The numbers something had over a number of steps. */
function trace(run, keys, ticks, value) {
  const list = []
  run(keys, ticks, () => {
    list.push(value())
    return false
  })
  return list
}
const heard = (w) => {
  const names = []
  const call = w.call
  w.call = (name, ...rest) => {
    names.push(name)
    call(name, ...rest)
  }
  return names
}

// ---- Gates

test('A lever opens a gate, slowly and then with a stop, and the way is free', () => {
  const game = start(5)
  const { h, run, thing } = game
  run('right', 160)
  assert.ok(colOf(h) < 12, 'shut it holds her')
  run('left', 90, () => colOf(h) < 5.4)
  run('use')
  assert.ok(on(game, 'wood'))
  const gate = thing('wooden')
  const heights = trace(run, '', 120, () => gate.open)
  assert.equal(heights[10], 0, 'the chain takes the weight first')
  assert.ok(heights.at(-1) === gate.full)
  run('right', 160)
  assert.ok(colOf(h) > 13)
})

test('What she carries through an opening goes through an open gate in it as well', () => {
  for (const name of ['crate', 'stone']) {
    const game = start(8)
    const { h, w, run } = game
    w.set(game.land, 'wood', true)
    put(game, name, 9)
    run('', 120)
    run('use')
    assert.ok(w.carried?.name.endsWith(name))
    run('right', 120)
    assert.ok(colOf(h) > 13.4 && w.carried, name)
  }
})

test('A falling gate never squeezes her and lands behind her', () => {
  const game = start(8)
  const { h, w, run, thing } = game
  const calls = heard(w)
  w.set(game.land, 'wood', true)
  run('', 120)
  run('right', 60, () => colOf(h) > 12.4)
  w.set(game.land, 'wood', false)
  const gate = thing('wooden')
  const before = h.x
  run('', 240)
  assert.ok(gate.y - 8 <= h.y - 34 + 8, 'it hangs over her')
  assert.ok(Math.abs(h.x - before) < 16)
  assert.ok(!calls.includes('thud'))
  run('right', 60)
  run('', 200)
  assert.equal(gate.open, 0)
  assert.ok(calls.includes('thud'))
})

test('A crate holds a gate open', () => {
  const game = start(8)
  const { w, run, thing } = game
  w.set(game.land, 'wood', true)
  run('', 120)
  put(game, 'crate', 12)
  w.set(game.land, 'wood', false)
  run('', 300)
  const gate = thing('wooden')
  const crate = thing('crate')
  assert.equal(Math.round(gate.y), crate.y - 16)
})

test('A gate that sinks into the floor lets her over it and rises again', () => {
  const game = start(46)
  const { h, w, run, thing } = game
  w.set(game.land, 'sunk', true)
  run('', 240)
  run('right', 30, () => colOf(h) > 48.3)
  w.set(game.land, 'sunk', false)
  run('', 300)
  assert.ok(thing('sunk').open > 0, 'it waits below her feet')
  run('right', 90)
  assert.ok(colOf(h) > 49)
  run('', 300)
  assert.equal(thing('sunk').open, 0)
})

test('A door with a side opens only from there and stays open for good', () => {
  const game = start(70)
  const { h, w, run, events, thing } = game
  run('right', 40)
  run('use')
  assert.ok(events.includes('locked'))
  run('right', 60)
  assert.ok(colOf(h) < 72)
  const other = start(74)
  other.run('left', 30)
  other.run('use')
  assert.ok(!other.thing('home').shut)
  other.run('left', 120)
  assert.ok(colOf(other.h) < 71)
  const found = [...other.w.found]
  w.restore(found)
  assert.ok(!thing('home').shut)
})

test('A hatch drops her into the cellar and does not close on her', () => {
  const game = start(80 + 16)
  const { h, w, run, thing } = game
  run('right', 60, () => colOf(h) > 99)
  assert.ok(h.ground === thing('hatch'))
  for (const one of ['p', 'q', 'r']) w.set(game.land, one, true)
  run('', 3)
  run('', 120, () => h.y > top + 16 * 17)
  w.set(game.land, 'r', false)
  run('', 6)
  assert.ok(!thing('hatch').solid, 'she is still in it')
  run('', 300)
  assert.ok(thing('hatch').solid || h.y < top + 19 * 16)
})

test('A thrown stone breaks a cracked wall, a crate does not', () => {
  const crate = start(80 + 53)
  crate.run('left', 20)
  crate.run('use')
  crate.run('left', 24)
  crate.run('use')
  crate.run('', 120)
  assert.ok(!crate.thing('wall').broken)
  const game = start(80 + 51)
  game.run('left', 6)
  game.run('use')
  assert.ok(game.w.carried === game.thing('rock'))
  game.run('left', 28)
  game.run('use')
  game.run('', 120)
  assert.ok(game.thing('wall').broken)
  game.w.restore([...game.w.found])
  assert.ok(game.thing('wall').broken, 'and it stays broken')
})

test('A hard landing breaks a weak floor, walking over it does not', () => {
  const { h, run, thing } = start(80 + 54)
  run('right', 28)
  run('', 20)
  assert.ok(h.ground === thing('floor'), 'it holds her')
  run('jump', 200)
  run('jump', 200)
  assert.ok(thing('floor').broken)
  assert.ok(h.y > top + 17 * 16)
})

// ---- Switches

test('A plate asks for its weight and counts what she carries', () => {
  const game = start(16)
  const { run, thing } = game
  run('right', 60, () => game.h.ground === thing('plate'))
  run('', 60)
  assert.ok(!on(game, 'iron'), 'she alone is too light')
  assert.ok(thing('plate').down > 0.2, 'but it gives a little')
  put(game, 'stone', 18)
  run('', 60)
  assert.ok(on(game, 'iron'))
})

test('A button runs out, and pushing it again fills it up', () => {
  const game = start(28)
  const { run } = game
  run('use')
  run('', 300)
  assert.ok(on(game, 'slab'))
  run('use')
  run('', 300)
  assert.ok(on(game, 'slab'))
  run('', 200)
  assert.ok(!on(game, 'slab'))
})

test('A cord is pulled by hanging from it for a moment', () => {
  const game = start(40)
  const { h, run, thing } = game
  const cord = thing('cord')
  assert.ok(h.y - 34 - cord.y > 20, 'out of reach on foot: ' + (h.y - 34 - cord.y))
  run('jump', 90, () => h.hold?.kind === 'cord')
  assert.equal(h.hold?.kind, 'cord')
  assert.ok(on(game, 'sunk'))
  run('', 200)
  assert.ok(!h.hold && h.ground)
  assert.ok(on(game, 'sunk'), 'one jump is one pull')
})

test('The camera looks at what moves out of her sight, and leaves alone what is in sight or lands away', () => {
  const looks = (away) => {
    const { w, h } = start(5)
    reveal(w, { x: h.x + away, y: h.y, h: 0 })
    return w.gaze?.x === h.x + away
  }
  assert.deepEqual([100, 700, -1500, 2400].map(looks), [false, true, true, false])
})

test('A valve is turned by holding E, and back again', () => {
  const game = start(52)
  const { h, run } = game
  run('use', 60)
  assert.ok(!on(game, 'steam'))
  run('use', 260)
  assert.ok(on(game, 'steam'))
  run('', 60)
  assert.ok(!h.hold)
  run('use', 60)
  assert.ok(!on(game, 'steam'))
  run('', 60)
  run('right', 40)
  assert.ok(colOf(h) > 53, 'and it lets go of her')
})

test('Three dials in the right place open the hatch', () => {
  const game = start(84)
  const { w, run, thing } = game
  for (const [name, col] of [
    ['sun', 84],
    ['fish', 88],
    ['moon', 92],
  ]) {
    game.h.x = at(col).x
    run('', 2)
    for (let n = 0; n < 6 && !w.on(game.land, thing(name).sets); n++) {
      run('use')
      run('', 30)
    }
  }
  run('', 10)
  assert.ok(on(game, 'cellar'))
  assert.ok(!thing('hatch').solid)
})

test('An order is only right in order, and a wrong one throws the levers back', () => {
  const game = start(110)
  const { w, run } = game
  const pull = (name) => {
    w.set(game.land, name, true)
    run('', 20)
  }
  pull('two')
  pull('one')
  assert.ok(!on(game, 'two') && !on(game, 'one'))
  pull('two')
  pull('three')
  pull('one')
  assert.ok(on(game, 'vault'))
})

test('Levers of an order that are kept count after loading, and stay thrown back after a mistake', () => {
  const game = start(110)
  const { w, run, land } = game
  const pull = (name) => {
    w.set(land, name, true, true)
    run('', 20)
  }
  const again = () => {
    w.restore([...w.found], {})
    run('', 5)
  }
  const [first, second, third] = land.things.find((it) => it.sets === 'vault').of
  pull(first)
  again()
  pull(second)
  pull(first)
  pull(third)
  assert.ok(on(game, 'vault'))
  w.restore([], {})
  pull(first)
  pull(third)
  again()
  assert.ok(!on(game, first) && !on(game, third))
})

test('In a crawl she opens a door from her knees, and knocks at it where she could stand', () => {
  const crawl = (way, options) =>
    lane((_, r) => (r >= 20 || (way && r <= 17) ? '=' : '.'), {
      things: [square(24, 19, door({ id: 'way', tall: 2, ...options }))],
    })
  for (const [narrow, word] of [
    [false, 'Knock'],
    [true, 'Open'],
  ]) {
    const { w, h, run, thing } = crawl(narrow)
    run('down', 40)
    run('down+right', 120)
    run('down', 10)
    assert.equal(w.target(h, false)?.label, word)
    run('down+use')
    run('down', 60)
    assert.equal(thing('way').shut, word === 'Knock')
  }
  const { h, x, run, thing } = crawl(true, { loose: true })
  run('down', 40)
  run('down+right', 240)
  assert.equal(thing('way').shut, false)
  assert.ok(h.x > x(26), 'and she is through')
})

test('Whoever writes an option by its old name is told the new one', () => {
  const old = {
    speed: [() => wheel({ speed: 4 }), () => cart({ to: [9, 0], speed: 2 })],
    back: [() => belt({ back: 'reversed' })],
    up: [() => pan({ up: 3 })],
    pace: [() => vessel({ w: 4, h: 2, pace: 7 }), () => snake({ pace: 0.4 }), () => flock({ pace: 2 })],
    style: [
      () => spring({ style: 'drum' }),
      () => wire({ path: [[0, 0], [2, 0]], style: 'rope' }), // prettier-ignore
      () => rest({ takes: 'crate', style: 'pedestal' }),
      () => basin({ w: 4, h: 2, style: 'warm' }),
    ],
    form: [
      () => chime({ form: 'gong' }),
      () => listener({ tune: 'tide', form: 'door' }),
      () => sings({ id: 'choir', form: 'pipes' }),
      () => humming({ sound: 'croak', form: 'frog' }),
    ],
    stay: [
      () => chime({ stay: 4 }),
      () => listener({ tune: 'tide', stay: 4 }),
      () => sings({ stay: 4 }),
    ],
  }
  for (const [name, makers] of Object.entries(old))
    for (const make of makers)
      assert.throws(make, new RegExp(`the option ${name} is called [a-z]+ now`), String(make))
})

// ---- Movers

test('A lift leaves when she steps on, takes a crate along and comes when she calls', () => {
  const game = start(3, 35)
  const { h, run, thing } = game
  const lift = thing('lift')
  run('right', 120, () => h.ground === lift)
  const cargo = put(game, 'cargo', 7, 36)
  run('', 330)
  assert.equal(lift.along, lift.length)
  assert.ok(h.ground === lift && cargo.y === h.y, 'both ride')
  run('right+jump', 60, () => h.ground && h.ground !== lift)
  run('right', 25)
  lift.goal = 0
  run('', 330)
  assert.equal(lift.along, 0)
  run('left', 60, () => colOf(h) < 9.8)
  run('', 400)
  assert.equal(lift.along, lift.length, 'it comes back for her')
})

test('A lift stops above whoever stands below it and draws back a little', () => {
  const game = start(6, 27)
  const { h, w, run, thing } = game
  const lift = thing('screw')
  w.set(game.land, 'pump', true)
  run('', 300)
  assert.equal(lift.along, lift.length)
  h.x = lift.x
  h.y = top + 20 * 16 + 16 * 16 + 4
  run('', 4)
  w.set(game.land, 'pump', false)
  const lowest = Math.max(...trace(run, '', 500, () => Math.round(lift.y)))
  assert.equal(lowest, h.y - 34, 'she still fits')
  const highest = Math.min(...trace(run, '', 500, () => lift.y))
  assert.ok(highest < h.y - 34 - 40, 'and it gives her room to get out')
  run('left', 60)
  run('', 700)
  assert.equal(lift.along, 0)
})

test('A wheel carries her round and leaves nobody behind in a wall', () => {
  const game = start(48, 27)
  const { h, run, thing } = game
  const seat = thing('wheel:0')
  h.x = seat.x
  h.y = seat.y - 16
  const highs = trace(run, '', 18 * 120, () => (h.ground === seat ? h.y : 0)).filter(Boolean)
  assert.ok(highs.length > 200)
})

test('A seesaw goes down on the heavier side and throws her off the lighter one', () => {
  const game = start(63, 35)
  const { h, run, thing } = game
  const seesaw = thing('seesaw')
  h.x = seesaw.x - 48
  h.y = top + 20 * 16 + 15 * 16
  run('', 60)
  assert.ok(h.ground === seesaw)
  const stone = put(game, 'weight', 69, 26)
  const highest = Math.min(...trace(run, '', 200, () => h.y))
  assert.ok(highest < top + 20 * 16 + 16 * 16 - 70, String(top + 20 * 16 + 16 * 16 - highest))
  assert.ok(stone.y < h.y + 100)
})

test('Walking onto a seesaw is no blow, whatever fall she had before', () => {
  for (const impact of [undefined, 540]) {
    const game = start(63, 35)
    const { h, run, thing } = game
    const seesaw = thing('seesaw')
    h.impact = impact
    run('right', 90, () => h.ground === seesaw)
    assert.ok(h.ground === seesaw)
    run('', 1)
    assert.ok(Math.abs(seesaw.tiltV) < 0.5, 'at ' + seesaw.tiltV)
  }
})

test('Boards fall a moment after she steps on them and come back', () => {
  const { h, w, run, thing } = start(83, 35)
  const boards = thing('boards')
  run('right', 60, () => h.ground === boards)
  run('', 40)
  assert.equal(boards.state, 'loose')
  run('', 50)
  assert.equal(boards.state, 'gone')
  run('left', 30)
  run('', 700)
  assert.equal(boards.state, 'whole')
  assert.ok(w.hero.ground)
})

test('A spring throws her as high as it says, and holding Down she can sit on it', () => {
  const { h, run, thing } = start(80 + 31, 32)
  const spring = thing('mushroom')
  h.x = spring.x
  h.y -= 60
  const heights = trace(run, '', 240, () => h.y)
  const rise = spring.y - spring.h - Math.min(...heights.slice(60))
  assert.ok(Math.abs(rise - 96) < 8, String(rise))
  run('down', 300)
  assert.ok(h.ground === spring && h.low)
})

test('A rope is caught in the air, pumped and leapt from', () => {
  const { h, run, thing } = start(80 + 50, 35)
  const rope = thing('swing')
  run('right+jump', 120, () => h.hold)
  assert.equal(h.hold?.kind, 'swing')
  for (let n = 0; n < 5; n++) {
    run('right', 400, () => rope.v < 0)
    run('left', 400, () => rope.v > 0)
  }
  run('right', 400, () => rope.a > 0.35 && rope.v > 0)
  const from = h.x
  run('right+jump', 160, () => h.ground || h.hold)
  assert.ok(h.x - from > 90, String(h.x - from))
})

// ---- Currents

test('A tap fills the tank, lifts the crate and drains it again', () => {
  const game = start(28, 55)
  const { w, run, thing } = game
  const [tank, raft, stone] = [thing('tank'), thing('raft'), thing('sinker')]
  run('', 200)
  const low = raft.y
  assert.ok(raft.wet && raft.y < tank.y - 8, 'it floats')
  w.set(game.land, 'water', true)
  run('', 900)
  assert.ok(low - raft.y > 90, String(low - raft.y))
  assert.ok(on(game, 'brim'))
  assert.equal(stone.y, tank.y, 'a stone stays below')
  w.set(game.land, 'water', false)
  run('', 900)
  assert.ok(Math.abs(raft.y - low) < 3)
  assert.ok(!on(game, 'brim'))
})

test('Rising water lifts her out of the tank', () => {
  const game = start(8, 57)
  const { h, w, run } = game
  run('', 60)
  w.set(game.land, 'water', true)
  run('', 700)
  assert.ok(h.swimming)
  run('right', 200, () => h.against)
  run('right+jump', 240, () => h.ground)
  assert.ok(h.ground && colOf(h) > 24)
})

test('Falling water ends on a crate, and puts out her fire', () => {
  const game = start(33, 55)
  const { w, run, thing } = game
  const fall = thing('cleft')
  run('', 5)
  assert.equal(fall.end, fall.ground)
  put(game, 'lid', 37, 56)
  run('', 10)
  assert.equal(fall.end, fall.ground - 16)
  w.gear.tools.stick.take(12)
  game.h.x = fall.x
  run('', 5)
  assert.ok(!w.gear.tools.stick.lit)
})

test('Warm air carries her up when she glides and is stopped by a crate', () => {
  const game = start(48, 50, { gear: ['umbrella'] })
  const { h, w, run, thing } = game
  const vent = thing('vent')
  w.set(game.land, 'air', true)
  run('', 180)
  run('jump', 60)
  h.x = vent.x
  run('jump', 200)
  assert.ok(h.gliding, 'she glides')
  assert.ok(h.y < vent.y - 90, String(vent.y - h.y))
  run('left', 200, () => h.ground)
  run('left', 40)
  put(game, 'lid', 48, 55)
  put(game, 'pushed', 47, 55)
  run('', 200)
  assert.ok(vent.blow < 0.5, String(vent.blow))
})

test('Air holds up a loaf and leaves a crate alone', () => {
  const game = start(43, 55)
  const { w, run, thing } = game
  const loaf = put(game, 'light', 48, 55)
  w.set(game.land, 'air', true)
  run('', 400)
  const vent = thing('vent')
  assert.ok(loaf.y < vent.y - 60, String(vent.y - loaf.y))
  assert.ok(thing('crumb').x > at(64).x, 'the fan pushes the other one along')
})

test('A belt carries her, a crate, and her on the crate', () => {
  const game = start(80 + 5, 55)
  const { h, run, thing } = game
  const crate = thing('parcel')
  h.x = crate.x
  h.y = crate.y - 16
  const from = crate.x
  run('', 60)
  assert.ok(crate.x - from > 20, String(crate.x - from))
  assert.ok(h.ground === crate && Math.abs(h.x - crate.x) < 2)
  run('', 200)
  assert.ok(colOf(crate) > 80 + 10.5, 'and sets it down behind')
})

test('Leaping along with a belt she goes farther than on the ground', () => {
  const leap = (col, row) => {
    const { h, run } = start(col, row)
    run('right', 14)
    const from = h.x
    run('right+jump', 200, () => h.ground)
    return h.x - from
  }
  const [far, plain] = [leap(80 + 5, 55), leap(80 + 11, 55)]
  assert.ok(far > plain + 24, far + ' and ' + plain)
})
