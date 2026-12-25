import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import { keep } from '../../../src/lands/index.js'
import bench, { bough, far } from '../benches/loads.js'
import { chair } from '../../../src/lands/kit/parts/loads/chair.js'
import { lantern } from '../../../src/lands/kit/parts/loads/lantern.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { lay } from '../../../src/lands/kit/parts/loads/holders.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { stone } from '../../../src/lands/kit/parts/loads/stone.js'

const [left, top] = bench.at
const at = (col, row = 17) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const floor = top + 17 * 16
const clear = (w, it) => {
  for (let x = it.x - it.w / 2; x < it.x + it.w / 2; x++)
    if (w.plane.filled(x, it.y - it.h, it.y, it.era === 'then')) return false
  return !w.boxes.some(
    (b) =>
      b.thing !== it &&
      !b.ledge &&
      b.left < it.x + it.w / 2 &&
      b.right > it.x - it.w / 2 &&
      b.top < it.y &&
      b.bottom > it.y - it.h,
  )
}
const place = (h, { x, y }) => Object.assign(h, { x, y, vx: 0, vy: 0, ground: null, lastFloor: y })

// ---- down is up ----

test('A turned stone hangs on the shelf, and she takes it from below', () => {
  const { w, run, thing } = open(bench, at(2))
  const it = thing('turned')
  run('', 30)
  assert.equal(it.y - it.h, top + 13 * 16)
  assert.ok(it.under?.kind === 'ground')
  run('jump', 5)
  run('use')
  assert.equal(w.carried?.name, 'turned')
})

test('From under the skin of a pond she throws it through: it falls up and holds the turned plate', () => {
  const { w, h, land, run, thing } = open(bench, at(2))
  const it = thing('turned')
  run('', 10)
  run('jump', 5)
  run('use')
  assert.ok(w.carried === it)
  run('right', 400, () => h.x > at(20).x)
  run('', 30)
  const heard = []
  const { call } = w
  w.call = (name, ...rest) => (heard.push(name), call(name, ...rest))
  run('up+use')
  assert.ok(!w.carried)
  let wet = 0
  run('', 600, () => (it.wet && wet++, w.on(land, 'plate')))
  assert.ok(wet > 20, 'it went through the water')
  assert.ok(w.on(land, 'plate'))
  assert.ok(it.under === thing('plate'))
  assert.equal(it.y - it.h, top + 3 * 16)
  run('', 200)
  assert.ok(w.on(land, 'plate'), 'and it stays there')
  assert.deepEqual(
    heard.filter((name) => name === 'splash' || name === 'thud'),
    ['splash', 'thud', 'thud'],
  )
  assert.ok(clear(w, it))
})

test('Set down, what is of the other side goes up, and what is of hers lies at her feet', () => {
  const { w, h, run, thing } = open(bench, at(2))
  const it = thing('turned')
  run('', 5)
  run('jump', 5)
  run('use')
  place(h, at(33))
  run('', 5)
  run('use')
  run('', 200)
  assert.equal(it.y - it.h, top + 3 * 16)
  assert.ok(!w.carried)
})

test('What falls up bears her: she weighs nothing, jumps five squares and comes down slowly', () => {
  const { w, h, run, thing } = open(bench, at(2))
  run('', 5)
  assert.equal(h.weight(), 1)
  run('jump', 5)
  run('use')
  assert.ok(w.carried === thing('turned'))
  assert.equal(h.weight(), 0)
  place(h, at(34))
  run('', 5)
  let highest = h.y
  let fastest = 0
  run('jump', 400, () => {
    highest = Math.min(highest, h.y)
    fastest = Math.max(fastest, h.vy)
    return h.ground && highest < floor
  })
  assert.ok(highest <= floor - 5 * 16 && highest > floor - 6 * 16, `she rose ${floor - highest} px`)
  assert.equal(fastest, 160)
  run('right', 60)
  assert.equal(h.vx, 196, 'and it does not hold her back')
})

