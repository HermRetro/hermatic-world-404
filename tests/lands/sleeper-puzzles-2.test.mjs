import assert from 'node:assert/strict'
import test from 'node:test'
import { carriage, music, passing } from '../../src/lands/sleeper/sound.js'
import { open } from '../helpers/land.mjs'
import { allMeet, meet } from '../../src/lands/sleeper/fits.js'
import { around, go, hookOf, leftOf, lineOf, printed, wide } from '../../src/lands/sleeper/line.js'

const [left, top] = [6960, -2236]
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const colOf = ({ x }) => (x - left) / 16

/** She stands in a column on the floor of a row. */
const stand = (col, row, more = {}) => open('sleeper', { ...place(col, row), ...more })

/** Walks to a world x and stops there. */
function walk({ h, run }, x, most = 900) {
  const keys = x > h.x ? 'right' : 'left'
  assert.ok(
    run(keys, most, () => Math.abs(h.x - x) < 3),
    `walks to column ${colOf({ x })}, is at ${colOf(h)}`,
  )
  run('', 8)
}

// ---- the board

const right = 'gomhcspwtarf'
const hookX = (hook) => left + 334 * 16 + 8 - 6 * 24 + hook * 24
const board = (more) => stand(326, 28, more)
const tap = (world) => {
  world.run('use', 2)
  world.run('', 10)
}
/** Takes what hangs on one hook and hangs it on another. */
function exchange(world, from, to) {
  walk(world, hookX(from))
  tap(world)
  walk(world, hookX(to))
  tap(world)
  world.run('', 80)
}

test('A slat hung on another hook changes places with what was there, and the country follows below', () => {
  const world = board()
  const { land, w, run } = world
  walk(world, hookX(0))
  tap(world)
  assert.equal(land.kept.order, printed)
  assert.equal(world.h.holds, 'carry')
  walk(world, hookX(8))
  tap(world)
  assert.equal(world.h.holds, undefined)
  assert.equal(land.kept.order, 'rswpatomhcgfx')
  assert.ok(w.on(land, 'exchanged'))
  assert.ok(!w.on(land, 'moved'), 'and Burl still lives in Third Class')
  // Beside the train nothing has changed, and there is chalk until it has.
  const line = lineOf(land)
  line.rush = 20
  // An occupied hook must pass the roller before its piece can return.
  // In the meantime there is one real platform and at most one of each landscape.
  let waited = false
  assert.ok(run('', 900, () => {
    const hung = line.hooks.filter(Boolean)
    assert.equal(hung.length, new Set(hung).size)
    waited ||= hung.length < 13
    return line.hooks.join('') === land.kept.order
  }))
  assert.ok(waited)
  assert.equal(line.hooks.join(''), 'rswpatomhcgfx')
})

test('Whoever walks off with a slat finds it on its hook again', () => {
  for (const off of [
    ({ run }) => run('left', 120),
    ({ run }) => {
      run('down', 3)
      run('', 90)
    },
    (world) => {
      walk(world, hookX(12) + 26)
      world.run('', 90)
    },
  ]) {
    const world = board()
    walk(world, hookX(2))
    tap(world)
    assert.ok(world.thing('board').held)
    off(world)
    world.run('', 90)
    assert.equal(world.thing('board').held, null)
    assert.equal(world.h.holds, undefined)
    assert.equal(world.land.kept.order, printed)
  }
})

test('The bell still resets the timetable after a slat goes back by itself', () => {
  const world = board()
  exchange(world, 3, 12)
  walk(world, hookX(10))
  tap(world)
  assert.ok(world.thing('board').held)
  walk(world, left + 347 * 16)
  world.run('', 90)
  assert.equal(world.thing('board').held, null)
  assert.notEqual(world.land.kept.order, printed)
  tap(world)
  assert.equal(world.land.kept.order, printed)
})

