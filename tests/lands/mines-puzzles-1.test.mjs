import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/mines/index.js'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)
const begin = (col, row, more) => {
  const all = open('mines', { ...at(col, row), ...more })
  all.run('', 10)
  const { land, w, h, run } = all
  /** The stone of this voice nearest to a column on the floor she is on, or on another. */
  all.stone = (voice, col, row) =>
    land.things
      .filter((it) => it.voice === voice && it.size !== undefined && it.voices === undefined)
      .sort((a, b) => far(a, col, row) - far(b, col, row))[0]
  const far = (it, c, r) => Math.hypot(it.x - at(c, r).x, it.y - at(c, r).y)
  all.on = (name) => w.on(land, name)
  /** Runs to a column and stands there. */
  all.go = (col, keys = '') => {
    const way = at(col, 0).x > h.x ? 'right' : 'left'
    const there = () => (way === 'right' ? h.x >= at(col, 0).x - 3 : h.x <= at(col, 0).x + 3)
    const came = run(way + keys, 1200, there)
    run('', 6)
    assert.ok(came, `on the way to ${col} she is at ${where(h)}`)
  }
  /** E, pressed and let go. */
  all.use = (keys = '') => {
    run((keys ? keys + '+' : '') + 'use', 2)
    run(keys, 1)
  }
  return all
}
const near = (a, b, by, text) => assert.ok(Math.abs(a - b) <= by, `${text}: ${a} instead of ${b}`)

// What all puzzles of the mines are made of.

test('A struck stone rings, wakes the next of its voice when the ring is there, and is spent for four seconds', () => {
  const { w, use, run, stone, go } = begin(8, 56, { found: ['on:mines/canon'] })
  const [low, middle] = [stone('low', 8, 56), stone('middle', 32, 56)]
  use()
  assert.ok(w.time - low.rang < 0.1)
  const first = low.rang
  run('', 120)
  use()
  assert.equal(low.rang, first, 'spent it only knocks')
  run('', 480)
  assert.ok(middle.rang < 0, 'another voice says nothing to it')
  assert.ok(w.time - low.rang > 4)
  go(9)
  use()
  assert.ok(low.rang > first)
})

test('Two stones of one voice never keep each other awake', () => {
  const { w, use, run, stone } = begin(78, 44)
  const [near1, far4] = [stone('low', 78, 44), stone('low', 96, 44)]
  use()
  run('', 260)
  near(far4.rang - near1.rang, 18 / 10, 0.15, 'the second answers when the ring has come to it')
  const last = far4.rang
  run('', 2400)
  assert.equal(far4.rang, last)
  assert.ok(w.time - near1.rang > 15)
})

test('A bell wakes every voice, her feet none', () => {
  const { w, run, stone, go } = begin(80, 44)
  const four = [stone('low', 78, 44), stone('middle', 85, 44), stone('high', 89, 44)]
  go(86)
  assert.deepEqual(
    four.map((it) => it.rang > 0),
    [false, false, false],
  )
  w.call('bell', at(82, 0).x, at(0, 43).y, null, 480)
  run('', 180)
  assert.deepEqual(
    four.map((it) => it.rang > 0),
    [true, true, true],
  )
})

test('A mouth says again what it heard, once, as many seconds later as it has grooves', () => {
  const { w, use, run, thing } = begin(9, 56, { found: ['on:mines/canon'] })
  const mouth = thing('second-mouth')
  use()
  assert.ok(run('', 240, () => mouth.waits.length === 1))
  const heard = w.time
  assert.ok(run('', 300, () => mouth.spoke > 0))
  near(w.time - heard, 2, 0.05, 'two grooves')
  const spoke = mouth.spoke
  run('', 1200)
  assert.equal(mouth.spoke, spoke)
})

