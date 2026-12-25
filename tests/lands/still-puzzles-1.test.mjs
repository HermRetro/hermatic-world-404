import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/still/index.js'
import { people } from '../../src/lands/still/texts.js'

// Puzzles 1 to 6 of the design, played with keys. Columns and rows of the land; a row is that of a floor.
const X = (col) => def.at[0] + 16 * col
const Y = (row) => def.at[1] + 16 * row
const start = (col, row, t, more = {}) => {
  const { kept, ...rest } = more
  return open('still', { x: X(col), y: Y(row), kept: { t, ...kept }, ...rest })
}
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => (y - def.at[1]) / 16
const where = ({ h, land }) =>
  `${colOf(h.x).toFixed(2)},${rowOf(h.y).toFixed(2)} at ${land.kept.t.toFixed(2)}`
/** Sits until T is so low. */
const sitTo = (world, t, most = 6000) => {
  world.run('', 40)
  return world.run('down', most, () => world.land.kept.t <= t)
}
/** Goes to a column. */
const goTo = ({ h, run }, col, most = 600) => {
  const way = colOf(h.x) < col ? 'right' : 'left'
  return run(way, most, () => (way === 'right' ? colOf(h.x) >= col : colOf(h.x) <= col))
}
/** Goes to and fro until T has come so far. */
const pace = ({ land, run }, t, step = 12) => {
  for (let n = 0; n < 400 && land.kept.t < t; n++) run(n % 2 ? 'left' : 'right', step)
  run('', 10)
}
/** Steps to a column with small taps, until she stands right on it. `at` says in which column she is. */
const nudge = ({ h, run }, col, at = () => colOf(h.x)) => {
  for (let n = 0; n < 200 && Math.abs(at() - col) > 0.06; n++) {
    run(at() < col ? 'right' : 'left', 2)
    run('', 6)
  }
}
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, a + ' is not ' + b)
const sheet = 'page:still-column-four'

// ---- Otis and column four

/** In the pit, on the mountain. */
const onTheMountain = (more) => {
  const world = start(33, 74, 30, more)
  world.run('right+jump', 60, () => colOf(world.h.x) > 37.5)
  world.run('', 80)
  assert.equal(world.h.ground?.name, 'mountain', where(world))
  return world
}

test('Rising on the mountain she runs into his slippers, and he says so', () => {
  for (const col of [36, 37.5, 39]) {
    const world = onTheMountain()
    const { h, w, land, run, thing } = world
    goTo(world, col)
    assert.equal(sitTo(world, 5, 3000), false)
    assert.ok(land.kept.t > 12.6 && land.kept.t < 13.4, where(world))
    assert.ok(Math.abs(h.y - 20 - thing('otis').y) < 5)
    assert.equal(w.line?.text, people.otis.stairs)
    assert.equal(w.target(h), null)
    // She gets up, walks about and goes down again: nothing holds her.
    run('', 20)
    assert.equal(sitTo(world, 5, 400), false)
    pace(world, 16)
    assert.ok(land.kept.t >= 16)
  }
})

test('Given column four he makes room, hands over the slip, and lives by the fire from then on', () => {
  const world = onTheMountain({ found: [sheet] })
  const { h, w, land, run, thing } = world
  assert.equal(sitTo(world, 5, 3000), false)
  run('', 20)
  assert.equal(w.target(h)?.label, 'Give')
  run('use', 1)
  assert.ok(w.on(land, 'sheet'))
  run('', 1500, () => w.paper)
  assert.equal(w.paper?.id, 'page:still-steward')
  assert.ok(w.found.has('page:still-steward'))
  run('', 5)
  run('use', 1)
  assert.equal(w.paper, null)
  const old = thing('otis')
  assert.ok(old.aside && Math.abs(old.x - h.x) > 40)
  assert.ok(sitTo(world, 5, 3000), where(world))
  w.restore([...w.found], { still: { t: 30 } })
  assert.equal(w.lands.get('still').state.fireside, true)
})