test('An empty hook gives nothing and takes one; the bell hangs everything back', () => {
  const world = board()
  const { land, run } = world
  walk(world, hookX(12))
  tap(world)
  assert.equal(world.thing('board').held, null)
  exchange(world, 3, 12)
  assert.equal(land.kept.order, 'hswxatomrcgfp')
  walk(world, left + 347 * 16)
  tap(world)
  run('', 90)
  assert.equal(land.kept.order, printed)
})

test('Only the one ring of hills fits, wherever it begins and wherever the gap hangs', () => {
  for (let n = 0; n < 12; n++)
    for (let gap = 0; gap < 13; gap++) {
      const ring = right.slice(n) + right.slice(0, n)
      assert.ok(allMeet(ring.slice(0, gap) + 'x' + ring.slice(gap)))
    }
  assert.ok(!allMeet(printed))
  assert.equal([...printed].filter((one, n) => meet(one, printed[n + 1])).join(), 'o')
  const list = [...right]
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++) {
      const wrong = [...list]
      ;[wrong[a], wrong[b]] = [wrong[b], wrong[a]]
      assert.ok(!allMeet(wrong.join('') + 'x'))
    }
})

test('Puzzle 12: hung by hand from hook to hook the hills meet, and stay so in the save', () => {
  const world = board()
  const { land, w, g, run } = world
  // Beginning at the fifth hook and running on over the empty thirteenth.
  const goal = right.slice(8) + right.slice(0, 8) + 'x'
  for (let hook = 0; hook < 12; hook++) {
    const from = land.kept.order.indexOf(goal[hook])
    assert.ok(!w.on(land, 'fits'))
    if (from !== hook) exchange(world, from, hook)
  }
  run('', 200)
  assert.equal(land.kept.order, goal)
  assert.ok(w.on(land, 'fits'))
  // The slats may still be moved afterwards.
  exchange(world, 0, 1)
  assert.ok(w.on(land, 'fits'))
  assert.ok(g && around === 13 * wide && hookOf(land, 'x') >= 0 && leftOf(land, 0))
})

// ---- whose is whose

/** The country goes on from where the left edge of a piece is over a column of the train. */
const country = ({ land }, letter, col) => {
  const line = lineOf(land)
  line.phi = wide * hookOf(land, letter) + 6400 - col * 16 + around
}
/** She has the loose case, picked up from where it lies. */
function withCase(world) {
  const loose = world.thing('loose-case')
  Object.assign(loose, { x: world.h.x, y: world.h.y })
  world.run('', 4)
  tap(world)
  assert.ok(world.w.carried === loose, 'has the loose case')
  return loose
}
const cases = (land) => land.kept.cases
const own = 'cwdbn'

test('The loose case lies in the little room and can be carried out of it', () => {
  const world = stand(292, 28)
  world.run('', 10)
  walk(world, world.thing('loose-case').x)
  tap(world)
  assert.ok(world.w.carried === world.thing('loose-case'))
})

test('Mr. Delve gives nothing away until the Tunnel comes, and has his own when he turns round', () => {
  const world = stand(248, 28, { kept: { cases: 'wnbcd' } })
  const { land, w, run } = world
  country(world, 't', 300)
  withCase(world)
  walk(world, world.thing('case-delve').x + 12)
  tap(world)
  assert.equal(cases(land), 'wnbcd', 'he looks')
  assert.ok(w.line, 'and says so')
  assert.ok(w.carried, 'she still has hers')
  assert.ok(run('', 2400, () => world.thing('delve').x > left + 247 * 16 + 8 + 20))
  run('', 6)
  tap(world)
  assert.equal(cases(land), 'wndcb')
  assert.ok(!w.on(land, 'case-delve'), 'not before he is back')
  assert.ok(run('', 2400, () => w.on(land, 'case-delve')))
  assert.ok(Math.abs(world.thing('delve').x - world.thing('delve').homeX) < 24)
  run('', 30)
  assert.ok(land.state.sample, 'there is a hole in the corridor')
  // It stays his.
  country(world, 't', 260)
  run('', 200)
  tap(world)
  assert.equal(cases(land), 'wndcb')
})

