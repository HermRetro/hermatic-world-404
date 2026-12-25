import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench, { supper } from '../benches/people.js'
import { bagOf, handOver, letterFor, person } from '../../../src/lands/kit/parts/folk/person.js'
import { timetable } from '../../../src/lands/kit/parts/folk/timetable.js'
import { looks } from '../../../src/lands/kit/parts/folk/index.js'
import { poseOf } from '../../../src/lands/kit/parts/folk/attitude.js'
import { jobs } from '../../../src/lands/kit/parts/folk/jobs.js'
import { lands } from '../../../src/stream/rules.js'
import { door } from '../../../src/lands/kit/parts/gates/door.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { interrupt } from '../../../src/lands/index.js'
import { spoken } from '../../../src/lands/kit/text/front.js'
import '../../../src/lands/books/index.js'

const [left, top] = bench.at
const at = (col, floor = 0, row = 15) => ({
  x: left + col * 16 + 8,
  y: top + floor * 320 + (row + 1) * 16,
})
const second = 120

/** The first room at an hour that the test can turn. */
function street(hour, where, more) {
  const game = open(bench, { ...where, ...more })
  game.w.hour = () => game.hour
  game.hour = hour
  // One way of all their days is looked up in a step.
  game.run('', 12)
  return game
}
const colOf = (it) => (it.x - left - 8) / 16

test('Where somebody is follows from the clock alone, also backwards and over midnight', () => {
  const day = timetable(
    [
      { at: 8, long: 340 },
      { at: 20, long: 340 },
    ],
    { every: 24, second: 75 },
  )
  for (const hour of [0, 7.99, 8, 8.05, 13, 20.1, 23.9, 32.05, -16]) {
    const now = day.when(hour)
    const again = day.when(hour + 24)
    assert.equal(again.stop, now.stop)
    assert.ok(Math.abs(again.along - now.along) < 1e-6)
  }
  assert.equal(day.when(3).stop, 1)
  assert.equal(day.when(12).there, true)
  // 340 pixels are ten seconds, and an hour is 75.
  assert.ok(Math.abs(day.when(8 + 5 / 75).along - 170) < 1)
  assert.equal(day.gap(10, 670), -20)
  const once = timetable(
    [
      { at: 5, long: 0 },
      { at: 10, long: 100 },
    ],
    { second: 1 },
  )
  assert.equal(once.when(-3).stop, 0)
  assert.equal(once.when(99).along, 100)
})

test('Coming at any hour, she finds them where they belong', () => {
  for (const [hour, col, row] of [
    [9, 4, 15],
    [14, 19, 11],
    [19, 68, 7],
    [23, 74, 7],
    [3, 74, 7],
  ]) {
    const { thing } = street(hour, at(40))
    const toma = thing('toma')
    assert.ok(Math.abs(colOf(toma) - col) < 0.2, hour + ' ' + colOf(toma))
    assert.ok(Math.abs(toma.y - at(0, 0, row).y) <= 2, hour + ' ' + toma.y)
  }
})

test('In her sight they walk: over the hill, the stairs, through the door and up with the lift', () => {
  const game = street(16.95, at(30, 0, 14))
  const { thing, run, h } = game
  const toma = thing('toma')
  const door = thing('door')
  const lift = thing('lift')
  let steps = 0
  let through = false
  let rode = false
  let before = { x: toma.x, y: toma.y }
  // She walks along beside him, a little behind.
  const done = run('', second * 60, () => {
    game.hour += 1 / 75 / second
    h.x = Math.min(toma.x - 60, at(47).x)
    if (h.x > at(43).x) h.x = at(47).x
    const far = Math.hypot(toma.x - before.x, toma.y - before.y)
    assert.ok(far <= 5, 'a jump of ' + far + ' at ' + colOf(toma))
    if (far) steps++
    before = { x: toma.x, y: toma.y }
    through ||= !door.shut && Math.abs(toma.x - door.x) < 5
    rode ||= toma.under === lift && lift.pace !== 0
    return colOf(toma) > 67.9 && !toma.walking
  })
  assert.ok(done, 'stands at ' + colOf(toma) + ', ' + toma.y)
  assert.ok(steps > 500)
  assert.ok(through, 'went through the door')
  assert.ok(rode, 'went up with the lift')
  assert.equal(door.shut, true)
  assert.equal(toma.y, at(0, 0, 7).y)
})