test('She reaches him from the edge of a hole as he comes past, and he steps out beside her', () => {
  for (const col of [34.4, 40.6]) {
    const world = start(col < 37 ? 33 : 42, 56, 29, { found: [sheet] })
    const { h, w, land, run } = world
    nudge(world, col)
    let label = null
    for (let n = 0; n < 900 && !label; n++) {
      run(n % 12 < 6 ? 'left' : 'right', 1)
      label = w.target(h)?.label === 'Give' ? 'Give' : null
    }
    assert.equal(label, 'Give', where(world))
    run('use', 1)
    assert.ok(w.on(land, 'sheet'))
    run('', 1500, () => w.paper)
    assert.equal(w.paper?.id, 'page:still-steward')
  }
})

// ---- in the belfry, whose own columns are counted from its left edge

const X0 = 24 / 2
const inside = ({ h, thing }) => (h.x - thing('belfry').x) / 16 + X0
const until = (world, keys, there, most = 400) => world.run(keys, most, there)
/** From the edge of the Lip into the belfry as it comes by. */
const boardAtLip = (world) => {
  const { h, w, run, land } = world
  pace(world, 23.4, 10)
  run('left', 300, () => colOf(h.x) < 118.6)
  run('left+jump', 6)
  run('left', 60, () => w.footing(h) && colOf(h.x) < 115.5)
  assert.equal(h.ground?.name, 'belfry', where(world))
  assert.ok(land.kept.t < 24.6)
}
/** Over the hole in its floor to the bell, and back to the crank. */
const toBell = (world) => {
  const { run } = world
  until(world, 'left', () => inside(world) < 14.5)
  run('left+jump', 40)
  until(world, 'left', () => inside(world) < 4.4)
  nudge(world, 4.1, () => inside(world))
}
const toCrank = (world) => {
  const { h, w, run } = world
  until(world, 'right', () => inside(world) > 8.5)
  run('right+jump', 40)
  until(world, 'right', () => w.footing(h) && inside(world) > 17.6)
  run('', 15)
}
const press = (world, label) => {
  assert.equal(world.w.target(world.h)?.label, label, where(world))
  world.run('use', 1)
}
/** The game closed and opened again: the same finds, the same memory. */
const again = ({ w, h, land }, more = {}) =>
  open('still', {
    x: h.x,
    y: h.y,
    found: [...w.found],
    kept: { ...JSON.parse(JSON.stringify(land.kept)), ...more },
  })

// ---- 1, the way up

test('1: What brought her down takes her up, and the stone over the arch is whole again', () => {
  const world = start(121, 66, 37)
  const { h, w, land, run, thing } = world
  const stone = thing('please-sit')
  run('left+jump', 50)
  until(world, 'left', () => h.ground?.name === 'belfry' && inside(world) < 20)
  assert.equal(h.ground?.name, 'belfry', where(world))
  // Up, out too late, down again on foot, and once more.
  assert.ok(sitTo(world, 30))
  pace(world, 36)
  assert.equal(w.kept(stone), false)
  assert.ok(sitTo(world, 24))
  until(world, 'right', () => inside(world) > 23.4)
  run('right+jump', 6)
  until(world, 'right', () => w.footing(h) && colOf(h.x) > 119)
  run('', 5)
  assert.ok(w.kept(stone), where(world))
  assert.ok(w.kept(again(world).thing('please-sit')) || again(world).w.found.has(stone.name))
  assert.ok(land.kept.t < 26)
})

// ---- 2, the wall closes

test('2: Shut in and quick on the stairs she reaches the belfry, and the lamps stay on', () => {
  const world = start(43.4, 66, 40)
  const { h, w, land, run } = world
  assert.equal(w.on(land, 'lived-in'), false)
  assert.ok(sitTo(world, 12))
  assert.ok(w.on(land, 'lived-in'))
  pace(world, 20)
  assert.equal(w.on(land, 'lived-in'), false, 'too slow, and it is a ruin again')
  assert.equal(w.on(land, 'stairs'), false)
  goTo(world, 43.9)
  nudge(world, 43.9)
  assert.ok(sitTo(world, 0))
  for (let n = 0; n < 20 && rowOf(h.y) > 24.5; n++) {
    run('jump', 24)
    run('', 80, () => h.ground)
  }
  run('', 5)
  assert.ok(w.on(land, 'stairs'), where(world))
  const later = again(world, { t: 38 })
  later.run('', 3)
  assert.ok(later.w.on(later.land, 'lived-in'))
})