test('A wrong case only gets a sigh, and at the next Tunnel she can give another', () => {
  const world = stand(248, 28)
  const { land, w, run } = world
  withCase(world)
  walk(world, world.thing('case-delve').x + 12)
  const passes = () => {
    country(world, 't', 262)
    assert.ok(
      run('', 2400, () => world.thing('case-delve').turned),
      'he goes out',
    )
    run('', 10)
    tap(world)
    assert.ok(
      run('', 2400, () => !world.thing('case-delve').turned),
      'he comes back',
    )
    run('', 30)
  }
  passes()
  assert.equal(cases(land), 'wdncb')
  assert.ok(!w.on(land, 'case-delve'))
  assert.ok(w.carried, 'she has his instead')
  passes()
  assert.equal(cases(land), 'wdbcn', 'and he takes back what he had')
})

test('All four get their own in one round of the train, whichever way she goes about it', () => {
  // White to Hodge, warm to Burl, dark to Delve, bright to Amble, cold to Hodge: the walks between are left out.
  const steps = [
    ['hodge', 'm', 100],
    ['burl', 'a', 55],
    ['delve', 't', 262],
    ['amble', 'm', 262],
    ['hodge', 'm', 100],
  ]
  let kept = { cases: 'wdbcn' }
  let found = []
  for (const [who, letter, col] of steps) {
    const at = { hodge: [98, 34], burl: [55, 34], delve: [248, 28], amble: [260, 28] }[who]
    const world = stand(at[0], at[1], { kept, found })
    const { land, run } = world
    withCase(world)
    walk(world, world.thing('case-' + who).x + 10)
    country(world, letter, col)
    assert.ok(
      run('', 2400, () => world.thing('case-' + who).turned),
      who + ' looks away',
    )
    run('', 10)
    tap(world)
    run('', 2400, () => !world.thing('case-' + who).turned)
    run('', 40)
    kept = { ...land.kept }
    found = [...world.w.found]
  }
  assert.equal(kept.cases, own)
  for (const who of ['hodge', 'burl', 'delve', 'amble']) assert.ok(found.includes('sleeper/case-' + who))
})

// ---- a nap for the Inspector

const desk = (more) => stand(25, 28, more)
const { asleep } = await import('../../src/lands/sleeper/parts/inspector.js')

test('A lantern on the hook over the desk sends the Inspector to sleep, and taking it wakes him', () => {
  const world = desk()
  const { land, w, run, h } = world
  const lamp = world.thing('porch-lantern')
  Object.assign(lamp, { x: h.x, y: h.y })
  run('', 4)
  tap(world)
  assert.ok(w.carried === lamp)
  walk(world, world.thing('desk-hook').x - 4)
  tap(world)
  assert.equal(w.carried, null)
  run('', 240)
  assert.ok(w.on(land, 'nap'))
  assert.ok(asleep(land))
  // Somebody asks him something. He goes on sleeping.
  walk(world, world.thing('inspector').x + 14)
  tap(world)
  run('', 60)
  assert.ok(asleep(land))
  walk(world, world.thing('desk-hook').x - 4)
  tap(world)
  run('', 60)
  assert.ok(w.carried === lamp)
  assert.ok(!asleep(land))
})

test('A lantern the rain has put out is no light to sleep by', () => {
  const world = desk()
  const { land, w, run, h } = world
  const lamp = world.thing('porch-lantern')
  Object.assign(lamp, { x: h.x, y: h.y, lit: false, pose: 1 })
  run('', 4)
  tap(world)
  walk(world, world.thing('desk-hook').x - 4)
  tap(world)
  run('', 240)
  assert.ok(world.thing('desk-hook').has === lamp)
  assert.ok(!w.on(land, 'nap'))
})