test('Down again in the morning, he calls the lift that is somewhere else', () => {
  const game = street(6.98, at(62, 0, 7))
  const { thing, run, h } = game
  const [toma, lift] = [thing('toma'), thing('lift')]
  assert.equal(poseOf(toma, game.w).act, 'lie')
  assert.equal(lift.along, 0)
  const done = run('', second * 80, () => {
    game.hour += 1 / 75 / second
    h.x = at(62).x
    return toma.y === at(0).y
  })
  assert.ok(done, 'stands at ' + colOf(toma) + ', ' + toma.y)
  assert.ok(run('', second * 60, () => (game.hour += 1 / 75 / second) && toma.spot?.name === 'work'))
  assert.equal(poseOf(toma, game.w).job, 'hammers')
})

// A straight street with one person who has somewhere to go.
const row = '#' + '.'.repeat(38) + '#'
const lane = (things, ground = 'a', floor = '#'.repeat(40)) => ({
  id: 'lane',
  at: [56000, 6404],
  look: bench.look,
  rooms: [
    {
      at: [0, 0],
      map: [
        ...Array(2).fill('#'.repeat(40)),
        ...Array(13).fill(row),
        ('#.' + ground).padEnd(39, '.') + '#',
        floor,
        ...Array(3).fill('#'.repeat(40)),
      ].join('\n'),
      things,
    },
  ],
})
const spot = (col) => ({ x: 56000 + col * 16 + 8, y: 6404 + 256 })
const errand = { clock: (w) => w.time, stops: [{ at: 0 }, { at: 1, to: [20, 0] }] }
const fen = (more) => person({ id: 'fen', look: 'fen', route: errand, ...more })

test('She stands in the way: they wait, say so, and go round her', () => {
  const { thing, run, w, h } = open(lane({ a: fen() }), spot(10))
  const it = thing('fen')
  let said = null
  assert.ok(run('', second * 9, () => it.trip.held > 0.1))
  assert.ok(it.x < h.x && it.x > h.x - 22)
  const from = w.time
  run('', second * 3, () => ((said ??= w.line?.text), it.x > h.x + 30))
  assert.equal(said, 'Excuse me.')
  assert.ok(it.x > h.x, 'is past her after ' + (w.time - from))
  assert.ok(run('', second * 10, () => it.spot === errand.stops[1]))
})

test('What is shut stops them on their route, unless they know a way past it', () => {
  const box = (it) => ({ left: it.x - 5, top: it.y - 40, right: it.x + 5, bottom: it.y })
  const bar = { kind: { name: 'bar', box }, w: 10, h: 40 }
  const ways = { bar: false, none: true }
  for (const [name, stopped] of Object.entries(ways)) {
    const route = { ...errand, passes: ({ kind }) => kind.name === name }
    const map = lane({ a: fen({ route }), b: bar }, 'a..........b')
    const { thing, run } = open(map, spot(30))
    run('', second * 14)
    const it = thing('fen')
    assert.equal(it.x < spot(13).x, stopped, name + ': ' + it.x)
  }
})

test('Who waits for ever goes on as soon as she steps aside', () => {
  const route = { ...errand, waits: true, excuse: false }
  const { thing, run, w, h } = open(lane({ a: fen({ route }) }), spot(10))
  const it = thing('fen')
  run('', second * 9)
  assert.equal(w.line, null)
  assert.ok(it.x < h.x)
  run('right+jump', 40)
  run('right', second * 2)
  assert.ok(it.x > spot(10).x)
})

test('A crate is climbed, and where the bridge is missing they wait for it', () => {
  const bridge = {
    kind: {
      box: (it) => (it.shut ? [] : { left: it.x - 24, top: it.y, right: it.x + 24, bottom: it.y + 6 }),
    },
    shut: true,
    id: 'bridge',
    free: true,
  }
  const floor = '#'.repeat(14) + '...' + '#'.repeat(23)
  const pit = lane({ a: fen(), c: crate({ id: 'crate' }), b: bridge }, 'a....c.......b', floor)
  // Deep enough that nobody steps down there.
  pit.rooms[0].map = pit.rooms[0].map
    .split('\n')
    .map((one, n) => (n > 16 && n < 19 ? floor : one))
    .join('\n')
  const { thing, run } = open(pit, spot(3))
  const it = thing('fen')
  let highest = Infinity
  run('', second * 9, () => void (highest = Math.min(highest, it.y)))
  assert.ok(highest <= spot(0).y - 12, 'went over the crate')
  assert.ok(it.x < spot(14).x, 'waits at the edge')
  assert.equal(it.y, spot(0).y)
  thing('bridge').shut = false
  assert.ok(run('', second * 9, () => it.spot === errand.stops[1]))
})