test('Whoever runs through the stalagmites plays them, and crawling she does not', () => {
  for (const [keys, some] of [
    ['', true],
    ['+down', false],
  ]) {
    const { w, go } = begin(73, 57)
    go(86, keys)
    assert.equal(
      w.awake.some(
        (it) => it.name.startsWith('tooth') && it.touched && w.notes.some((n) => n.by === it),
      ),
      some,
    )
  }
})

// 1, the frog.

test('The frog falls off its shelf when the sound gets there, a second after it was made, and climbs back', () => {
  const { w, h, use, run, thing } = begin(22, 14)
  const frog = thing('shelf-frog')
  run('', 240)
  assert.equal(frog.does, 'sit')
  use()
  const began = w.time
  assert.ok(run('', 300, () => frog.does === 'fright'))
  near(w.time - began, 1.2, 0.25, 'the ring takes its time')
  assert.ok(run('', 300, () => frog.does === 'flat'))
  assert.ok(rowOf(frog.y) === 32, where(frog))
  assert.ok(run('', 1800, () => frog.does === 'sit'))
  near(w.time - began, 12, 3, 'and it is back')
  assert.equal(frog.x, frog.homeX)
  // It never learns.
  use()
  assert.ok(run('', 300, () => frog.does === 'fright'))
  assert.ok(h.ground)
})

test('Walking along under the needles plays them, and the frog hears that too', () => {
  const { w, thing, go, run } = begin(20, 14)
  const [needles, frog] = [thing('needles'), thing('shelf-frog')]
  go(25)
  run('right', 3)
  run('', 10)
  assert.deepEqual(
    needles.rung.map((at) => at > 0),
    [true, true, true, false, true, true],
  )
  assert.ok(run('', 300, () => frog.does === 'fright'))
  assert.ok(w.time > 1)
})

test('With the missing needle home the frog waits for the tune, and bows when it was played in order', () => {
  const { thing, go, run } = begin(21, 14, { found: ['home:mines-1'] })
  const [needles, frog] = [thing('needles'), thing('shelf-frog')]
  go(25)
  run('right', 3)
  assert.ok(needles.rung.every((at) => at > 0))
  assert.ok(
    run('', 400, () => frog.does === 'bow'),
    frog.does,
  )
  run('', 300)
  go(22)
  assert.ok(
    run('', 600, () => frog.does === 'fright'),
    'backwards is no tune',
  )
})

// 2, the Gap.

const overTheGap = (late) => {
  const all = begin(22, 14)
  const { h, run, use } = all
  use()
  run('', Math.round(late * 120))
  run('right', 200, () => h.x > at(26, 0).x - 14)
  // Three leaves, and a leap from each.
  for (const edge of [28, 32, 36]) {
    run('right+jump', 26)
    run('right', 60, () => h.ground && h.x > at(edge, 0).x)
    if (rowOf(h.y) > 15) break
    run('right', 60, () => h.x > at(edge + 1, 0).x + 4 || h.y > at(0, 15).y)
  }
  run('right', 50)
  return all
}

test('Whoever runs into the Gap at once is too early; whoever goes with the ring comes over', () => {
  for (const late of [0]) assert.ok(rowOf(overTheGap(late).h.y) > 15, 'at once')
  for (const late of [0.3, 0.6, 1]) {
    const { h } = overTheGap(late)
    assert.ok(rowOf(h.y) === 14 && colOf(h.x) >= 37, `${late} seconds later: ${where(h)}`)
  }
})

test('She falls softly, and from the other bank it works as well', () => {
  const { h, run } = begin(22, 14)
  run('right', 200)
  run('', 200)
  assert.ok(rowOf(h.y) > 20 && !h.rewound, where(h))
  const { h: back, use, run: go, thing } = begin(39, 14)
  use()
  assert.ok(go('', 200, () => thing('leaf-gap-3').open === 1))
  assert.ok(go('', 200, () => thing('leaf-gap-1').open === 1))
  assert.equal(rowOf(back.y), 14)
})