test('With the cable the stove lights the lamp over the desk', () => {
  const world = stand(20, 34, { gear: ['cable'] })
  const { land, w, run, h } = world
  walk(world, world.thing('stove-socket').x)
  tap(world)
  // Over the stove, as everybody does.
  walk(world, left + 13 * 16 + 6)
  run('jump', 110)
  walk(world, left + 15 * 16 + 8)
  run('right+jump', 110)
  run('', 60)
  walk(world, world.thing('desk-socket').x)
  assert.ok(h.y <= top + 28 * 16, 'up at the desk')
  tap(world)
  run('', 240)
  assert.ok(w.on(land, 'nap'))
  assert.ok(asleep(land))
})

// ---- Little Wanting

const { doubt } = await import('../../src/lands/sleeper/parts/wanting.js')
const { stop } = await import('../../src/lands/sleeper/line.js')

// Beside which carriage each piece stands when the Halt is over the Dining Car: Moon, Halt and Crossing in a
// row, and the Tunnel not beside anybody who sits by a window.
const believed = 'gswpmhcfaorxt'
/** Stands with the platform over the Dining Car. */
function halted({ land }, left = 200) {
  const line = lineOf(land)
  line.phi = wide * hookOf(land, 'h') + 6400 - left * 16 + around - 160
  stop(land)
}
const heard = (world, name, ticks = 2400) => {
  let line = null
  world.run('', ticks, () => {
    if (world.w.line?.it?.name === name) line = world.w.line
    return !!line
  })
  return line?.text ?? null
}

test('When the country stands for a while somebody asks, and somebody else says why this is not it', () => {
  /** @type {[string, number, string][]} */
  const says = [
    [believed, 240, 'burl'],
    ['gstpmhcfaorxw', 200, 'bear'],
    ['gswpohcfamrxt', 200, 'odile'],
    ['gswpmhafcorxt', 200, 'children'],
    [believed, 200, 'inspector'],
  ]
  for (const [order, left, who] of says) {
    const world = stand(204, 34, { kept: { order } })
    halted(world, left)
    world.run('', 300)
    const no = doubt(world.land)
    assert.ok(no, order)
    assert.equal(no[0], who, order)
    assert.ok(heard(world, 'children'), 'asks')
  }
})

/** Everything as they would like it, and the lantern over the desk. */
function wanted(more = {}) {
  const world = stand(204, 34, { kept: { order: believed }, ...more })
  const hook = world.thing('desk-hook')
  const lamp = world.thing('porch-lantern')
  world.w.carried = lamp
  hook.kind.use(hook, world.w)
  world.run('', 200)
  halted(world)
  world.run('', 200)
  assert.equal(doubt(world.land), null)
  return world
}

test('When all of them believe it they get off, one after another, and go back to where they belong', () => {
  const world = wanted({ found: ['on:sleeper/case-amble'] })
  const { land, w, run } = world
  const names = ['bear', 'marten', 'delve', 'amble', 'burl', 'pipkin', 'sheep']
  const homes = new Map(names.map((name) => [name, [world.thing(name).x, world.thing(name).y]]))
  assert.ok(
    run('', 2400, () => !!land.state.outing),
    'they get up',
  )
  assert.ok(
    run('', 4400, () => w.on(land, 'arrival')),
    'and arrive',
  )
  for (const name of names) {
    const one = world.thing(name)
    assert.ok(Math.abs(one.y - (top + 17 * 16)) < 12, name + ' is up there')
    assert.ok(one.x > left + 207 * 16 && one.x < left + 232 * 16, name)
  }
  assert.equal(w.line.text, 'Well.')
  // Nobody can send the country on while they are out.
  assert.ok(lineOf(land).speed === 0)
  run('', 500)
  assert.ok(w.on(land, 'photograph'))
  assert.ok(
    run('', 4800, () => !land.state.outing),
    'all are back',
  )
  run('', 1200)
  for (const name of names) {
    const one = world.thing(name)
    if (name === 'marten') assert.ok(Math.abs(one.x - place(208, 34).x) < 64, 'beside the bear')
    else if (name !== 'bear') assert.ok(Math.abs(one.x - homes.get(name)[0]) < 60, name + ' is home')
  }
  assert.ok(lineOf(land).speed > 0, 'and the country goes on')
})