test('What is carried is set down on arriving, and without a chair nobody sits', () => {
  const game = street(17.02, at(60, 0, 7))
  const { thing, run, w } = game
  const toma = thing('toma')
  assert.equal(poseOf(toma, w).act, 'carry')
  assert.equal(poseOf(toma, w).holds, 'parcel')
  const sitting = street(19, at(60, 0, 7))
  const him = sitting.thing('toma')
  const pose = poseOf(him, sitting.w)
  assert.ok(pose.seat > 5 && pose.seat < 14 && pose.job === 'drinks')
  sitting.w.remove(sitting.thing('chair'))
  sitting.run('', 2)
  assert.equal(poseOf(him, sitting.w).seat, undefined)
  run()
})

test('A ladder is climbed hand over hand, up and down', () => {
  const route = {
    clock: (w) => w.time % 40,
    every: 40,
    stops: [
      { at: 0 },
      { at: 1, to: [10, -5], by: [[8, 0], { straight: [8, -5] }] },
      { at: 20, by: [[8, -5], { straight: [8, 0] }] },
    ],
  }
  const den = lane({ a: person({ id: 'fen', look: 'fen', route }) })
  den.rooms[0].map = den.rooms[0].map
    .split('\n')
    .map((one, n) =>
      n === 11
        ? one.slice(0, 10) + '$===' + one.slice(14)
        : n > 11 && n < 16
          ? one.slice(0, 10) + '|' + one.slice(11)
          : one,
    )
    .join('\n')
  const { thing, run, w } = open(den, spot(20))
  const it = thing('fen')
  const seen = new Set()
  const watch = () => void seen.add(poseOf(it, w).act)
  assert.ok(run('', second * 15, () => (watch(), it.spot === route.stops[1])))
  assert.ok(it.y <= spot(0).y - 78, String(it.y))
  assert.ok(seen.has('climb'))
  assert.ok(run('', second * 30, () => it.spot === route.stops[2]))
  assert.equal(it.y, spot(0).y)
})

test('A clock that runs backwards takes them back along the same places', () => {
  const { thing, run, w } = open(bench, at(20, 2))
  const otis = thing('otis')
  const seen = new Map()
  const look = () => [otis.x, otis.y, poseOf(otis, w).act, poseOf(otis, w).n, otis.dir].join()
  for (let t = 0; t <= 30; t += 0.25) {
    supper.now = t
    run()
    seen.set(t, look())
  }
  assert.ok(new Set(seen.values()).size > 30)
  for (let t = 30; t >= 0; t -= 0.25) {
    supper.now = t
    run()
    assert.equal(look(), seen.get(t), 'at ' + t)
  }
})

test('Another visit, another place, and once nobody', () => {
  const { thing, run, w } = open(bench, at(26, 2))
  const odile = thing('odile')
  let visits = 0
  w.visits = () => visits
  run()
  assert.equal(odile.x, at(20).x)
  visits = 1
  run()
  assert.equal(odile.x, at(24).x)
  assert.equal(poseOf(odile, w).act, 'wave')
  visits = 2
  run('', 2)
  assert.equal(odile.kind.prompt(odile, w), null)
})

const letter = (name) => ['letter:' + name]
const press = ({ run }) => {
  run('use')
  run('', 2)
}

test('A letter is held out, opened, read and put away, and then it is so everywhere', () => {
  const game = open(bench, { ...at(5, 1), found: letter('fen') })
  const { thing, run, w, h, events } = game
  const it = thing('fen')
  run('', 20)
  assert.equal(poseOf(it, w).act, 'ask')
  assert.equal(w.target(h).label, 'Give')
  press(game)
  const acts = new Set()
  assert.ok(run('', second * 6, () => (acts.add(poseOf(it, w).job), w.found.has('sent:fen'))))
  assert.ok(acts.has('opens') && acts.has('reads'))
  run('', 2)
  assert.ok(events.includes('found'), 'it was saved')
  assert.ok(w.found.has('item:lamp'))
  assert.ok(w.kept(thing('letter-fen')))
  run('', 2)
  assert.equal(w.line.text, 'Somebody has spelled me right.')
  run('', second * 9)
  assert.equal(w.target(h).label, 'Talk')
  // Loaded again it still lies there, and nobody asks for it twice.
  w.restore([...w.found], {})
  run('', 5)
  assert.ok(w.kept(thing('letter-fen')))
  assert.equal(w.target(h).label, 'Talk')
})