test('Everything can be turned and turned back, and what she carries turns with her', () => {
  const { w, h, run, thing } = open(bench, at(33))
  const it = thing('upright')
  Object.assign(it, { x: at(35).x, y: floor })
  run('', 5)
  assert.ok(w.turn(it, true))
  assert.ok(!w.turn(it, true))
  run('', 200)
  assert.equal(it.y - it.h, top + 3 * 16)
  w.turn(it)
  run('', 200)
  assert.equal(it.y, floor)
  h.x = it.x - 14
  run('use')
  assert.ok(w.carried === it)
  w.turn(h, true)
  assert.ok(it.turned && h.turned)
  run('', 240)
  assert.equal(h.y, top + 3 * 16, 'she stands on the ceiling')
  assert.ok(it.y > h.y + 32, 'with the stone over her head')
  run('use')
  run('', 200)
  assert.equal(it.y - it.h, top + 3 * 16)
  assert.ok(clear(w, it))
  run('use')
  assert.ok(w.carried === it)
  run('up+use')
  run('', 300, () => w.carried)
  assert.ok(w.carried === it, 'thrown up it comes down on her head there too')
})

test('Boards and ledges hold nothing that falls up, and a lying load holds up another', () => {
  const { w, land, run } = open(bench, at(36))
  const a = w.add(land, { ...stone({ id: 'a', turned: true }), ...at(34, 12) })
  const b = w.add(land, { ...stone({ id: 'b', turned: true }), ...at(34, 16) })
  const board = w.add(land, {
    ...at(34, 8),
    w: 64,
    kind: {
      box: (it) => ({ left: it.x - 32, right: it.x + 32, top: it.y, bottom: it.y + 6, ledge: true }),
    },
  })
  run('', 300)
  assert.ok(board)
  assert.equal(a.y - a.h, top + 3 * 16)
  assert.ok(b.under === a)
  assert.equal(b.y - b.h, a.y)
  assert.equal(w.load(a), 2)
})

test('She is turned over only where there is room, if that is asked for', () => {
  const { w, h, run } = open(bench, at(33))
  run('', 5)
  const from = [h.x, h.y]
  assert.ok(w.turn(h, true, { room: true }))
  assert.equal(from[1] - h.y, 34, 'she takes up the same room as before')
  w.turn(h, false)
  const [x, y] = [h.x, h.y]
  const { filled } = w.plane
  // She stands in a niche that is as high as she is, but only as long as she stands upright.
  w.plane.filled = (u, a, b, ...more) => filled(u, a, b, ...more) || (h.turned && b > a)
  assert.equal(w.turn(h, true, { room: true }), false)
  assert.ok(!h.turned && h.x === x && h.y === y, 'and nothing of her has changed')
})

test('An animal lives on the ceiling as well', () => {
  const { w, run, thing } = open(bench, at(170, 7))
  const it = thing('mouse')
  run('', 5)
  Object.assign(it, { x: at(185).x, y: at(185, 5).y })
  w.turn(it, true)
  run('', 200)
  const up = () => Math.round(it.y - it.h) === top + 3 * 16
  assert.ok(up())
  run('', 600)
  assert.ok(up(), 'and stays there')
})

// ---- boughs ----

const onBough = (col = 55, more = {}) => {
  const world = open(bench, at(70))
  const branch = world.thing('bough')
  Object.assign(branch, more)
  const it = world.w.add(world.land, { ...stone({ id: 'rider' }), ...at(col, 10) })
  world.run('', 120)
  return { ...world, branch, it }
}

test('A load lies on a bending floor and goes with it up and down', () => {
  const { run, branch, it } = onBough()
  const height = () => branch.kind.floor(branch, it.x)
  assert.ok(it.under === branch)
  assert.equal(it.y, Math.round(height()))
  assert.equal(branch.heard.length, 1)
  for (const [goal, speed] of [
    [30, 100],
    [-60, 240],
    [0, 340],
  ]) {
    Object.assign(branch, { goal, speed })
    for (let i = 0; i < 160; i++) {
      run('', 1)
      assert.ok(it.under === branch, 'at ' + branch.lift)
      assert.ok(Math.abs(it.y - height()) <= 1)
    }
  }
  assert.equal(branch.heard.length, 1, 'it came down once')
})

test('A stone slides inwards while the tip of the bough rises', () => {
  const { w, run, branch, it } = onBough(58)
  const from = it.x
  Object.assign(branch, { goal: 90, speed: 50 })
  let leaning = 0
  for (let i = 0; i < 700; i++) {
    run('', 1)
    assert.ok(clear(w, it))
    assert.ok(it.under === branch)
    if (it.leanA > it.leanB) leaning++
  }
  assert.ok(it.x < from - 120, String(it.x - from))
  assert.ok(leaning > 200, 'it leans')
})