test('2: Who comes into the belfry another way has not taken the stairs', () => {
  const world = start(121, 34, 22.3)
  boardAtLip(world)
  assert.ok(sitTo(world, 2))
  assert.equal(world.w.on(world.land, 'stairs'), false)
})

// ---- 3, stones for stairs

const upTheStones = (world, first) => {
  const { h, w, run, thing } = world
  const hop = (x) => {
    for (let n = 0; n < 160; n++) {
      const d = x() - h.x
      const way = Math.abs(d) > 5 ? (d > 0 ? 'right' : 'left') : ''
      run([way, n < 46 ? 'jump' : ''].filter(Boolean).join('+'), 1)
      if (n > 10 && w.footing(h)) return
    }
  }
  run('', 5)
  for (let j = first; j < 9; j++) {
    const it = thing('stone-' + j)
    hop(() => it.x)
    if (h.ground !== it) return hop
    run('right', 30, () => h.x > it.x + 14)
  }
  return hop
}

test('3: Up the stones, carried by the last one, to the best seat of the valley', () => {
  const world = start(57.6, 67, 21)
  const { h, w, land, thing } = world
  const hop = upTheStones(world, 2)
  assert.equal(h.ground?.name, 'stone-8', where(world))
  // It has sunk too far. Who hurries on falls, who sits is lifted.
  assert.ok(sitTo(world, 22))
  hop(() => X(89.5))
  assert.ok(Math.abs(rowOf(h.y) - 53) < 0.1, where(world))
  const before = land.kept.t
  assert.equal(w.kept(thing('deckchair')), false)
  world.run('down', 240)
  assert.ok(w.on(land, 'needle'))
  assert.ok(before - land.kept.t > 8, 'as good as a chair: ' + land.kept.t)
})

test('3: Too early the stones are too high, too late they lie in the road', () => {
  for (const t of [17.5, 30]) {
    const world = start(57.6, 67, t)
    upTheStones(world, 2)
    assert.ok(rowOf(world.h.y) > 57, t + ': ' + where(world))
    assert.equal(world.w.on(world.land, 'needle'), false)
    // Nothing is lost: she sits down and has it before her again.
    assert.ok(sitTo(world, 12) || world.land.state.stuck, where(world))
  }
})

// ---- 4, her own bell

/** The chain of the clockwork, which hangs down into the shaft. */
const chain = ({ w, land }) =>
  w.add(land, {
    kind: { rope: (it) => [it.x, it.y - it.h, it.y] },
    id: 'chain',
    x: X(140.5),
    y: Y(32),
    w: 6,
    h: 572,
  })
const climbToEar = (world) => {
  const { h, run } = world
  until(world, 'right', () => colOf(h.x) > 139)
  run('', 20)
  until(world, 'left', () => colOf(h.x) < 139)
  run('right+jump+up', 60, () => h.hold)
  assert.equal(h.hold?.kind, 'rope', where(world))
  run('up', 900, () => rowOf(h.y) <= 10.6)
}
const ringAt = (t) => {
  const world = start(121, 34, 22.3)
  chain(world)
  boardAtLip(world)
  toBell(world)
  assert.ok(sitTo(world, t))
  world.run('', 20)
  press(world, 'Ring')
  return world
}
const outAtLip = (world) => {
  const { h, w, run, land } = world
  toCrank(world)
  press(world, 'Turn')
  run('use', 900, () => land.kept.t > 23.9)
  until(world, 'right', () => inside(world) > 23.5)
  run('right+jump', 6)
  until(world, 'right', () => w.footing(h) && colOf(h.x) > 119)
  assert.ok(Math.abs(rowOf(h.y) - 34) < 1.2, where(world))
}