// ---- compartment 4, and the train that waits for its signal

test('Compartment 4 opens to the tune that leads home, and to no other', () => {
  const world = stand(266, 34)
  const { land, w, run, h } = world
  run('', 10)
  w.call('tune:evergreen', h.x, h.y - 20, h, 300)
  run('', 200)
  assert.ok(!w.on(land, 'four'))
  // Without it there is no way in from below.
  for (let n = 0; n < 6; n++) run(n % 2 ? 'jump+left' : 'jump+right', 70)
  assert.ok(h.y > top + 28 * 16)
  walk(world, left + 266 * 16 + 8)
  w.call('tune:homeward', h.x, h.y - 20, h, 300)
  run('', 400)
  assert.ok(w.on(land, 'four'))
  assert.ok(w.found.has('sleeper/cone') || w.found.has('on:sleeper/four'), 'for good')
})

test('She lies down in it, gets up again, and wakes there', () => {
  const world = stand(267, 28, { found: ['on:sleeper/four'] })
  const { w, run, h } = world
  run('', 20)
  walk(world, world.thing('compartment').x)
  tap(world)
  assert.equal(h.hold?.stance, 'lie')
  assert.equal(w.rest.land, 'sleeper')
  run('', 300)
  assert.equal(h.hold?.stance, 'lie')
  run('right', 20)
  run('', 60)
  assert.ok(!h.hold)
  assert.ok(Math.abs(h.y - (top + 28 * 16)) < 30, 'still up there')
})

test('Only the case that belongs to nobody fits the rack, and it can be taken out again', () => {
  for (const [kept, fits] of /** @type {[string, boolean][]} */ ([
    ['wdbcn', true],
    ['ndbcw', false],
  ])) {
    const world = stand(267, 28, { found: ['on:sleeper/four'], kept: { cases: kept } })
    const { land, w, run } = world
    withCase(world)
    walk(world, world.thing('rack').x)
    tap(world)
    run('', 30)
    assert.equal(!!w.on(land, 'racked'), fits)
    if (!fits) continue
    assert.equal(w.carried, null)
    tap(world)
    assert.ok(w.carried === world.thing('loose-case'))
  }
})

test('The whistle can only be pulled on the old page, and from then on the old train is under way', () => {
  const world = stand(363, 34, { gear: ['handheld'] })
  const { land, w, run } = world
  run('', 10)
  tap(world)
  assert.ok(!w.on(land, 'whistle'))
  run('', 60)
  run('use', 90)
  assert.ok(world.h.old)
  run('use+jump', 2)
  run('use', 40)
  assert.ok(w.on(land, 'whistle'))
  run('use', 700)
  run('', 60)
  assert.ok(land.state.whistled < w.time)
  assert.ok(w.found.has('on:sleeper/whistle'))
})

test('In bed the whole journey goes by, and somebody waves only once', () => {
  const found = ['on:sleeper/four', 'on:sleeper/whistle']
  const world = stand(267, 28, { found })
  const { land, w, run } = world
  run('', 20)
  walk(world, world.thing('compartment').x)
  tap(world)
  run('', 120 * 50)
  assert.ok(!w.on(land, 'waved'))
  run('', 120 * 14)
  assert.ok(w.on(land, 'waved'))
  assert.ok(world.thing('compartment').met)
})