test('A bough that snaps up throws what lies on it, twice as high again', () => {
  const { run, branch, it } = onBough(58, { goal: -64 })
  run('', 200)
  const from = it.y
  Object.assign(branch, { goal: 0, speed: 540 })
  let best = from
  run('', 100, () => ((best = Math.min(best, it.y)), false))
  const rise = from - best
  const risen = from - branch.kind.floor(branch, it.x)
  assert.ok(risen > 40)
  assert.ok(rise > risen * 1.8, rise + ' of ' + risen)
  run('', 300)
  assert.ok(it.under === branch, 'and it comes down on it again')
  assert.equal(branch.heard.length, 2, String(branch.heard))
})

test('She sets a load down on a bough', () => {
  const { w, h, run, branch } = onBough()
  const crate = w.add(branch.land, { ...stone({ id: 'other' }), ...at(66) })
  h.x = at(65).x
  run('', 5)
  run('use')
  assert.ok(w.carried === crate)
  // Curved floors do not carry her yet, so she only passes by.
  place(h, { x: at(48).x, y: branch.y - 2 })
  run('down+use')
  run('', 60)
  assert.ok(crate.under === branch)
})

// ---- walls ----

test('A crate where a wall closes comes out beside it', () => {
  const { w, land, run, thing } = open(bench, at(82))
  const it = thing('crate')
  run('', 10)
  const { x } = it
  w.set(land, 'wall', true)
  run('', 2)
  assert.ok(clear(w, it))
  run('', 100)
  assert.ok(clear(w, it) && it.under)
  assert.ok(it.x !== x || it.y !== floor)
})

test('Where everything closes it goes home, and waits until there is room', () => {
  const { w, land, run, thing } = open(bench, at(110))
  const it = thing('full')
  run('', 10)
  w.set(land, 'flood', true)
  run('', 20)
  assert.ok(it.stuck, 'its place is closed too')
  assert.ok(it.kind.box(it, w) === null)
  assert.ok(w.target(w.hero)?.it !== it)
  w.set(land, 'flood', false)
  run('', 20)
  assert.ok(!it.stuck)
  assert.equal(it.x, it.homeX)
  assert.ok(clear(w, it))
})

test('Wherever the wall finds it, no load is ever left inside', () => {
  for (let col = 84; col < 92; col++) {
    for (const row of [14.5, 16, 17]) {
      const { w, land, run, thing } = open(bench, at(97))
      const it = thing('crate')
      Object.assign(it, { x: at(col).x + 3, y: at(col, row).y, under: null })
      run('', 1)
      for (let n = 0; n < 6; n++) {
        w.set(land, 'wall', n % 2 === 0)
        run('', 8)
        assert.ok(clear(w, it), col + ',' + row + ' after ' + n)
      }
    }
  }
})

// ---- landing ----

test('Coming down is told once, also on the join of two boxes and when it ends exactly there', () => {
  for (let up = 40; up < 90; up += 7) {
    const { w, run, thing, land } = open(bench, at(60))
    const ear = thing('ear')
    const it = w.add(land, { ...stone({ id: 'fall' }), x: ear.x, y: ear.y - 8 - up })
    const heard = []
    const { call } = w
    w.call = (name, ...rest) => (heard.push(name), call(name, ...rest))
    run('', 160)
    assert.equal(ear.heard.length, 1, 'from ' + up)
    const [what, name, speed] = ear.heard[0]
    assert.equal(what + name, 'landed' + it.name)
    assert.ok(Math.abs(speed - Math.sqrt(1800 * up)) < 12, speed + ' from ' + up)
    assert.equal(heard.filter((one) => one === 'thud').length, speed > 200 ? 1 : 0, 'from ' + up)
  }
})

test('Thrown up from below it knocks there once', () => {
  const { run, thing } = open(bench, at(68))
  const [ear, it] = [thing('ear'), thing('dropped')]
  Object.assign(it, { x: ear.x, y: floor, vy: -300, under: null })
  run('', 1)
  it.vy = -300
  run('', 200)
  assert.equal(ear.heard.length, 1)
  assert.deepEqual(ear.heard[0].slice(0, 2), ['bumped', 'dropped'])
})