// 3, the Shy Door.

test('Her steps shut the Shy Door before her, and three quiet seconds open it again', () => {
  const { h, run, thing } = begin(28, 36)
  const door = thing('shy-door')
  run('right', 200)
  assert.equal(door.shut, 1)
  assert.ok(colOf(h.x) < 36, where(h))
  run('', 60)
  run('', 420)
  assert.equal(door.shut, 0)
})

test('Whoever crawls gets through from both sides, with a load on her head as well', () => {
  for (const [from, to, way] of [
    [30, 40, 'right'],
    [42, 33, 'left'],
  ]) {
    const { h, run, thing } = begin(from, 36)
    run('down+' + way, 1200, () => (way === 'right' ? h.x > at(to, 0).x : h.x < at(to, 0).x))
    assert.equal(colOf(h.x), to, where(h))
    assert.equal(thing('shy-door').shut, 0)
  }
})

test('It never shuts on her, and lets her out on either side', () => {
  const { w, h, run, thing } = begin(30, 36)
  const door = thing('shy-door')
  run('down+right', 1200, () => colOf(h.x) >= 37)
  w.call('bell', h.x, h.y - 20, null, 256)
  run('', 120)
  assert.ok(door.shut < 1)
  run('right', 30)
  run('', 60)
  assert.ok(colOf(h.x) > 37)
  assert.equal(door.shut, 1)
})

// 4, What You Are Standing On.

test('The stump brings down the slab with her on it and the rubble behind it, and the way stays open', () => {
  const { w, h, use, run, on, go, thing } = begin(86, 16)
  assert.ok(!on('slab'))
  go(88)
  use()
  run('right', 30)
  assert.ok(run('', 240, () => on('slab')))
  assert.ok(
    run('', 240, () => rowOf(h.y) === 44 && h.ground),
    where(h),
  )
  run('', 240)
  assert.ok(thing('rubble').fallen && thing('slab').fallen)
  assert.equal(thing('slab').pieces.length, 0)
  w.restore?.(w.found)
  const again = begin(98, 16, { found: [...w.found] })
  again.go(103)
  assert.ok(again.on('slab') && again.thing('rubble').fallen)
})

test('Whoever stands on the other side of the stump stays up', () => {
  const { h, use, run, on } = begin(85, 16)
  use()
  assert.ok(run('', 240, () => on('slab')))
  run('', 240)
  assert.equal(where(h), '85,16')
})

test('From below the first voice of the causeway brings it all down as well, by itself', () => {
  const { h, w, use, run, on } = begin(78, 44)
  use()
  const began = w.time
  assert.ok(run('', 900, () => on('slab')))
  near(w.time - began, 2.5, 1, 'after about three seconds')
  run('', 300)
  assert.equal(rowOf(h.y), 44)
})

// 5, Both at Once.

const withTheStone = () => {
  const all = begin(65, 56)
  const { h, w, run, use, thing } = all
  run('right', 4)
  use()
  assert.ok(w.carried === thing('singing-stone'), 'the stone and not the crate under it')
  run('', 30)
  return { ...all, w, h }
}

test('The stump alone lights one half, and that goes out again', () => {
  const { use, run, on, thing } = begin(57, 56)
  const twin = thing('twin-hall')
  use()
  run('', 200)
  assert.ok(twin.lit[0] > 0 && twin.lit[1] < 0)
  assert.ok(!on('canon'))
})

test('Thrown against the stump, the singing stone rings with it, and the gate opens for good', () => {
  const { h, w, run, on } = withTheStone()
  run('right+jump', 60)
  run('right', 200, () => h.x > at(70, 0).x)
  run('left', 400, () => h.x < at(67, 0).x + 10)
  run('left+use', 1)
  assert.ok(
    run('', 300, () => on('canon')),
    'both at once',
  )
  const again = begin(43, 56, { found: [...w.found] })
  again.run('', 200)
  again.go(37)
  assert.ok(colOf(again.h.x) <= 37)
})

