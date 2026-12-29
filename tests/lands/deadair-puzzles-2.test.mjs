import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'
import { people } from '../../src/lands/deadair/texts.js'
import { channelOf, slip, tune } from '../../src/lands/deadair/channels.js'
import { prompts } from '../../src/lands/words.js'

// The second half of the puzzles of Dead Air, played with keys: 8 to 13.
const X = (col) => def.at[0] + 16 * col
const at = (col, row) => ({ x: X(col) + 8, y: def.at[1] + 16 * row })
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x).toFixed(1) + ',' + rowOf(h.y)

/** Her with a few habits: she walks to a column, and presses E and waits a moment. */
function play(col, row, more = {}) {
  const world = open('deadair', { ...at(col, row), ...more })
  const { h, run, w, land } = world
  run('', 5)
  const to = (goal, keys = '') => {
    const way = goal > colOf(h.x) ? 'right' : 'left'
    const there = () => (way === 'right' ? h.x >= X(goal) : h.x <= X(goal))
    const done = run([way, keys].filter(Boolean).join('+'), 900, there)
    run('', 12)
    return done
  }
  const use = (ticks = 60) => {
    run('use', 1)
    run('', ticks)
  }
  const label = () => w.target(h)?.label
  const channel = () => channelOf(land.state)
  /** Like a visit on another day: everything is read again out of the save. */
  const reload = () => {
    w.restore([...w.found], { deadair: structuredClone(land.kept) })
    run('', 30)
  }
  return { ...world, to, use, label, channel, reload, where: () => where(h) }
}

// ---- 11, Half a Moon Home

test('11: the piece rolls until a wall holds it, and a pull at the cord turns one wall into the next', () => {
  const { w, h, land, run, thing, to, use, label, channel, where } = play(118, 16, {
    found: ['on:deadair/carrier'],
  })
  assert.ok(to(116.5), where())
  assert.equal(label(), prompts.sitOnIt)
  use(120)
  const moon = thing('big')
  const rests = () =>
    run('', 1500, () => thing('runner').v === 0 && h.ride?.phase === 'go' && !moon.jolt)
  for (const [n, wall] of [104, 98, 92, 86].entries()) {
    assert.ok(rests(), 'it never came to wall ' + n)
    run('', 60)
    assert.equal(channel(), n + 1)
    assert.ok(Math.abs(colOf(moon.x) - 2.5 - wall) < 0.3, 'at the wall: ' + colOf(moon.x))
    assert.equal(h.ride.prompt(), 'Pull')
    use()
  }
  assert.equal(channel(), 1)
  assert.ok(run('', 1500, () => w.on(land, 'rail')))
  assert.ok(
    run('', 600, () => h.y < land.top - 100),
    where(),
  )
  assert.ok(!!moon.trip)
})

test('11: a cord does not bring a wall down where the piece is, and whoever gets off and goes away finds it in its cradle', () => {
  const { h, land, run, thing, to, use, channel, where } = play(118, 16, {
    found: ['on:deadair/carrier'],
  })
  to(116.5)
  use(120)
  const moon = thing('big')
  run('', 1500, () => thing('runner').v === 0 && !moon.jolt)
  use(60)
  assert.equal(channel(), 2)
  // In the gap of the first wall she pulls three times: 3, 4, and then not 1.
  run('', 600, () => moon.x < X(105))
  for (let n = 0; n < 4; n++) use(50)
  assert.notEqual(channel(), 1, 'the wall came down on it')
  run('right', 2)
  run('', 80)
  assert.ok(!h.ride && h.ground, where())
  run('', 200)
  Object.assign(h, { ...at(150, 96) })
  run('', 10)
  assert.equal(colOf(moon.x), 113)
})

// ---- 9, On the Same Page

const names = ['valve-n', 'valve-s', 'valve-w', 'valve-q']
/** All four valves at her feet beside the panel, and what she does with them. */
function mast(more) {
  // As a save tells it: all four have been carried up here already, on the first channel.
  const props = names.map((name, n) => [name, 16 * (121 + n) + 8, 16 * 16, 1].join())
  const game = play(121, 16, {
    found: ['on:deadair/answer', 'deadair/kitchen-lamp'],
    kept: { props },
    ...more,
  })
  const { w, h, run, thing } = game
  const lift = (name) => {
    const one = thing(name)
    if (w.carried) w.carried = null
    one.gone = false
    w.gear.tools.carry.lift(one)
    run('', 3)
    assert.ok(w.carried === one, name + ' is not on her head')
  }
  const x = (hole) => thing(`socket-${hole}-1`).x
  const walk = (goal) => {
    run(goal > h.x ? 'right' : 'left', 400, () => Math.abs(h.x - goal) < 3)
    run('', 10)
  }
  const plug = (name, hole) => {
    lift(name)
    walk(x(hole))
    run('use', 1)
    run('', 40)
  }
  const pull = () => {
    walk(thing('mast-switch').x + 4)
    run('use', 1)
    run('', 40)
  }
  return { ...game, lift, walk, plug, pull, x }
}