// ---- other lands ----

test('A wheel hung up in another land is there after loading, and she takes it back', () => {
  const first = open(bench, at(11))
  const other = first.w.raise(far)
  first.run('', 5)
  const wheel = first.thing('wheel')
  const hook = other.things.find((it) => it.name === 'hook')
  first.run('use')
  assert.ok(first.w.carried === wheel)
  first.run('left', 700, () => first.h.x < hook.x)
  first.run('', 20)
  assert.equal(first.w.target(first.h)?.label, 'Hang')
  first.run('use')
  assert.ok(hook.has === wheel && wheel.land === other)
  assert.ok(first.w.found.has('rest:loads-far/hook=loads:wheel'))
  const saved = JSON.parse(JSON.stringify(keep(first.w)))

  // Only the land with the hook has been read, and it asks for the one the wheel comes from.
  const next = open(far, { x: hook.x, y: floor, found: saved.found })
  next.run('', 5)
  assert.ok(next.w.on(next.land, 'hook'))
  assert.ok(next.w.wanted.has('loads'))
  assert.ok(!next.thing('hook').has)
  const home = next.w.raise(bench)
  next.run('', 5)
  const back = next.thing('hook').has
  assert.equal(back?.name, 'wheel')
  assert.ok(!back.gone && !home.things.includes(back))
  assert.equal(next.w.target(next.h)?.label, 'Take')
  next.run('use')
  assert.ok(next.w.carried === back)
  assert.ok(!next.w.on(next.land, 'hook'))
  assert.ok(
    ![...next.w.found].some((name) => /^rest:|hook/.test(name)),
    'and nothing speaks of it any more',
  )

  // Read the other way round, it is not at home as long as it hangs there.
  const third = open(bench, { ...at(11), found: saved.found })
  third.run('', 5)
  assert.ok(!third.thing('wheel'))
  third.w.restore([])
  third.run('', 5)
  assert.ok(third.thing('wheel'))
})

test('What is left lying in another land goes home when she leaves it, also from a plate', () => {
  for (const col of [-20, -15.5]) {
    const { w, h, run, thing, land } = open(bench, at(11))
    const other = w.raise(far)
    const wheel = thing('wheel')
    run('', 5)
    run('use')
    place(h, { x: at(col).x - 18, y: floor })
    run('', 5)
    run('use')
    run('', 60)
    assert.ok(wheel.land === other)
    place(h, at(1))
    run('', 5)
    assert.ok(wheel.land === other, 'not before her eyes')
    place(h, at(150))
    run('', 5)
    assert.ok(wheel.land === land && land.things.includes(wheel))
    assert.equal(wheel.x, wheel.homeX)
  }
})

test('What she left far away is at home before she is, and never comes before her eyes', () => {
  const { w, h, run, thing } = open(bench, at(11))
  const wheel = thing('wheel')
  const home = { x: wheel.homeX, y: wheel.homeY }
  const leave = (x) => {
    w.gear.tools.carry.lift(wheel)
    place(h, { x, y: floor })
    run('', 5)
    run('down+use', 2)
    run('', 30)
  }
  leave(at(150).x)
  assert.ok(!w.carried && Math.abs(wheel.x - home.x) > 1000)
  // She stands where it belongs: it does not appear out of nothing.
  place(h, home)
  run('', 400)
  assert.ok(Math.abs(wheel.x - home.x) > 1000)
  // She went round another way, and there it is.
  place(h, { x: home.x + 760, y: floor })
  run('', 5)
  assert.equal(wheel.x, home.x)
  assert.equal(w.lifted.size, 0)
})

test('Whatever was left somewhere in a land goes home as well while she is far away from all of it', () => {
  const { w, h, run, thing } = open(bench, at(11))
  const left = thing('upright')
  const other = w.raise({ ...far, id: 'loads-away', at: [far.at[0] - 3200, far.at[1]] })
  run('', 5)
  left.x = at(30).x
  run('', 60)
  assert.ok(left.x !== left.homeX && left.under)
  place(h, { x: other.left + 5 * 16, y: floor })
  run('', 300)
  assert.ok(left.x !== left.homeX)
  place(h, at(11))
  run('', 1)
  assert.equal(left.x, left.homeX)
})