test('Knocking one against the other does it, and setting it down and striking at once', () => {
  const { use, run, on, go } = withTheStone()
  go(58)
  use()
  assert.ok(run('', 300, () => on('canon')))
  const other = withTheStone()
  other.go(58)
  other.run('down+use', 2)
  other.run('', 3)
  assert.ok(!other.w.carried)
  other.use()
  assert.ok(other.run('', 300, () => other.on('canon')))
})

test('Set down against the stump it knocks on it, also from a step too far away for her to strike', () => {
  const { h, w, use, run, on } = withTheStone()
  run('left', 400, () => h.x < at(59, 0).x + 14)
  run('', 20)
  use()
  assert.ok(!w.carried, 'it was laid and not struck')
  assert.ok(run('', 300, () => on('canon')))
})

test('Too far apart in time both go out, and the line between them says how close it was', () => {
  const { use, run, on, go, thing } = withTheStone()
  const twin = thing('twin-hall')
  go(60)
  run('down+use', 2)
  run('', 70)
  go(58)
  use()
  run('', 200)
  assert.ok(!on('canon'))
  assert.ok(twin.close > 0 && twin.eased > 0)
})

test('Left behind in the worst place the singing stone is back on its crate when she comes again', () => {
  const { h, w, run, thing, go } = withTheStone()
  const stone = thing('singing-stone')
  go(50)
  run('left+use', 1)
  run('', 200)
  Object.assign(h, { ...at(8, 16), ground: null })
  run('', 400)
  assert.ok(!w.carried)
  Object.assign(h, { ...at(64, 55), ground: null })
  run('', 100)
  near(stone.x, stone.homeX, 6, 'home')
  near(stone.y, thing('crate-hall').y - 16, 4, 'on the crate')
})

test('Thrown against the shut gate the singing stone rolls out again to where she can take it up', () => {
  for (const from of [47, 45, 43]) {
    const { h, w, run, thing, go } = withTheStone()
    const stone = thing('singing-stone')
    go(from)
    run('left+use', 3)
    run('', 360)
    run(stone.x < h.x ? 'left' : 'right', 200, () => Math.abs(h.x - stone.x) < 6)
    run('', 20)
    run('use', 4)
    assert.ok(w.carried === stone, `thrown from ${from} it lies at ${colOf(stone.x)}`)
  }
})

test('From the end of the chain a leap carries her on to both banks', () => {
  for (const [way, col] of [
    ['left', 88],
    ['right', 96],
  ]) {
    const { h, run, go } = begin(91, 44, { found: ['on:mines/slab'] })
    go(92)
    h.x = at(92, 0).x - 8
    run('jump+up', 30)
    run('up', 900)
    run('', 20)
    assert.ok(h.hold, 'she hangs there and waits')
    run(way + '+jump', 60)
    run('', 60)
    assert.ok(h.ground && h.y <= at(col, 16).y, `${way}: she came to ${colOf(h.x)}`)
  }
})

test('The leaves of the hoist forgive a short run and a long one', () => {
  const rows = [41, 38, 35, 32, 29, 26, 23, 20, 17]
  const { h, run } = begin(66, 44, { found: ['on:mines/heart'] })
  for (const [n, row] of rows.slice(0, -1).entries())
    for (const steps of [2, 12, 22]) {
      const [col, way] = n % 2 ? [73, 'left'] : [66, 'right']
      Object.assign(h, { ...at(col, row), vx: 0, vy: 0, ground: null })
      run('', 20)
      run(way, steps)
      run(way + '+jump', 60)
      run('', 40)
      near(h.y, at(0, rows[n + 1]).y, 4, `from row ${row} after ${steps} steps`)
    }
})

// 6, One Too Many.