test('Puzzle 12: the thirteenth piece has a chair, and whoever takes it goes the long way round', () => {
  const world = stand(60, 17, { found: ['on:sleeper/fits'] })
  const { land, h, w, run, thing } = world
  run('', 5)
  const deck = thing('gap-deck')
  country(world, 'x', 40)
  run('', 3)
  assert.ok(!deck.away)
  Object.assign(h, { x: deck.x + 30, y: deck.y, ground: null, vy: 0 })
  run('', 10)
  assert.ok(h.ground === deck, 'stands on the deck')
  assert.ok(run('right', 60, () => Math.abs(h.x - thing('gap-chair').x) < 8))
  tap(world)
  assert.equal(h.hold?.kind, 'seat')
  assert.ok(
    run('', 1400, () => !!h.ride),
    'nothing sweeps her off, and she is led away',
  )
  assert.ok(land.state.round.wide)
  const from = w.time
  run('', 1200)
  run('use', 1)
  assert.ok(land.state.round.asked, 'the lamp has asked')
  assert.ok(
    run('', 5400, () => !h.ride),
    'she comes back',
  )
  const took = w.time - from
  assert.ok(took > 36 && took < 44, 'forty seconds, not ' + took)
  assert.ok(colOf(h) > 390 && h.hold?.thing === deck, 'at the front, still on the same chair')
  assert.ok(w.on(land, 'round'))
  assert.equal(lineOf(land).rush, 1)
})

test('Before the hills meet nothing hangs in the gap, and the chair comes in at the front', () => {
  const world = stand(60, 34)
  const { land, w, run, thing } = world
  country(world, 'x', 100)
  run('', 30)
  assert.ok(thing('gap-deck').away && thing('gap-chair').away)
  w.set(land, 'fits', true, true)
  run('', 200)
  assert.ok(thing('gap-deck').away, 'it does not appear before her eyes')
  lineOf(land).rush = 20
  assert.ok(run('', 900, () => !thing('gap-deck').away))
  assert.ok(colOf(thing('gap-deck')) > 380)
})

test('A stroke of the brush on the platform stays in the sky, and the pot is empty after seven', () => {
  const world = stand(60, 17)
  const { land, h, run, thing } = world
  run('', 5)
  country(world, 'h', 60)
  run('', 3)
  Object.assign(h, { x: thing('brush').x, y: thing('halt-deck').y, ground: null, vy: 0 })
  run('', 12)
  for (let n = 0; n < 9; n++) tap(world)
  assert.equal(land.kept.birds, 7)
  assert.ok(h.ground === thing('halt-deck'), 'she still stands there')
})

test('The clock in Baggage falls back to one minute to, until the old train has left', () => {
  for (const [found, times] of /** @type {[string[], number][]} */ ([
    [[], 0],
    [['on:sleeper/whistle'], 1],
  ])) {
    const world = stand(315, 34, { found })
    world.run('', 5)
    tap(world)
    world.run('', 300)
    assert.equal(world.thing('clock').struck, times)
  }
})

test('A join of the country clicks where the hills do not meet, and only there', () => {
  for (const [order, clicks] of /** @type {[string, number][]} */ ([
    [printed, 5],
    [right + 'x', 0],
  ])) {
    const world = stand(222, 34, { kept: { order } })
    const { w, land, run } = world
    let heard = 0
    const noise = w.noise
    w.noise = (name, x, y, more) => {
      if (name === 'joint' && y === land.top + 38 * 16) heard++
      return noise(name, x, y, more)
    }
    country(world, order[0], 220)
    run('', (120 * 5.05 * wide) / 120)
    assert.equal(heard, clicks, order)
  }
})

test('Whoever paints on the roof of the Works is gone before she gets there, and answers a knock', () => {
  const world = stand(324, 20)
  const { h, run, thing } = world
  const roofer = thing('roofer')
  assert.equal(roofer.up, 1)
  walk(world, roofer.x)
  assert.equal(roofer.up, 0)
  tap(world)
  assert.ok(roofer.knocked < 1)
  run('left', 160)
  run('', 200)
  assert.ok(roofer.up === 1, 'and comes out again, she is at ' + colOf(h))
})

// ---- as a real person would

/** The same place again, from what the save keeps. */
const again = (world, col, row, found = []) =>
  stand(col, row, { kept: JSON.parse(JSON.stringify(world.land.kept)), found })