test('What hangs on the wall can be read by her too, and what flew away cannot', () => {
  const paper = (stays) => letterFor({ who: 'fen', stays }).open
  assert.deepEqual(['pinned', 'open', 'framed', 'plane', 'none'].map(paper), [
    true,
    true,
    true,
    false,
    false,
  ])
  const game = open(bench, { ...at(5, 1), found: letter('fen') })
  const { w, thing } = game
  const place = thing('letter-fen')
  assert.equal(place.kind.prompt(place, w), null)
  w.keep(place)
  assert.equal(place.kind.prompt(place, w), 'Read')
  assert.equal(place.kind.use(place, w), 'read')
  assert.match(spoken(w), /freight train/)
})

test('She goes in the middle of it: the letter is still hers, and the thanks wait', () => {
  const game = open(bench, { ...at(5, 1), found: letter('fen') })
  const { thing, run, w, h, land } = game
  const it = thing('fen')
  run()
  press(game)
  run('', second)
  assert.ok(it.paper)
  h.x = land.right - 40
  run('', 5)
  assert.equal(w.found.has('sent:fen'), false)
  h.x = at(5).x
  run('', 5)
  assert.equal(it.paper, null)
  assert.equal(w.target(h).label, 'Give')
  press(game)
  h.x = at(20).x
  run('', second * 5)
  assert.ok(w.found.has('sent:fen'))
  assert.equal(w.line, null)
  h.x = at(5).x
  run('', 5)
  press(game)
  assert.equal(w.line.text, 'Somebody has spelled me right.')
})

test('Asleep they take a letter all the same, and with full hands she can give one', () => {
  const night = open(bench, { ...at(15, 1), found: letter('mott') })
  const mott = night.thing('mott')
  night.run('', 5)
  assert.equal(mott.sleeping, true)
  press(night)
  night.run('', second * 2)
  assert.ok(night.w.found.has('sent:mott'))
  assert.equal(night.w.line.text, 'mm. post.')
  assert.equal(mott.sleeping, true)

  const game = open(bench, { ...at(66, 1), found: letter('fen') })
  const { run, w, h } = game
  press(game)
  assert.equal(w.carried, game.thing('box'))
  h.x = at(5).x
  h.y = at(5, 1).y
  run('', 5)
  assert.equal(w.target(h).label, 'Give')
  press(game)
  run('', second * 5)
  assert.ok(w.found.has('sent:fen'))
  assert.equal(w.carried, game.thing('box'))
})

test('One letter for two: whoever of them is nearer takes it', () => {
  for (const col of [26, 32]) {
    const game = open(bench, { ...at(col, 1), found: letter('calwyn') })
    game.run('', 3)
    press(game)
    game.run('', second * 5)
    assert.ok(game.w.found.has('sent:calwyn'), 'from ' + col)
    assert.equal(game.w.line.it.name, col === 26 ? 'cal' : 'wyn')
    game.run('', second * 6)
    for (const name of ['cal', 'wyn'])
      assert.equal(game.thing(name).kind.prompt(game.thing(name), game.w), 'Talk')
  }
})

test('A keepsake is put on and stays on', () => {
  const game = open(bench, { ...at(26, 1), found: ['item:cap'] })
  const { thing, run, w } = game
  const cal = thing('cal')
  run('', 3)
  assert.equal(poseOf(cal, w).wears, undefined)
  press(game)
  run('', second * 2)
  assert.equal(poseOf(cal, w).wears, 'cap')
  assert.ok(w.on(game.land, 'given-cap') && w.found.has('item:cap'))
  w.restore([...w.found], {})
  run('', 3)
  assert.equal(poseOf(cal, w).wears, 'cap')
})

test('Where nobody is there, she posts it herself', () => {
  const game = open(bench, { ...at(72, 1), found: letter('arrow') })
  const { run, w, h, events } = game
  run()
  assert.equal(w.target(h).label, 'Post')
  press(game)
  assert.ok(w.found.has('sent:arrow') && events.includes('found'))
  assert.notEqual(w.target(h)?.label, 'Post')
})