test('4: The ring she sent ahead opens the ear, she comes in, and draws the bolt for good', () => {
  const world = ringAt(16)
  const { h, w, land, run } = world
  outAtLip(world)
  assert.equal(w.on(land, 'ear'), false)
  climbToEar(world)
  run('left+jump', 24)
  until(world, 'left', () => w.footing(h))
  for (let n = 0; n < 200 && !w.on(land, 'ear'); n++) run(n % 2 ? 'right' : 'left', 6)
  assert.ok(w.on(land, 'ear'), where(world))
  until(world, 'left', () => colOf(h.x) < 135)
  assert.ok(colOf(h.x) < 135.1, where(world))
  // The ring passes and the door shuts behind her.
  pace(world, land.kept.t + 5)
  assert.equal(w.on(land, 'ear'), false)
  nudge(world, 135.7)
  press(world, 'Open')
  assert.ok(w.on(land, 'ear'))
  const later = again(world, { t: 5, rung: -99 })
  later.run('', 5)
  assert.ok(later.w.on(later.land, 'ear'))
})

test('4: It is deaf to knocking, and to a ring that has come and gone until she winds it back', () => {
  const world = start(137.6, 11, 25)
  const { w, land, run } = world
  run('', 10)
  press(world, 'Knock')
  run('', 60)
  assert.equal(w.on(land, 'ear'), false)
  const late = start(125, 34, 39, { kept: { rung: 14 } })
  assert.equal(late.w.on(late.land, 'ear'), false)
  let heard = false
  late.run('', 20)
  late.run('down', 2000, () => (heard ||= late.w.on(late.land, 'ear')))
  assert.ok(heard)
  assert.ok(late.land.kept.t > 27 && late.land.kept.t < 32)
})

test('4: Before its moment the bell is not rung yet, after it it rings again, fallen it says tock', () => {
  const world = ringAt(18)
  const { land, run, w } = world
  const heard = []
  const call = w.call
  w.call = (name, ...rest) => (heard.push(name), call(name, ...rest))
  assert.ok(sitTo(world, 15))
  assert.deepEqual(
    heard.filter((name) => name === 'bell'),
    [],
  )
  run('left', 30)
  pace(world, 19)
  assert.deepEqual(
    heard.filter((name) => name === 'bell'),
    ['bell'],
  )
  const { rung } = land.kept
  toCrank(world)
  run('use', 1)
  run('use', 2000, () => land.kept.t > 31.5)
  assert.ok(land.kept.t > 31, where(world))
  toBell(world)
  press(world, 'Ring')
  assert.equal(land.kept.rung, rung, 'nothing goes out from it any more')
})

// ---- 5, page four

test('5: Sitting back in the belfry and out over the rafter she meets the sheet on the roof', () => {
  const world = start(121, 34, 22.3)
  const { h, w, run, land } = world
  boardAtLip(world)
  toBell(world)
  assert.ok(sitTo(world, 16))
  for (const keys of ['right+jump:40', ':30', 'left+jump:10', 'jump:30', ':30']) {
    const [held, steps] = keys.split(':')
    run(held, +steps)
  }
  until(world, 'right', () => inside(world) > 7.8, 40)
  run('', 12)
  until(world, 'right+jump', () => inside(world) > 9.4, 60)
  run('', 50)
  assert.equal(h.ground?.name, 'rafter', where(world))
  let high = 99
  run('right+jump', 90, () => {
    const over = (h.y - world.thing('belfry').y) / 16 + 13
    high = Math.min(high, over)
    return over < 0.1 && over > high && w.footing(h)
  })
  assert.ok(inside(world) > 14 && w.footing(h), where(world))
  for (let n = 0; n < 120 && !w.paper; n++) {
    const way = inside(world) > 17 ? 'left' : inside(world) < 14.6 ? 'right' : n % 2 ? 'left' : 'right'
    run(way + '+jump', 24)
  }
  assert.equal(w.paper?.id, sheet, where(world))
  assert.ok(land.kept.t > 17 && land.kept.t < 21, 'at ' + land.kept.t)
  const later = again(world)
  later.run('', 5)
  assert.ok(later.w.found.has(sheet))
})