test('9: the first valve wakes the cage, and it is on the channel on which it was put in', () => {
  const { w, land, run, thing, plug, label } = mast()
  assert.ok(!w.on(land, 'cage'))
  plug('valve-n', 0)
  assert.ok(w.on(land, 'cage'))
  const valve = thing('valve-n')
  assert.ok(thing('socket-0-1').has === valve)
  tune(land, w, 2)
  run('', 60)
  assert.equal(valve.page, 'now')
  assert.equal(w.here(valve), false)
  assert.ok(!['Take', 'Lift'].includes(label()), 'an empty hole')
  tune(land, w, 1)
  run('', 60)
  assert.equal(w.here(valve), true)
  assert.ok(['Take', 'Lift'].includes(label()))
})

test('9: valves on two channels do not send, four on one do, and nothing is lost by loading in between', () => {
  const { w, land, run, thing, plug, pull, walk, x, reload } = mast()
  names.slice(0, 3).forEach((name, n) => plug(name, n))
  tune(land, w, 2)
  run('', 60)
  plug('valve-q', 3)
  pull()
  assert.ok(!w.on(land, 'carrier'), 'three on one and one on another')
  reload()
  assert.equal(land.state.shown, 'now')
  for (let n = 0; n < 3; n++) assert.ok(thing(`socket-${n}-1`).has === thing(names[n]), names[n])
  pull()
  assert.ok(!w.on(land, 'carrier'))
  // She finds the fourth where she left it, and brings it over.
  tune(land, w, 2)
  run('', 60)
  walk(x(3))
  run('use', 1)
  run('', 30)
  assert.ok(w.carried === thing('valve-q'))
  tune(land, w, 1)
  run('', 60)
  walk(x(3))
  run('use', 1)
  run('', 30)
  pull()
  assert.ok(w.on(land, 'carrier'))
  run('', 30)
  reload()
  assert.ok(w.on(land, 'carrier'))
  for (const name of names) assert.ok(!w.awake.includes(thing(name) ?? null), name + ' lies about')
})

test('9: while the birds are up no hole takes anything', () => {
  const { w, land, run, thing, lift, walk, x } = mast()
  lift('valve-n')
  walk(x(1))
  slip(land, w, true)
  run('', 60)
  run('use', 1)
  run('', 10)
  assert.ok(w.carried === thing('valve-n'))
})

// ---- 10, Wet Feet, and the hatch for two

test('The hatch for two: she sits at the far end of the prints, and somebody lies down behind her', () => {
  const { w, h, land, run, thing, to, where } = play(110, 96)
  run('left', 30)
  assert.ok(to(103), where())
  run('', 120)
  assert.ok(!w.on(land, 'two'), 'she alone is not enough')
  run('down', 300)
  assert.ok(thing('dot-dog').lies)
  assert.ok(w.on(land, 'two'))
  // It stays open when both have gone on, and she comes down to the cushion through it.
  run('right', 60)
  assert.ok(w.on(land, 'two'))
  to(101)
  run('', 100)
  assert.equal(rowOf(h.y), 97, where())
})

test('The hatch for two: a kitchen chair can take the place of Dot', () => {
  const props = ['chair-left,' + [16 * 102.5, 16 * 94, 1].join()]
  const { thing, to, where } = play(107, 94, { kept: { props } })
  assert.equal(thing('prints').load, 1)
  assert.ok(thing('two').solid)
  assert.ok(to(105), where())
  assert.ok(thing('two').open)
})