test('Pim has more in his bag the more she has brought round, and nothing twice', () => {
  const game = open(bench, at(74, 1))
  const { run, w } = game
  run('', 3)
  press(game)
  run('', second * 4)
  assert.deepEqual(bagOf(w), [])
  assert.ok(w.found.has('letter:toma') && w.found.has('letter:hob') && !w.found.has('letter:osa'))
  for (const name of ['toma', 'fen']) w.found.add('sent:' + name)
  assert.deepEqual(handOver(w), ['osa', 'ada', 'bram', 'ash', 'ori'])
  for (const name of ['una', 'mott', 'ren', 'hob']) w.found.add('sent:' + name)
  assert.deepEqual(handOver(w), ['calwyn', 'luz', 'sol', 'arrow'])
  for (const name of ['osa', 'ada', 'bram', 'ash', 'ori', 'calwyn', 'luz', 'sol', 'arrow']) {
    assert.deepEqual(bagOf(w), [])
    w.found.add('sent:' + name)
  }
  assert.deepEqual(handOver(w), ['nell'])
  w.found.add('sent:nell')
  assert.deepEqual(handOver(w), ['pim'])
})

test('Nobody says the same twice in a row, and texts can come from the land by name', () => {
  const game = open(bench, at(49, 1))
  const { run, w } = game
  press(game)
  assert.equal(w.line.text, 'Come round this side.')
  run('', second * 12)
  assert.equal(w.line, null)
  press(game)
  assert.equal(w.line, null)
  run('', second * 25)
  press(game)
  assert.equal(w.line.text, 'Come round this side.')
  const lost = lane({ a: person({ id: 'fen', look: 'fen', says: [{ line: 'nowhere' }] }) })
  assert.throws(() => open(lost, spot(3)).run(), /nowhere/)
})

test('Holding E lets a long talk go by, and a jump is a jump', () => {
  const says = [['One long line that takes its time.', 'And one more of them.', 'And the last.']]
  const quick = open(lane({ a: person({ id: 'fen', look: 'fen', says }) }), spot(3))
  assert.ok(quick.run('use', second * 2, () => quick.thing('fen').talks === 1))
  const game = open(lane({ a: person({ id: 'fen', look: 'fen', says }) }), spot(3))
  press(game)
  const { y } = game.h
  game.run('jump', 12)
  assert.ok(game.h.y < y - 10)
  assert.ok(game.w.line)
})

test('What was cut off when she went back to her fire is said again from the beginning', () => {
  const says = [['The first thing there is to say.', 'And its end.'], ['The second thing.']]
  const game = open(lane({ a: person({ id: 'fen', look: 'fen', says }) }), spot(3))
  const { w, run, thing } = game
  press(game)
  run('', 10)
  interrupt(w)
  assert.equal(w.line, null)
  run('', 2)
  assert.equal(thing('fen').talks, 0)
  press(game)
  assert.equal(w.line.text, says[0][0])
  // Read to the end it is not said again.
  run('', second * 12)
  assert.equal(thing('fen').talks, 1)
  press(game)
  assert.equal(w.line.text, says[1][0])
})

test('Two of them talk to each other when she sits down near, and stop for her', () => {
  const { run, w, thing } = open(bench, at(23, 1))
  const heard = []
  run('down', second * 60, () => {
    if (w.line && heard.at(-1)?.[1] !== w.line.text) heard.push([w.line.it.name, w.line.text])
    return heard.length > 1 && heard.at(-1)[0] === 'wyn'
  })
  assert.deepEqual(heard.slice(-2), [
    ['cal', 'One minute to.'],
    ['wyn', 'So it was yesterday.'],
  ])
  assert.ok(thing('wyn'))
})

test('Whoever is only there on the old page says nothing to somebody who does not see them', () => {
  for (const [era, said] of [
    ['now', 'Oh, it is you.'],
    ['then', undefined],
  ]) {
    const { w, h, land, run } = open(bench, { ...at(4), found: [] })
    run('', 20)
    const says = [{ hail: true, say: 'Oh, it is you.' }]
    w.add(land, {
      ...person({ id: 'long-ago', look: 'una', says, mutters: ['Tea.'] }),
      era,
      x: h.x + 40,
      y: h.y,
    })
    run('', second)
    assert.equal(w.line?.it.name === 'long-ago' ? w.line.text : undefined, said, era)
    run('', 40 * second, () => w.line?.murmur && w.line.it.name === 'long-ago')
    assert.equal(!!w.line, era === 'now')
  }
})