test('5: Under the ceiling the sheet is out of reach, and in the save it is hers only once', () => {
  const world = start(121, 34, 30)
  world.run('left+jump', 60)
  assert.equal(world.w.found.has(sheet), false)
  const { thing } = world
  assert.equal(Math.round(rowOf(thing('loose-sheet').y)), 8)
  const owner = start(121, 34, 30, { found: [sheet] })
  owner.run('', 5)
  assert.equal(owner.w.paper, null)
})

// ---- 6, the underside

const underHatch = (t = 32.4, more) => {
  const world = start(98.5, 66, t, more)
  world.run('', 10)
  return world
}

test('6: On her head it stands still, and a hatch is above her', () => {
  const world = underHatch()
  const { h, w, land, run, thing } = world
  assert.equal(w.target(h), null, 'too high yet')
  pace(world, 36, 8)
  assert.ok(land.kept.t < 34.6, where(world))
  assert.equal(land.state.stuck?.it.name, 'belfry')
  goTo(world, 98.5)
  press(world, 'Open')
  run('', 120)
  const it = thing('still-2')
  assert.equal(rowOf(it.y), 66)
  // She sits, it lifts itself off her, and the square comes to her.
  run('down', 700, () => it.trusts)
  assert.ok(it.trusts, it.mode)
  run('', 200)
  assert.ok(w.found.has('square:still-2'))
})

test('6: Let down over the open hatch the belfry comes to rest, and the square is there again', () => {
  const world = underHatch(33.6)
  const { w, h, land, run, thing } = world
  press(world, 'Open')
  run('', 5)
  run('right+down', 5)
  goTo(world, 92, 900)
  goTo(world, 121, 900)
  pace(world, 39.9)
  assert.ok(land.kept.t > 39.8, where(world))
  assert.equal(land.state.stuck, null)
  const it = thing('still-2')
  const later = again(world)
  later.run('', 30)
  assert.ok(w.on(later.land, 'hatch') || later.w.on(later.land, 'hatch'))
  assert.ok(Math.abs(later.thing('still-2').x - it.x) < 20)
  assert.ok(sitTo(later, 30))
  assert.equal(later.w.found.has('square:still-2'), false)
  later.run('left', 900, () => colOf(later.h.x) < 101)
  later.run('down', 900, () => later.thing('still-2').trusts)
  assert.ok(later.thing('still-2').trusts, where(later))
  assert.ok(h)
})

// ---- the square of the Grandfather

test('It rolls by her time, comes to her, and with it the Grandfather can be set', () => {
  const world = start(102, 66, 25)
  const { h, w, land, run, thing } = world
  const it = thing('still-1')
  run('', 10)
  assert.ok(Math.abs(colOf(it.x) - 95.5) < 0.1)
  run('down', 900, () => it.trusts)
  assert.ok(it.trusts, it.mode)
  run('', 60)
  until(world, 'right', () => colOf(h.x) > 126, 900)
  run('', 400, () => w.found.has('home:still-1'))
  assert.ok(w.found.has('home:still-1'), where(world))
  run('', 60)
  press(world, 'Set')
  const { t } = land.kept
  run('up', 1)
  run('', 200)
  near(land.kept.t, Math.ceil(t / 5 + 0.001) * 5)
  run('down', 1)
  run('', 200)
  run('down', 1)
  run('', 200)
  near(land.kept.t, Math.ceil(t / 5 + 0.001) * 5 - 10)
  for (let n = 0; n < 9; n++) {
    run('down', 1)
    run('', 100)
  }
  near(land.kept.t, 0)
  run('left', 20)
  assert.equal(h.hold, null)
})

test('Left alone it rolls into the gap of the belfry and holds up nothing', () => {
  const world = start(121, 66, 30)
  const { land, thing } = world
  pace(world, 39.9)
  assert.ok(land.kept.t > 39.8)
  assert.ok(Math.abs(colOf(thing('still-1').x) - 104.5) < 0.1)
  assert.equal(world.w.target(world.h)?.label === 'Set', false)
})