test('10: with the mat of the Serial on the doorstep of Sol somebody comes in who has been there all the time', () => {
  const props = ['mat,' + [16 * 128, 16 * 16, 1].join()]
  const { w, h, land, run, thing, to, where, channel, reload } = play(130, 16, { kept: { props } })
  const dog = thing('dot-dog')
  // Without the mat he stays outside.
  to(150)
  run('down', 500)
  assert.equal(dog.mode, 'follows')
  assert.ok(to(128.5), where())
  run('use', 1)
  run('', 20)
  assert.ok(w.carried === thing('mat'), 'it is ' + w.target(h)?.label)
  assert.ok(to(143), where())
  run('down', 2)
  run('down+use', 2)
  run('', 60)
  assert.ok(!w.carried, 'she lays it down')
  to(150)
  assert.equal(dog.mode, 'follows')
  assert.ok(
    run('down', 2400, () => w.on(land, 'dot')),
    dog.mode + ' ' + dog.phase,
  )
  assert.ok(Math.abs(dog.x - X(144.25)) < 4)
  assert.ok(Math.abs(dog.x - h.x) > 40)
  assert.ok(to(144.5))
  run('', 240)
  assert.ok(Math.abs(dog.x - X(149.5)) < 4)
  assert.ok(Math.abs(dog.x - h.x) > 40)
  // From now on he goes before her, with his lamp.
  run('', 300)
  to(131)
  run('', 240)
  to(128)
  assert.ok(['follows'].includes(dog.mode), dog.mode)
  assert.equal(channel(), 1)
  reload()
  assert.ok(w.on(land, 'dot'))
})

// ---- 8, The Answer Is

test('8: a chair, the sun, and nobody; with her on the stand it is somebody', () => {
  const props = ['sun,' + [16 * 73, 16 * 74, 4].join(), 'chair-left,' + [16 * 78.5, 16 * 74, 4].join()]
  const game = play(79, 74, { kept: { props } })
  const { w, h, land, run, thing, to, where } = game
  tune(land, w, 4)
  run('', 60)
  const chair = thing('chair-left')
  const bring = (one) => {
    to(colOf(one.x))
    run('use', 1)
    run('', 20)
    assert.ok(w.carried === one, where() + ' ' + w.target(h)?.label)
    to(76.6)
    run('down', 2)
    run('down+use', 2)
    run('', 60)
    assert.ok(!w.carried)
  }
  bring(chair)
  assert.ok(w.on(land, 'quiz-chair'))
  run('', 500)
  assert.ok(chair.x > X(78.5), 'it is brought to the edge of the stage: ' + colOf(chair.x))
  bring(thing('sun'))
  assert.ok(w.on(land, 'quiz-sun'))
  run('', 500)
  // Upon it she is somebody.
  to(77)
  run('down', 500)
  assert.ok(!w.on(land, 'answer'), 'she is somebody')
  to(79)
  assert.ok(to(74.6), where())
  run('down', 700)
  assert.ok(w.on(land, 'answer'), where() + ' and nobody at ' + colOf(thing('dot-dog').x))
  run('', 200)
  const valve = thing('valve-q')
  to(71.5)
  run('left+jump', 1)
  assert.ok(w.awake.includes(valve))
})

// ---- 12, The Fifth

test('12: for a nightcap the knob gets a fifth click, and four stars lead up to the old seat', () => {
  const { w, land, run, to, label, where, channel } = play(147, 16, { found: ['item:nightcap'] })
  to(152)
  assert.equal(label(), 'Give')
  run('use', 1)
  assert.ok(
    run('', 1500, () => w.on(land, 'fifth')),
    where(),
  )
  assert.equal(channel(), 5)
})

test('12: over the stars to the alcove', () => {
  const { w, h, land, run, thing, where } = play(54, 60, { found: ['on:deadair/fifth'] })
  tune(land, w, 5)
  run('', 60)
  const leap = (way, goal, row) => {
    run(way + '+jump', 90, () => (way === 'right' ? h.x > X(goal) : h.x < X(goal)))
    run('', 40)
    assert.equal(rowOf(h.y), row, where())
  }
  run('right', 100, () => h.x > X(55.4))
  leap('right', 58.8, 58)
  leap('right', 62.8, 56)
  leap('left', 59.2, 54)
  leap('left', 57.2, 52)
  leap('left', 53, 50)
  run('left', 60, () => h.x < X(50.8))
  run('use', 1)
  run('', 5)
  assert.ok(w.found.has('page:sol-1'), where() + ' ' + w.target(h)?.label)
  assert.ok(thing('old-seat'))
})

// ---- 13, The Whole of It

test('13: whoever sits before the glass and answers three, one, two is given the colour, and can take it back', () => {
  const { w, h, land, run, to, use, label } = play(103, 36)
  to(106.4)
  assert.equal(label(), 'Sit')
  use(30)
  const knocks = (list) => {
    for (const many of list) {
      for (let n = 0; n < many; n++) {
        run('use', 1)
        run('', 30)
      }
      run('', 90)
    }
    run('', 80)
  }
  // Too early nobody is there to hear it.
  knocks([3, 1, 2])
  assert.ok(!w.on(land, 'knock'))
  run('', 800)
  knocks([2])
  run('', 900)
  assert.ok(!w.on(land, 'knock'))
  knocks([3, 1, 2])
  assert.ok(run('', 2400, () => w.on(land, 'knock')))
  assert.ok(w.on(land, 'colour'))
  run('', 200)
  run('right', 60)
  assert.ok(!h.ride && h.ground)
  Object.assign(h, { ...at(114, 76), vx: 0, vy: 0 })
  run('', 30)
  run('up', 5)
  assert.equal(label(), 'Push')
  run('up+use', 1)
  run('', 10)
  assert.ok(!w.on(land, 'colour'))
  assert.equal(label(), 'Turn')
})