test('Every look can do everything, in every pose and with everything on', () => {
  const nothing = new Proxy(() => nothing, {
    get: (_, name) => (name === 'width' ? 1 : nothing),
    set: () => true,
  })
  const before = globalThis.document
  globalThis.document = /** @type {any} */ ({ createElement: () => ({ getContext: () => nothing }) })
  const still = { gaze: 0, turn: false, seen: false, blink: false, mouth: 1, n: 3 }
  const poses = [
    ...['idle', 'work', 'ask', 'wave', 'point', 'carry', 'lie'].map((act) => ({ act })),
    ...[0, 1, 2, 3].map((step) => ({ act: 'walk', step })),
    { act: 'climb', step: 1 },
    { act: 'sit', seat: 0 },
    { act: 'doze', seat: 9 },
    ...Object.keys(jobs).map((job) => ({ act: 'work', job })),
  ]
  try {
    for (const one of Object.values(looks))
      for (const pose of poses)
        one.show(nothing, 0, 0, { ...still, ...pose, wears: 'hat cap nightcap full' }, -1)
  } finally {
    globalThis.document = before
  }
})

test('They stand and walk on ground that bends, on their own page, and up to a wall', () => {
  const bough = {
    kind: { floor: (it, x) => it.y - 96 + Math.round((x - it.x) / 40), always: true },
    w: 400,
    h: 8,
    id: 'bough',
    free: true,
  }
  const toma = person({ id: 'toma', look: 'toma', strolls: [-3, 3] })
  const { thing, run, w } = open(lane({ a: { ...toma, dy: -104 }, b: bough }, '........b.a'), spot(30))
  const it = thing('toma')
  const seen = new Set()
  run('', second * 40, () => void seen.add(it.x))
  assert.ok(Math.abs(it.y - bough.kind.floor(thing('bough'), it.x)) <= 1, 'stands at ' + it.y)
  assert.equal(it.under === thing('bough'), true)
  assert.ok(Math.max(...seen) - Math.min(...seen) > 90, 'walks about on it')
  assert.equal(w.floors.length, 1)

  // A hole that is only there today does not swallow whoever lives on the old page.
  const now = '#'.repeat(6) + '......' + '#'.repeat(28)
  const pit = lane({ a: person({ id: 'nell', look: 'nell', era: 'then', strolls: [0, 9] }) }, '.a', now)
  pit.rooms[0].then = [{ at: [0, 16], map: '#'.repeat(40) }]
  const past = open(pit, spot(20))
  assert.ok(past.run('', second * 20, () => past.thing('nell').x > spot(10).x))
  assert.equal(past.thing('nell').y, spot(0).y)
})

test('However tall somebody is, they get through whatever is two squares high, and past what she left there', () => {
  const mott = person({ id: 'mott', look: 'mott', at: [{ to: [12, 0] }] })
  const low = lane({ a: mott, b: crate({ id: 'box' }) }, '....a....b')
  low.rooms[0].map = low.rooms[0].map
    .split('\n')
    .map((line, n) => (n > 9 && n < 14 ? line.slice(0, 8) + '=====' + line.slice(13) : line))
    .join('\n')
  const { thing, run } = open(low, spot(24))
  const it = thing('mott')
  run('', 5)
  it.x = spot(4).x
  run('', second * 8)
  assert.ok(it.h > 32, 'tall')
  assert.ok(Math.abs(it.x - spot(18).x) < 2, 'came to ' + (it.x - spot(0).x) / 16)
})

test('On a route nobody walks where a page has opened a gap, and nobody hangs over it', () => {
  const walls = Array(3).fill('#'.repeat(40))
  const gap = '#'.repeat(14) + '.....' + '#'.repeat(21)
  const street = lane({ a: fen() })
  street.page = (x, y, w, land) => (land.state.open ? 'open' : 'now')
  street.rooms[0].pages = { open: [{ at: [0, 16], map: [gap, gap, ...walls.slice(1)].join('\n') }] }
  const { thing, run, land, w } = open(street, spot(26))
  const it = thing('fen')
  assert.ok(run('', second * 9, () => it.x > spot(8).x))
  assert.equal(w.change(land, { open: true }), true)
  run('', second * 9)
  assert.ok(it.x < spot(14).x && it.x > spot(12).x, 'stands at ' + it.x)
  assert.equal(it.y, spot(0).y)
  w.change(land, { open: false })
  assert.ok(run('', second * 9, () => it.x > spot(16).x))
  w.change(land, { open: true })
  run('', second * 2)
  assert.equal(it.y, spot(0).y + 32, 'fell in where the ground went away')
  w.change(land, { open: false }, { if: 'let' })
  assert.ok(run('', second * 12, () => it.spot === errand.stops[1]))
})