test('What was done is still so after the save: cases, slats, birds, and the chair in the gap', () => {
  const world = stand(60, 34)
  Object.assign(world.land.kept, { order: right + 'x', birds: 3, cases: own })
  const back = again(world, 60, 34, ['on:sleeper/fits', 'on:sleeper/case-delve'])
  back.run('', 30)
  assert.equal(back.land.kept.order, right + 'x')
  assert.equal(back.land.kept.birds, 3)
  assert.equal(cases(back.land), own)
  assert.equal(lineOf(back.land).hooks.join(''), right + 'x')
  assert.ok(back.thing('gap-deck').hung)
})

test('She gets up in the middle of the way to the tail, and nothing takes her along', () => {
  const world = stand(60, 34, { found: ['on:sleeper/fits'] })
  const { land, h, run, thing } = world
  country(world, 'x', 60)
  run('', 3)
  const deck = thing('gap-deck')
  Object.assign(h, { x: deck.x + 58, y: deck.y, ground: null, vy: 0 })
  run('', 8)
  tap(world)
  assert.equal(h.hold?.kind, 'seat')
  run('left', 4)
  assert.ok(!h.hold && !h.ride)
  run('right', 200)
  run('', 600)
  assert.ok(!h.ride && !land.state.round)
})

test('With reduced motion the long way round is just as long, and ends in the same place', () => {
  const world = stand(60, 34, { found: ['on:sleeper/fits'], reduced: true })
  const { w, h, run, thing } = world
  w.reduced = true
  country(world, 'x', 8)
  run('', 3)
  const deck = thing('gap-deck')
  Object.assign(h, { x: deck.x + 58, y: deck.y, ground: null, vy: 0 })
  run('', 8)
  tap(world)
  assert.ok(run('', 900, () => !!h.ride))
  assert.ok(
    run('right', 5400, () => !h.ride),
    'and Right is twice as fast',
  )
  assert.ok(colOf(h) > 390)
})

test('The lantern taken and the country sent on while they are on the stair: nobody is left outside', () => {
  const world = wanted({})
  const { land, w, run } = world
  assert.ok(run('', 2400, () => !!land.state.outing))
  run('', 700)
  w.set(land, 'nap', false)
  go(land)
  assert.ok(
    run('', 9600, () => !land.state.outing),
    'it comes to an end',
  )
  run('', 1500)
  for (const name of ['bear', 'delve', 'amble', 'burl', 'sheep'])
    assert.ok(world.thing(name).y > top + 24 * 16, name + ' is indoors')
  assert.ok(lineOf(land).speed > 0)
})

test('The empty hook takes one bar and the repair leaves no gap in the tune', () => {
  const { w, land, thing } = stand(222, 34)
  const rail = thing('joins')
  assert.ok(!carriage.small.some(([name]) => name === 'joint'))
  passing(rail, w, 'x', true)
  assert.equal(music(w, land).mix, 0)
  w.time += w.barLong
  passing(rail, w, 'x', false)
  assert.notEqual(music(w, land).mix, 0)
  lineOf(land).speed = 0
  passing(rail, w, 'x', false)
  assert.equal(music(w, land).mix, 0)
  assert.ok(w.held.has('chord ' + rail.id))
  lineOf(land).speed = 120
  w.set(land, 'fits', true)
  passing(rail, w, 'h', true)
  passing(rail, w, 'x', true)
  const healed = music(w, land)
  assert.notEqual(healed.mix, 0)
  assert.ok(healed.tune.length && !healed.tune.includes(null))
})

test('The same line sounds near the dining table, distant on the roof and hollow in the tunnel', () => {
  const { land, w, h } = stand(220, 34)
  assert.equal(music(w, land).room, 'near')
  Object.assign(h, place(220, 17))
  assert.equal(music(w, land).room, 'far')
  land.state.passing = 't'
  assert.equal(music(w, land).room, 'hall')
  Object.assign(h, place(179, 17))
  assert.equal(music(w, land).mix, 0)
  assert.equal(music(w, land).wind, 0)
})