test('13: whoever gets up before the answer has lost nothing', () => {
  const { w, land, run, to, use, label } = play(103, 36)
  to(106.4)
  use(700)
  for (let n = 0; n < 3; n++) use(30)
  run('right', 90)
  run('', 300)
  assert.ok(!w.on(land, 'knock'))
  to(106.4)
  assert.equal(label(), 'Sit')
  use(1500)
  for (const many of [3, 1, 2]) {
    for (let n = 0; n < many; n++) use(30)
    run('', 90)
  }
  assert.ok(run('', 2400, () => w.on(land, 'colour')))
})

test('10: over the doormat of the Serial walk two, and the second one wipes his feet', () => {
  const { w, land, run, thing, to } = play(98, 76)
  tune(land, w, 2)
  run('', 60)
  const mat = thing('mat')
  to(93.4)
  run('', 20)
  assert.ok(!mat.ruffle)
  assert.ok(run('', 200, () => mat.ruffle > 0))
  // Whoever is a floor below reads what the reader says: it does not lie at the upper edge of the picture.
  assert.equal(w.line?.text, people.reader.wiping)
  assert.ok(w.hero.y - w.line.it.y + w.line.it.h < 140)
  run('', 400)
  assert.ok(!mat.ruffle, 'only once')
  assert.ok(!w.on(land, 'dot'))
})

test('8: the sun may come first, a wrong thing is brought to the edge, and what was right stays right', () => {
  // The wrong thing is laid down at the right edge, so the sun lies well away from there.
  const props = [
    ['sun', 68.5],
    ['mat', 76.5],
  ].map(([name, col]) => [name, 16 * col, 16 * 74, 4].join())
  const { w, land, run, thing, to, reload } = play(79, 74, { kept: { props } })
  tune(land, w, 4)
  run('', 60)
  const bring = (name) => {
    to(colOf(thing(name).x))
    run('use', 1)
    run('', 20)
    assert.ok(w.carried === thing(name), name)
    to(76.6)
    run('down', 2)
    run('down+use', 2)
    run('', 60)
  }
  bring('mat')
  run('', 500)
  assert.ok(!w.on(land, 'quiz-chair') && !w.on(land, 'quiz-sun'))
  assert.ok(thing('mat').x > X(78.4))
  bring('sun')
  assert.ok(w.on(land, 'quiz-sun'))
  // She goes home in the middle of it, while the sun is still on the stand.
  reload()
  assert.ok(w.on(land, 'quiz-sun') && !w.on(land, 'quiz-chair'))
  assert.ok(w.here(thing('sun')) || land.state.shown !== 'quiz')
  assert.ok(!w.on(land, 'answer'))
})

test('9: once the mast sends the store is open, and no hole wants anything any more', () => {
  const { w, h, land, run, to, label, thing, where } = play(121, 16, {
    found: ['on:deadair/carrier', 'deadair/kitchen-lamp'],
  })
  assert.ok(to(116), where())
  assert.equal(rowOf(h.y), 16)
  to(thing('socket-2-1').x / 16 - def.at[0] / 16)
  assert.ok(!['Place', 'Take', 'Switch'].includes(label()))
  assert.ok(w.on(land, 'carrier'))
  run('', 5)
})

test('11: from every programme she gets home, however often she pulls', () => {
  for (const [first, pulls] of [
    [2, 1],
    [3, 3],
    [4, 2],
  ]) {
    const { w, land, run, thing, to, use, where } = play(118, 16, { found: ['on:deadair/carrier'] })
    to(116.5)
    tune(land, w, first)
    run('', 60)
    use(120)
    for (let n = 0; n < 60 && !w.on(land, 'rail'); n++) {
      run('', 400, () => thing('runner').v === 0 && !thing('big').jolt)
      run('', 30)
      for (let k = 0; k < pulls && thing('runner').v === 0; k++) use(50)
    }
    assert.ok(w.on(land, 'rail'), `from ${first} with ${pulls}: ${where()}`)
  }
})