test('A route leads over a bough, and only one of all ways is looked up in a step', () => {
  const bough = {
    kind: { floor: (it, x) => it.y + Math.round(10 * Math.cos((x - it.x) / 27)), always: true },
    w: 82,
    h: 8,
    id: 'bough',
    free: true,
  }
  const floor = '#'.repeat(14) + '.....' + '#'.repeat(21)
  const pit = lane({ a: fen(), b: bough, c: fen({ id: 'una' }) }, 'a....c'.padEnd(14, '.') + 'b')
  pit.rooms[0].map = pit.rooms[0].map
    .split('\n')
    .map((one, n) => (n > 15 && n < 19 ? floor : one))
    .join('\n')
  const { thing, run } = open(pit, spot(30))
  const [it, una] = [thing('fen'), thing('una')]
  const known = () => [it, una].map((one) => [...one.plans.values()][0].ways.length).join()
  run()
  assert.equal(known(), '2,1')
  assert.equal(una.x, una.homeX, 'is there before the way is known')
  run()
  assert.equal(known(), '2,2')
  let lowest = 0
  assert.ok(run('', second * 14, () => ((lowest = Math.max(lowest, it.y)), it.spot === errand.stops[1])))
  assert.ok(lowest > spot(0).y + 6, 'follows its bend')
})

test('Somebody without a route opens a door on their way as well', () => {
  const at = [{ when: 'called', to: [14, 0] }]
  const { thing, run, w, land } = open(
    lane({ a: person({ id: 'fen', look: 'fen', at }), d: door({ id: 'door' }) }, 'a......d'),
    spot(4),
  )
  run('', 10)
  w.set(land, 'called', true)
  let through = false
  const fen = thing('fen')
  const passes = () => {
    through ||= !thing('door').shut && Math.abs(fen.x - thing('door').x) < 5
    return fen.x >= spot(15).x
  }
  assert.ok(run('', second * 12, passes), 'stands at ' + fen.x)
  assert.ok(through)
  run('', second)
  assert.equal(thing('door').shut, true)
})

// ---- what is owed, and where a gift goes

const saved = (game) => JSON.parse(JSON.stringify(lands().keep(game.w)))
const many = (game, name) =>
  [...game.w.lands.values()].flatMap(({ things }) => things.filter((it) => !it.gone && it.name === name))
/** Somebody who wants a crate and has much to say before the key comes. */
const mott = () =>
  person({
    id: 'mott',
    look: 'mott',
    says: ['Hello.'],
    wants: {
      crate: {
        say: ['For me? It is what I have been looking for all these many years.', 'Here is the key.'],
        sets: 'thanked',
        gives: 'item:key',
      },
    },
  })
/** She has put the crate into his hands and he has begun to speak. */
function handed() {
  const game = open(lane({ a: mott(), c: crate({ id: 'crate' }) }, 'c.......a'), spot(2))
  const { run, h, thing, w } = game
  run('', 30)
  run('use', 2)
  run('right', 200, () => Math.abs(h.x - thing('mott').x) < 20)
  run('', 30)
  run('use', 2)
  run('', 20)
  assert.equal(w.carried, null)
  assert.equal(w.found.has('item:key'), false)
  return game
}

test('Whoever took something and was left in the middle of his thanks still owes them, and pays', () => {
  const { run, h, thing, w, land } = handed()
  run('right', 200)
  assert.equal(thing('mott').telling, null)
  assert.equal(w.found.has('item:key'), false)
  run('', second * 10)
  run('left', 300, () => Math.abs(h.x - thing('mott').x) < 20)
  // He begins by himself, and E lets him go on.
  for (let n = 0; n < 6; n++) {
    run('', 240)
    run('use', 2)
  }
  assert.equal(w.found.has('item:key'), true)
  assert.equal(w.on(land, 'thanked'), true)
})