const lampRoom = (more) => {
  const all = begin(75, 14, more)
  all.beetle = all.thing('lamp-beetle')
  all.una = all.thing('una')
  all.needle = all.stone('high', 76, 14)
  return all
}
/** Strikes the needle and runs to the lamp that went dark. */
const chase = (all) => {
  const { h, w, run, use, beetle } = all
  all.go(75)
  use()
  assert.ok(w.time - all.needle.rang < 0.1, 'the needle rings')
  assert.ok(run('left', 400, () => h.x < beetle.x + 6))
  assert.ok(
    run('', 240, () => w.time < beetle.dark),
    'the beetle holds its breath',
  )
}

test('At the ring of the needle all lamps flare and one goes dark; caught, it goes to Una for her fork', () => {
  const all = lampRoom()
  const { w, h, land, run, use, beetle, una, go } = all
  chase(all)
  use()
  assert.ok(w.carried === beetle)
  run('', 400)
  assert.ok(w.time > beetle.dark, 'on her head it shines again')
  const lamps = land.things.filter((it) => it.name.startsWith('great-lamp-'))
  assert.equal(lamps.filter((it) => it.flared > 0).length, 9)
  go(colOf(una.x) + 1)
  use()
  assert.ok(w.carried === null)
  for (let n = 0; n < 6 && !w.found.has('item:fork'); n++) {
    run('', 300)
    use()
  }
  assert.ok(w.found.has('item:fork'))
  assert.ok(beetle.gone)
  assert.ok(h.y > 0)
})

test('Lit it nips and is on the free hook, and a lamp only swings', () => {
  const all = lampRoom()
  const { w, h, run, use, beetle, thing } = all
  run('left', 400, () => h.x < beetle.x + 2)
  run('', 10)
  use()
  assert.ok(w.carried === null)
  run('', 120)
  assert.equal(beetle.hook, 3)
  assert.equal(beetle.x, thing('great-lamp-2').x + 16)
  Object.assign(h, { x: thing('great-lamp-4').x, vx: 0 })
  run('', 10)
  use()
  assert.ok(w.carried === null)
  assert.ok(w.time - thing('great-lamp-4').reached < 0.1)
})

test('Too late: it shines again, waits until she is some way off, and then hangs on the other hook', () => {
  const all = lampRoom()
  const { w, h, run, beetle } = all
  chase(all)
  run('', 500)
  assert.ok(w.time > beetle.dark)
  assert.equal(beetle.hook, 6, 'not before her eyes')
  run('right', 400, () => h.x > beetle.x + 150)
  run('', 90)
  assert.equal(beetle.hook, 3)
  chase(all)
  all.use()
  assert.ok(w.carried === beetle)
})

test('Set down, thrown away or left behind the beetle is back at the beam', () => {
  const all = lampRoom()
  const { w, h, run, use, beetle } = all
  chase(all)
  use()
  run('down+use', 3)
  run('', 900)
  assert.ok(w.carried === null)
  assert.ok(Math.abs(beetle.y - (all.una.y - 36)) < 2, 'it hangs again: ' + where(beetle))
  chase(all)
  use()
  run('right', 160)
  use()
  run('', 1200)
  assert.ok(Math.abs(beetle.y - (all.una.y - 36)) < 2, 'it hangs again: ' + where(beetle))
  chase(all)
  use()
  // Off to the first room with it, and there put down.
  run('left', 900, () => h.x < at(24, 0).x)
  use()
  Object.assign(h, { ...at(140, 14) })
  run('', 400)
  Object.assign(h, { ...at(75, 14) })
  run('', 120)
  assert.ok(Math.abs(beetle.y - (all.una.y - 36)) < 2, 'it is home: ' + where(beetle))
})