test('With only a thing is there as long as its signal says so, and in her hands it lasts', () => {
  const { w, h, land, run } = open(bench, at(70))
  const it = w.add(land, { ...crate({ id: 'late', only: 'ripe' }), ...at(72) })
  const solid = () => w.boxes.some((b) => b.thing === it)
  run('', 20)
  assert.ok(!solid() && !w.here(it) && w.sideOf(it) === null)
  assert.ok(w.target(h)?.it !== it)
  w.set(land, 'ripe', true)
  run('', 20)
  assert.ok(solid() && w.sideOf(it) === 'both')
  run('right', 60, () => h.against)
  run('use')
  assert.ok(w.carried === it)
  w.set(land, 'ripe', false)
  run('left', 20)
  assert.ok(w.carried === it)
  run('down+use', 2)
  run('', 20)
  assert.ok(!w.carried && w.here(it) && w.sideOf(it) === 'both')
  w.begin(it)
  run('', 2)
  assert.ok(!w.here(it), 'sent home it waits for its signal again')
})

test('Laid on something that sleeps, a load is there when she comes, and goes along with it', () => {
  const { w, h, land, run } = open(bench, at(190))
  const raft = w.add(land, {
    ...at(100, 12),
    w: 64,
    h: 8,
    kind: {
      always: true,
      box: (it) => ({ left: it.x - 32, right: it.x + 32, top: it.y - 8, bottom: it.y }),
      step: (it) => w.glide(it, it.x + 0.4, it.y),
    },
  })
  const branch = w.add(land, { ...bough({ id: 'cradle', cols: 10, lift: 40 }), ...at(62, 9) })
  const [a, b] = ['one', 'two'].map((id) => w.add(land, { ...stone({ id }), ...at(140) }))
  const { x: from } = raft
  lay(w, a, raft, raft.x + 10.4)
  lay(w, b, branch, branch.x + 20)
  assert.throws(() => lay(w, b, raft, raft.x + 200))
  assert.equal(a.y, raft.y - 8)
  assert.ok(Number.isInteger(a.x))
  run('', 50)
  place(h, at(75))
  run('', 100)
  assert.ok(a.under === raft && a.y === raft.y - 8 && raft.x > from + 50)
  assert.equal(a.x, Math.round(raft.x) + 10)
  assert.ok(b.under === branch)
  assert.equal(b.y, Math.round(branch.kind.floor(branch, b.x)))
})

test('A pail of a chain takes along what falls into it, but it is no place to leave something', () => {
  for (const passes of [true, false]) {
    const { w, h, run, thing, land } = open(bench, at(11))
    const wheel = thing('wheel')
    const pail = w.add(land, {
      ...at(150, 10),
      w: 60,
      h: 16,
      kind: {
        passes,
        box: (it) => ({ left: it.x - 30, right: it.x + 30, top: it.y - 8, bottom: it.y }),
      },
    })
    w.gear.tools.carry.lift(wheel)
    place(h, { x: pail.x, y: pail.y - 8 })
    run('', 5)
    run('down+use', 2)
    run('', 30)
    assert.ok(wheel.under === pail)
    place(h, at(75))
    run('', 400)
    assert.equal(wheel.x === wheel.homeX, passes)
  }
})

test('Put on a bough or afloat it stays, left on the ground it goes home', () => {
  const { w, h, run, thing, branch } = onBough()
  const [box, heavy] = [thing('crate'), thing('dropped')]
  const water = w.add(branch.land, {
    ...at(70, 17),
    w: 64,
    h: 40,
    kind: { pool: (it) => ({ left: it.x - 32, right: it.x + 32, top: it.y - 40, bottom: it.y }) },
  })
  Object.assign(box, { x: water.x, y: floor - 30, under: null })
  Object.assign(heavy, { x: branch.x, y: branch.y - 20, under: null })
  const left = thing('upright')
  left.x = at(30).x
  run('', 200)
  assert.ok(box.wet && heavy.under === branch)
  const were = [box.x, heavy.x]
  place(h, at(190))
  run('', 400)
  place(h, at(60))
  run('', 60)
  assert.deepEqual([box.x, heavy.x], were)
  assert.equal(left.x, left.homeX)
})