test('The game was closed while he thanked her: he does it again, and the crate stays his', () => {
  const { found } = saved(handed())
  const { run, w, thing } = open(lane({ a: mott(), c: crate({ id: 'crate' }) }, 'c.......a'), {
    ...spot(9),
    found,
  })
  for (let n = 0; n < 6; n++) {
    run('', 240)
    run('use', 2)
  }
  assert.equal(w.found.has('item:key'), true)
  assert.equal(thing('crate') === undefined, true)
})

test('A thing that is the reward for a letter is there again after loading', () => {
  const place = () =>
    lane(
      {
        a: person({ id: 'fen', look: 'fen' }),
        L: letterFor({ who: 'fen', reward: jar({ id: 'prize' }) }),
      },
      'a..L',
    )
  const game = open(place(), { ...spot(1), found: ['letter:fen'] })
  game.run('', 30)
  game.run('use', 2)
  game.run('', second * 8)
  assert.equal(many(game, 'prize').length, 1)
  const again = open(place(), { ...spot(1), found: saved(game).found })
  again.run('', 60)
  assert.equal(many(again, 'prize').length, 1)
})

/** A giver in one land, somebody who wants the gift and a niche for it in the next. */
const giver = () =>
  lane({ a: person({ id: 'giver', look: 'mott', says: [{ say: 'Take it.', gives: jar() }] }) })
const taker = () => ({
  ...lane(
    {
      p: person({ id: 'taker', look: 'fen', wants: { jar: { say: 'Oh.', sets: 'jammed' } } }),
      r: rest({ id: 'niche', takes: 'jar', sets: 'full', keep: true, look: 'pedestal' }),
    },
    '....p.......r',
  ),
  id: 'next',
  at: [56640, 6404],
})
for (const [how, col] of [
  ['person', 5],
  ['niche', 13],
])
  test(
    'A gift that went to a ' + how + ' in another land is there after loading, and nowhere else',
    () => {
      const game = open(giver(), spot(3))
      const { w, h, g, run } = game
      w.raise(taker())
      run('', 30)
      run('use', 2)
      run('', second * 3)
      const [gift] = many(game, 'giver-jar')
      h.x = gift.x
      run('', 5)
      run('use', 2)
      run('', 5)
      assert.equal(w.carried === gift, true)
      const there = { land: 'next', x: spot(40 + col).x, y: spot(0).y }
      lands().visit(g, there)
      run('', 30)
      run('use', 2)
      run('', second * 4)
      const again = open(giver(), { ...spot(20), found: saved(game).found })
      again.w.raise(taker())
      again.run('', second)
      lands().visit(again.g, there)
      again.run('', second)
      const left = many(again, 'giver-jar')
      const niche = again.w.lands.get('next').things.find((it) => it.name === 'niche')
      assert.equal(left.length, how === 'niche' ? 1 : 0)
      assert.equal(niche.has === (left[0] ?? null), true)
    },
  )

test('What was given is known by what it is, wherever its beat stands in the list', () => {
  const beat = { say: 'Take it.', gives: jar({ id: 'prize' }) }
  const found = ['lane/fen/gave/prize']
  const { run, w, thing } = open(
    lane({ a: person({ id: 'fen', look: 'fen', says: [{ say: 'New.', gives: 'item:new' }, beat] }) }),
    { ...spot(1), found },
  )
  run('', 30)
  for (let n = 0; n < 4; n++) {
    run('use', 2)
    run('', second * 3)
  }
  assert.equal(w.found.has('item:new'), true)
  assert.equal(!!thing('prize'), true)
  assert.throws(
    () => person({ id: 'fen', look: 'fen', says: [{ gives: jar() }, { gives: jar() }] }),
    /fen gives "jar" twice/,
  )
})

test('Something they say themselves may come to be so while she is there', () => {
  const says = [
    { say: 'Now it is on.', hail: 'now', when: 'lamp', once: true },
    { say: 'It is on.', hail: true, when: 'lamp' },
  ]
  const game = open(lane({ a: person({ id: 'fen', look: 'fen', says }) }), spot(3))
  game.run('', second * 3)
  assert.equal(game.w.line, null)
  game.w.set(game.land, 'lamp', true)
  assert.ok(game.run('', second, () => game.w.line?.text === 'Now it is on.'))
  assert.ok(
    !game.run('', second * 12, () => game.w.line?.text === 'It is on.'),
    'for that she comes again',
  )
})