test('She keeps it: after loading it is on the desk, and the fork can still be asked for', () => {
  const { w, run, use, thing, go } = lampRoom({
    found: ['mines/una/has/lamp-beetle', 'rest:mines/una/has/lamp-beetle=mines:lamp-beetle'],
  })
  assert.ok(!thing('lamp-beetle'))
  const una = thing('una')
  assert.ok(thing('forty-one').kind.there(thing('forty-one'), w))
  run('', 2700)
  go(colOf(una.x) + 1)
  for (let n = 0; n < 6 && !w.found.has('item:fork'); n++) {
    use()
    run('', 300)
  }
  assert.ok(w.found.has('item:fork'))
})

// 7, Behind You.

/** At one of the three stations, with the cart waiting there. */
const station = { shaft: [102, 16], points: [142, 36], watch: [140, 14] }
const atThe = (name, more) => {
  const all = begin(...station[name], more)
  const { h, run, use, thing, land } = all
  all.cart = thing('cart')
  all.lies = () => land.kept.points
  all.near = () =>
    Object.keys(station).find((one) => {
      const { x, y } = at(...station[one])
      return Math.abs(h.x - x) < 60 && Math.abs(h.y - y) < 24
    })
  /** Rides to the other end, and rings after so many steps on the way. */
  all.ride = (rings = [], keys = '') => {
    use()
    assert.ok(
      run('', 90, () => h.ride?.phase === 'go'),
      'she is in it',
    )
    let n = 0
    for (; h.ride && n < 1500; n++) run(keys + (rings.includes(n) ? '+use' : ''), 1)
    assert.ok(!h.ride, 'it arrives')
    run('', 6)
    return all.near()
  }
  /** Goes to the middle of a station, where the cart is. */
  all.back = (name) => {
    Object.assign(h, { ...at(...station[name]), vx: 0, vy: 0 })
    run('', 6)
  }
  return all
}

test('Her bell is always behind her: rung anywhere before the fork it turns the points for the next ride', () => {
  for (const keys of ['', 'right'])
    for (const n of [0, 6, 20, 45, 80, 110]) {
      const all = atThe('shaft')
      assert.equal(all.ride([n], keys), 'points', `${keys} rung after ${n}`)
      all.run('', 300)
      assert.equal(all.lies(), 1, `${keys} rung after ${n}`)
    }
})

test('Rung once and gone back in silence, the next ride goes up to the Night Watch, and from there home', () => {
  const { w, land, run, ride, back, lies, cart } = atThe('shaft')
  assert.equal(ride([60]), 'points')
  run('', 300)
  assert.equal(lies(), 1)
  back('points')
  assert.equal(ride(), 'shaft')
  back('shaft')
  assert.equal(ride(), 'watch')
  assert.equal(cart.on, 1)
  back('watch')
  assert.equal(ride([10]), 'shaft')
  run('', 400)
  assert.equal(lies(), 0, 'on the way back a bell turns them as well')
  back('shaft')
  assert.equal(ride(), 'points')
  assert.ok(w.on(land, 'heart') === false)
})

test('Two rings undo each other, and the arm shows it a moment after the points', () => {
  const { w, land, run, ride, lies, thing } = atThe('shaft')
  assert.equal(ride([20, 90]), 'points')
  run('', 500)
  assert.equal(lies(), 0)
  assert.ok(land.state.turned > 0)
  assert.ok(thing('arm-points') && w.time > land.state.turned)
})

test('Whoever turns round before the fork and waits for her bell is up there at once', () => {
  const { h, run, use, cart, near, lies } = atThe('shaft')
  use()
  run('', 60, () => h.ride)
  run('', 60, () => h.ride.phase === 'go')
  run('use', 2)
  // Pumping back and forth in front of the points until the ring has come by.
  for (let n = 0; n < 40 && !lies(); n++) {
    run('right', 200, () => cart.s > 200)
    run('left', 200, () => cart.s < 140)
  }
  run('right', 1500, () => !h.ride)
  assert.equal(near(), 'watch')
})