test('What came out of a jar is never taken out of her hands', () => {
  const { w, land, run, h } = open(bench, at(60))
  const jar = w.add(land, {
    ...stone({ id: 'jar' }),
    ...at(64),
    holds: stone({ id: 'inside' }),
  })
  run('', 5)
  jar.broken = true
  jar.spilled = w.add(land, { ...jar.holds, ...at(61) })
  run('', 30)
  run('use')
  assert.ok(w.carried === jar.spilled)
  const inside = jar.spilled
  place(h, at(160))
  run('', 400)
  assert.ok(w.carried === inside && !inside.gone)
  assert.ok(jar.broken, 'and there is no second one meanwhile')
})

test('What a ride carried out onto the old road is still on her head', () => {
  const { g, w, h, run, thing } = open(bench, at(11))
  run('', 5)
  run('use')
  const wheel = thing('wheel')
  assert.ok(w.carried === wheel)
  let steps = 0
  h.ride = {
    land: 'loads',
    step(hero) {
      hero.y = 200
      hero.x += (1160 - hero.x) * 0.1
      if (++steps > 100) Object.assign(hero, { ride: null, x: 1160, vx: 0, vy: 0 })
    },
  }
  run('', 101)
  assert.ok(!h.ride)
  run('', 300)
  assert.equal(g.land, null, 'she is on the road')
  assert.ok(h.ground)
  assert.ok(w.carried === wheel)
  run('use')
  assert.ok(wheel.land.id === 'road')
  run('right', 700)
  assert.ok(wheel.land.id === 'road', 'the road is long, and it waits there a while')
})

test('When the page under it changes, a load comes out of the rock', () => {
  const then = [{ at: [84, 14], map: '=====\n=====\n=====' }]
  const two = { ...bench, id: 'two', at: [left, top - 6400], rooms: [...bench.rooms] }
  two.rooms[2] = { ...two.rooms[2], then: [{ ...then[0], at: [4, 14] }] }
  const { w, land, run, thing } = open(two, { x: at(92).x, y: floor - 6400 })
  const it = thing('crate')
  run('', 20)
  assert.equal(it.y, floor - 6400)
  land.split = () => true
  run('', 1)
  assert.ok(clear(w, it))
  run('', 100)
  assert.ok(clear(w, it) && it.under)
  assert.ok(!it.stuck)
})

// ---- piles ----

test('Three pots are one load, and she sets them down one by one', () => {
  const { w, h, run, thing } = open(bench, at(121))
  const [one, two, three] = [thing('one'), thing('two'), thing('three')]
  run('', 5)
  run('use')
  assert.ok(w.carried === one)
  for (const [it, n] of [
    [two, 2],
    [three, 3],
  ]) {
    place(h, { x: it.x - 8, y: floor })
    run('', 2)
    assert.equal(w.target(h)?.label, 'Stack')
    run('use')
    assert.equal(one.n, n)
    assert.ok(it.gone)
  }
  assert.equal(one.h, 30)
  assert.ok(Math.abs(one.weight - 0.9) < 1e-9)
  place(h, at(132))
  run('', 2)
  assert.equal(w.target(h)?.label, 'Full')
  run('use')
  assert.equal(one.n, 3)
  place(h, at(128))
  run('', 5)
  run('use')
  assert.ok(w.carried === one && one.n === 2)
  assert.ok(!three.gone && three.y === floor)
  h.dir = -1
  run('use')
  assert.ok(w.carried === one && one.n === 1 && !two.gone)
  place(h, at(125))
  run('', 5)
  run('use')
  assert.ok(!w.carried)
  run('', 60)
  assert.deepEqual([one.y, two.y, three.y], [floor, floor, floor])
})

test('A pile is thrown as one, and everything of it finds its way home', () => {
  const { w, h, run, thing } = open(bench, at(121))
  const [one, two] = [thing('one'), thing('two')]
  run('', 5)
  run('use')
  place(h, { x: two.x - 8, y: floor })
  run('', 2)
  run('use')
  run('right', 20)
  run('right+use')
  assert.ok(!w.carried && one.n === 2)
  run('', 120)
  assert.equal(one.y, floor)
  place(h, at(20))
  run('', 300)
  place(h, at(140))
  run('', 10)
  assert.deepEqual([one.n, one.x, two.x, !!two.gone], [1, one.homeX, two.homeX, false])
})

test('A pile of three comes apart and gets its own back', () => {
  const { w, h, land, run, thing } = open(bench, at(132))
  const pile = thing('pots')
  run('', 5)
  assert.equal(pile.n, 3)
  assert.equal(pile.h, 30)
  run('use')
  place(h, at(141))
  run('', 5)
  assert.equal(w.target(h)?.label, 'Place')
  run('use')
  assert.ok(w.carried === pile && pile.n === 2, 'only the uppermost')
  const rest = thing('pedestal')
  assert.ok(rest.has?.pile === pile)
  h.dir = -1
  h.x -= 40
  run('use')
  assert.equal(pile.n, 1)
  place(h, at(20))
  run('use')
  run('', 300)
  place(h, at(125))
  run('', 300)
  place(h, at(20))
  run('', 300)
  place(h, at(125))
  run('', 10)
  assert.equal(pile.n, 2, 'the third is still where she put it')
  assert.ok(rest.has && !rest.has.gone)
  assert.equal(land.things.filter((it) => it.what === 'pot' && it.pile === pile).length, 2)
  w.restore([])
  run('', 5)
  assert.equal(thing('pots').n, 3)
  assert.equal(land.things.filter((it) => it.pile === pile).length, 2)
})

test('A pot of a pile is remembered in another land', () => {
  const { w, h, run } = open(bench, at(132))
  const other = w.raise(far)
  run('', 5)
  run('use')
  const niche = other.things.find((it) => it.name === 'niche')
  place(h, { x: niche.x, y: floor })
  run('', 5)
  run('use')
  assert.equal(niche.has?.name, 'pots+2')
  const next = open(far, { x: niche.x, y: floor, found: [...w.found] })
  const home = next.w.raise(bench)
  next.run('', 5)
  assert.equal(next.thing('niche').has?.name, 'pots+2')
  assert.equal(home.things.find((it) => it.name === 'pots').n, 2)
})

// ---- rolling and sliding ----

test('She jumps on a ball, it carries her the way she walks, and from there she reaches the ledge', () => {
  const { h, run, thing } = open(bench, at(148))
  const it = thing('ball')
  run('', 5)
  run('right+jump', 38)
  run('', 40, () => h.ground === it)
  assert.ok(h.ground === it)
  const from = it.x
  run('left', 120)
  assert.ok(it.x < from - 50, String(it.x - from))
  assert.ok(h.ground === it && Math.abs(h.x - it.x) < 14)
  run('', 200)
  assert.ok(Math.abs(it.vx) < 1 && h.ground === it)
  run('right', 200)
  run('right+jump', 60)
  run('right', 60)
  assert.equal(h.y, top + 11 * 16)
})

test('She pushes the ball by walking into it, and cannot lift it', () => {
  const { w, h, run, thing } = open(bench, at(148))
  const it = thing('ball')
  run('right', 90)
  assert.ok(it.x > it.homeX + 20, String(it.x - it.homeX))
  assert.ok(h.x < it.x)
  assert.ok(w.target(h)?.it !== it)
})

test('On glass everything slides down and goes on at the bottom', () => {
  const { w, run, thing } = open(bench, at(165, 7))
  const [heavy, mouse] = [thing('glass-stone'), thing('mouse')]
  Object.assign(heavy, { x: at(170).x, y: at(170, 9).y - 6 })
  Object.assign(mouse, { x: at(173).x, y: at(173, 12).y - 6 })
  let fastest = 0
  run('', 300, () => ((fastest = Math.max(fastest, heavy.vx)), false))
  assert.ok(fastest > 150, String(fastest))
  assert.ok(heavy.x > at(178).x && heavy.y === floor)
  assert.ok(mouse.x > at(177).x, 'the mouse too')
  assert.ok(clear(w, heavy))
})

// ---- everything at once ----