test('From every station the cart comes when it is called, from wherever it is', () => {
  for (const from of Object.keys(station))
    for (const to of Object.keys(station)) {
      if (from === to) continue
      const all = atThe(from)
      const { cart, run, use, back } = all
      // First it is fetched here, and then from there.
      if (from !== 'shaft') {
        use()
        run(
          '',
          1500,
          () =>
            cart.bound === null && cart.next === null && Math.abs(cart.x - at(...station[from]).x) < 4,
        )
      }
      back(to)
      use()
      run('', 60)
      assert.ok(cart.bound !== null || cart.next !== null, `${from} to ${to}: it has heard her`)
      run('', 1500, () => cart.bound === null && cart.next === null)
      const { x, y } = at(...station[to])
      assert.ok(
        Math.abs(cart.x - x) < 10 && Math.abs(cart.y - y) < 10,
        `${from} to ${to}: ${where(cart)}`,
      )
    }
})

test('Let go on the way it rolls on, and loaded in the middle of it the points lie as they lay', () => {
  const one = atThe('shaft', { kept: { points: 1 } })
  one.use()
  one.run('', 60, () => one.h.ride)
  one.run('', 100)
  one.run('jump', 2)
  assert.ok(!one.h.ride)
  one.run('', 1500)
  assert.ok(one.cart.bound === null && one.cart.trip === null)
  assert.equal(where(one.cart), '140,14')
  const two = atThe('shaft', { kept: { points: 1 } })
  assert.equal(two.ride(), 'watch')
  // Wound back on the way she stands where she got in, or arrives.
  const three = atThe('points', { kept: { points: 1 } })
  three.use()
  assert.ok(
    three.run('', 1500, () => three.cart.bound === null && Math.abs(three.cart.x - at(142, 0).x) < 4),
  )
  assert.equal(three.ride(), 'shaft')
})

// 8, Out of Bed.

const atTheBed = (col = 26, more) => {
  const all = begin(col, 74, more)
  const { h, w, land, run, thing } = all
  all.one = thing('old-one')
  all.hatch = () => w.on(land, 'hatch')
  all.nose = () => colOf(all.one.x + 112 * all.one.way)
  all.ends = () => [colOf(all.one.x - 112), colOf(all.one.x + 112)]
  /** Crawls to a column. */
  all.crawl = (to) => {
    const way = at(to, 0).x > h.x ? 'right' : 'left'
    run('down', 30)
    const there = () => (way === 'left' ? h.x <= at(to, 0).x : h.x >= at(to, 0).x)
    assert.ok(run('down+' + way, 1200, there), 'crawling to ' + to + ' she is at ' + where(h))
  }
  return all
}
const leap = ({ run }) => {
  run('jump', 2)
  run('', 90)
}

test('One leap at the dip calls it out of bed, it takes her on its back, and over it she comes to the hatch', () => {
  const all = atTheBed()
  const { h, w, run, use, one, hatch, crawl, ends } = all
  assert.deepEqual(ends(), [4, 18])
  assert.equal(hatch(), false)
  leap(all)
  assert.ok(run('', 900, () => one.mood === 'waits'))
  assert.ok(h.ground === one, 'she is on it')
  assert.ok(ends()[0] >= 13 && hatch(), 'and its bed is empty: ' + ends())
  assert.ok(at(0, 75).y - h.y > 16, 'on its head, not before it')
  crawl(10)
  assert.ok(h.ground !== one && one.mood === 'waits', 'it has not felt her go')
  use('down')
  assert.ok(run('', 60, () => h.ride))
  run('', 200)
  assert.ok(w.found.has('on:mines/hatch'), 'from now on for good')
  run('', 1200)
  assert.deepEqual(ends(), [12, 26])
})