test('Whatever she does and whatever is turned, no load ends up in rock and nothing is lost', () => {
  const moves = ['', 'left', 'right', 'right+jump', 'left+jump', 'down', 'up', 'jump']
  for (let seed = 1; seed <= 8; seed++) {
    let n = seed * 6151
    const chance = () => (n = (n * 16807) % 2147483647) / 2147483647
    const { w, h, land, run } = open(bench, at([4, 20, 45, 70, 85, 100, 125, 150][seed - 1]))
    const loads = land.things.filter((it) => it.what)
    for (let i = 0; i < 120; i++) {
      const keys = moves[Math.floor(chance() * moves.length)]
      if (chance() < 0.5) run(keys + '+use')
      if (chance() < 0.1) w.turn(loads[Math.floor(chance() * loads.length)])
      if (chance() < 0.1) w.set(land, 'wall', chance() < 0.5)
      if (chance() < 0.1) land.things.find((it) => it.name === 'bough').goal = chance() * 180 - 90
      run(keys, 4 + Math.floor(chance() * 40))
      for (const it of loads) {
        const seen = w.awake.includes(it) && !it.gone && !it.broken && !it.stuck && it !== w.carried
        assert.ok(!seen || clear(w, it), it.name + ', seed ' + seed + ' move ' + i + ' ' + keys)
        assert.ok(Number.isFinite(it.x + it.y))
      }
    }
    assert.ok(h.y < land.bottom)
  }
})

test('A bough that holds from below holds what falls upwards', () => {
  const { w, land, run } = open(bench, at(70))
  const under = w.add(land, { ...bough({ id: 'under', cols: 10, side: 'under' }), ...at(62, 8) })
  const it = w.add(land, { ...stone({ id: 'up', turned: true }), x: under.x, y: floor - 20 })
  run('', 200)
  assert.ok(it.under === under)
  Object.assign(under, { goal: 20, speed: 60 })
  run('', 60)
  assert.equal(it.y - it.h, Math.round(under.kind.floor(under, it.x)))
})

test('A floor that is only for others holds a stone and lets her fall through', () => {
  const { w, h, land, run } = open(bench, at(70))
  const sheet = { floorAt: { kind: 'boards', others: true }, floor: (it) => it.y }
  const thread = w.add(land, { kind: sheet, w: 160, h: 6, ...at(70, 13) })
  const it = w.add(land, { ...stone({ id: 'held' }), ...at(68, 12) })
  place(h, at(72, 12))
  run('', 200)
  assert.ok(it.under === thread)
  assert.equal(it.y, thread.y)
  assert.equal(h.y, floor)
})

test('A floor that is only for her holds her and lets a stone fall through', () => {
  const { w, h, land, run } = open(bench, at(70))
  const sheet = { floorAt: { kind: 'boards', hers: true }, floor: (it) => it.y }
  const thread = w.add(land, { kind: sheet, w: 160, h: 6, ...at(70, 13) })
  const it = w.add(land, { ...stone({ id: 'held' }), ...at(68, 12) })
  place(h, at(72, 12))
  run('', 200)
  assert.ok(h.ground === thread)
  assert.equal(h.y, thread.y)
  assert.ok(it.under !== thread && it.y > thread.y)
})

test('A lantern put away for good burns there when the game is loaded', () => {
  const room = Array.from({ length: 20 }, (_, row) => (row > 16 ? '#' : '.').repeat(40))
  const small = {
    ...bench,
    id: 'shelved',
    things: [
      { ...lantern({ id: 'lantern' }), square: [4, 16] },
      { ...rest({ id: 'shelf', takes: 'lantern', keep: true, back: true }), square: [9, 16] },
    ],
    rooms: [{ at: [0, 0], map: room.join('\n') }],
  }
  const { w, run, thing } = open(small, at(4))
  run('use')
  run('right', 200, () => w.hero.x > at(9).x)
  run('use')
  assert.ok(thing('shelf').has === thing('lantern'))
  const later = open(small, { ...at(9), found: [...w.found] })
  later.run('', 4)
  assert.ok(later.thing('shelf').has === later.thing('lantern'))
  assert.ok(later.thing('lantern').lit)
})

test('The seat of a chair carries her, and she can walk past it as well', () => {
  const { h, w, land, run } = open(bench, at(2))
  const it = w.add(land, { ...chair({ id: 'stool' }), ...at(5) })
  run('', 30)
  run('right', 200, () => h.x >= it.x)
  assert.equal(h.y, floor)
  run('jump', 30)
  run('', 120)
  assert.ok(h.ground === it)
  assert.equal(h.y, it.y - 11)
  run('', 60)
  assert.ok(h.ground === it)
  run('right', 30)
  run('', 30)
  assert.equal(h.y, floor)
})