test('Where there is no room over its back it waits a step before her until she sits down', () => {
  const all = atTheBed(34)
  const { h, w, run, one, nose } = all
  w.call('land', at(35, 0).x, at(0, 74).y, null, 400)
  run('', 1000)
  assert.ok(h.ground !== one)
  const waiting = one.x
  run('', 200)
  assert.equal(one.x, waiting)
  assert.ok(Math.abs(nose() - colOf(h.x)) <= 2, `it lies at ${nose()}, she is at ${where(h)}`)
  run('down', 200)
  assert.ok(h.ground === one, 'now it has her')
})

test('A noise at the empty bed brings it home, and whoever sat there rides on it', () => {
  const all = atTheBed()
  const { h, run, one, hatch, crawl } = all
  leap(all)
  run('', 900, () => one.mood === 'waits')
  crawl(10)
  run('', 30)
  leap(all)
  assert.ok(run('down', 200, () => one.mood !== 'waits'))
  assert.ok(run('down', 1500, () => one.mood === 'waits'))
  assert.equal(hatch(), false)
  assert.ok(h.y < at(0, 74).y, 'she is on its back: ' + where(h))
  run('down', 2000)
  assert.equal(one.mood, 'asleep')
  assert.equal(colOf(one.x), 11)
})

test('Left alone it goes home after eight seconds, and a new noise at any time replaces the old one', () => {
  const all = atTheBed(30)
  const { w, run, one, ends, h } = all
  Object.assign(h, { ...at(100, 74) })
  w.call('land', at(40, 0).x, at(0, 74).y, null, 400)
  run('', 400, () => one.mood === 'goes')
  run('', 100)
  w.call('land', at(30, 0).x, at(0, 74).y, null, 400)
  assert.ok(run('', 1200, () => one.mood === 'waits'))
  assert.ok(ends()[1] < 36, 'the second one counts: ' + ends())
  const began = w.time
  assert.ok(run('', 1200, () => one.mood === 'home'))
  near(w.time - began, 8, 0.1, 'it waits')
  assert.ok(run('', 1200, () => one.mood === 'asleep'))
  assert.deepEqual(ends(), [4, 18])
})

test('Her steps on the gallery lead it along under her, and it does not leave its way', () => {
  const all = begin(50, 68)
  const { h, w, run, thing } = all
  const one = thing('old-one')
  w.call('land', at(50, 0).x, at(0, 74).y, null, 600)
  run('', 1000)
  const first = one.x
  for (let n = 0; n < 6; n++) {
    run('right', 40)
    run('', 130)
  }
  assert.ok(one.x > first + 200, 'it is at ' + where(one))
  Object.assign(h, { ...at(114, 74) })
  for (let n = 0; n < 40; n++) {
    w.call('land', at(118, 0).x, at(0, 74).y, null, 900)
    run('', 120)
  }
  assert.ok(one.x + 112 <= at(119, 0).x + 8)
})

test('From below the bucket always comes, and afterwards the hatch is free for good', () => {
  // The land below is not here: she stands in its rock for a step and is then taken out of it.
  const below = () => {
    const all = atTheBed(26)
    const skip = all.thing('skip')
    skip.s = skip.line.length
    Object.assign(all.h, { x: 6736, y: 3000 })
    return { ...all, skip }
  }
  const { w, run, skip } = below()
  run()
  assert.ok(w.on(null, 'mines/hatch'))
  const post = skip.parts.find((it) => it.which === 1)
  assert.equal(post.kind.prompt(post, w), 'Climb in')
  const called = below()
  called.skip.bound = 0
  called.run('', 1500)
  assert.ok(called.one.freed)
  const later = atTheBed(30, { found: ['mines/old-one', 'on:mines/hatch'] })
  assert.deepEqual(later.ends(), [12, 26])
  assert.ok(later.hatch() && called.ends())
})

test('Its back has a height between two pixels as well', () => {
  const { thing, w } = begin(26, 74)
  const it = thing('old-one')
  for (const by of [-90.4, -0.5, 0.2, 77.7])
    assert.ok(Number.isFinite(it.kind.floor(it, it.x + by, w)), `${by} from its middle`)
})
