import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/deadair/index.js'
import { slip, tune } from '../../src/lands/deadair/channels.js'
import { hatched } from '../../src/lands/deadair/animals.js'
import { partOf } from '../../src/lands/deadair/parts/episode.js'
import { toys } from '../../src/lands/deadair/toys/index.js'

// Whoever lives in Dead Air, and what there is to find in it: every secret with keys, what a save keeps of them, and
// what has changed when she comes back on another day.
const X = (col) => def.at[0] + 16 * col
const Y = (row) => def.at[1] + 16 * row
const colOf = (x) => (x - def.at[0]) / 16
const rowOf = (y) => (y - def.at[1]) / 16

/** Her on the floor of a row, with the knob where a player has turned it, and a few habits. */
function there(col, floor, knob = 1, more = {}) {
  const world = open('deadair', { x: X(col) + 8, y: Y(floor) - 2, ...more })
  const { w, h, land, run, thing } = world
  if (more.visits) w.recount({ deadair: more.visits })
  if (knob !== 1) tune(land, w, knob)
  run('', 60)
  const where = () => `${colOf(h.x).toFixed(1)},${rowOf(h.y).toFixed(1)}`
  const to = (goal, keys = '') => {
    const way = goal > colOf(h.x) ? 'right' : 'left'
    const done = () => (way === 'right' ? h.x >= X(goal) : h.x <= X(goal))
    assert.ok(run([way, keys].filter(Boolean).join('+'), 900, done), `to ${goal}: ${where()}`)
    run('', 12)
  }
  const use = (ticks = 60) => {
    run('use', 1)
    run('', ticks)
  }
  const set = (goal, row) => {
    Object.assign(h, { x: X(goal) + 8, y: Y(row), vx: 0, vy: 0 })
    run('', 30)
  }
  const label = () => w.target(h)?.label
  /** Another day: everything is read again out of the save. */
  const reload = (visits = w.visits('deadair')) => {
    const kept = structuredClone(land.kept)
    w.restore([...w.found], { deadair: kept })
    w.recount({ deadair: visits })
    run('', 30)
  }
  return { ...world, where, to, use, set, label, reload, find: thing }
}

test('The lamp post burns once the square of snow is back, and lights the hatch', () => {
  const dark = there(94, 94)
  assert.equal(dark.find('lamp-post').clears, 0)
  const lit = there(94, 94, 1, { found: ['home:harbour-3', 'square:harbour-3'] })
  assert.ok(lit.find('lamp-post').clears > 90)
  const pools = lit.land.things.filter((it) => it.after === 'home:harbour-3')
  assert.ok(pools.length === 2 && pools.every((it) => it.clears > 40))
  lit.reload()
  assert.ok(lit.find('lamp-post').clears > 90, 'and after a save')
})

test('The square of the den comes to nobody through the rock, and completes the game on the blackboard', () => {
  const above = there(101, 94)
  above.run('down', 600)
  assert.ok(!above.w.found.has('square:deadair-1'))
  const { w, h, run, find, set, reload } = there(101, 94, 1, { found: ['on:deadair/two'] })
  assert.ok(
    run('', 200, () => h.y > Y(97)),
    'the hatch is open',
  )
  run('down', 1200, () => w.found.has('square:deadair-1'))
  assert.ok(w.found.has('square:deadair-1'))
  const picture = find('test-picture')
  assert.equal(picture.move ?? 0, 0)
  // It comes along behind her.
  set(127, 96)
  assert.ok(
    run('', 2400, () => w.found.has('home:deadair-1')),
    'it leaps into the picture',
  )
  // One move for every while in which nobody looks.
  h.dir = 1
  run('', 1500)
  assert.ok(picture.move >= 1, String(picture.move))
  reload()
  assert.ok(find('hole:deadair-1')?.filled !== null)
})

test('The radio in the Dead Spot listens to one tune, and gives back what was behind its dial', () => {
  const { w, h, run, find } = there(110, 36)
  run('down', 600)
  assert.ok(!w.found.has('square:deadair-2'), 'before it there is only something colourful in the dial')
  w.call('tune:lullaby', h.x, h.y - 20, h)
  run('', 900)
  assert.ok(!w.on(find('radio-box').land, 'radio'))
  w.call('tune:starlight', h.x, h.y - 20, h)
  assert.ok(run('', 1500, () => w.on(find('radio-box').land, 'radio')))
  run('down', 1800, () => w.found.has('square:deadair-2'))
  assert.ok(w.found.has('square:deadair-2'))
})

test('The stay wire hums for twenty seconds, and the snow keeps away from her for as long', () => {
  const { w, h, land, run, find, use, set, label } = there(121, 16, 1, { found: ['item:fork'] })
  assert.equal(label(), 'Strike')
  use(340)
  assert.ok(w.on(land, 'hums'))
  const clear = find('stay-heard')
  assert.ok(clear.clears > 140, String(clear.clears))
  set(140, 16)
  assert.ok(Math.abs(clear.x - h.x) < 8, 'it goes with her')
  run('', 120 * 22)
  assert.ok(!w.on(land, 'hums') && clear.clears === 0)
  assert.ok(w.found.has('deadair/stay-heard'))
  const without = there(121, 16)
  without.use(240)
  assert.ok(!without.w.on(without.land, 'hums'))
})

test('Out of the passing cage she can step into the niche between two floors, and read what lies there', () => {
  const { w, h, run, use, set, where, label } = there(134, 56, 1, { found: ['on:deadair/cage'] })
  assert.equal(label(), 'Call')
  use(1300)
  set(139, 56)
  assert.equal(label(), 'Ride')
  use(20)
  assert.ok(h.ride, where())
  run('up', 30)
  assert.ok(
    run('', 400, () => h.y < Y(46) + 6),
    where(),
  )
  run('left', 40)
  assert.ok(!h.ride && Math.abs(h.y - Y(46)) < 2, where())
  run('left', 30)
  run('', 20)
  assert.equal(label(), 'Read')
  use()
  assert.ok(
    [...w.found].some((name) => name.includes('visitors-7')),
    [...w.found].join(' '),
  )
})

test('Between two floors where there is no niche, Left does nothing', () => {
  const { h, run, use, set } = there(134, 72, 1, { found: ['on:deadair/cage'] })
  use(900)
  set(139, 72)
  use(20)
  run('up', 60)
  run('left', 30)
  assert.ok(h.ride)
})

test('Green room: whoever waits in the hide for the Quiz is behind its curtain', () => {
  const { w, h, land, run, find, to, use, where } = there(53, 76, 3)
  tune(land, w, 4)
  run('', 60)
  run('right', 200)
  assert.ok(colOf(h.x) < 56, 'the curtain is shut: ' + where())
  to(52.5)
  run('', 60)
  assert.ok(w.found.has('odd:deadair'))
  // The sandwich belongs to the Quiz, and one can take it along.
  to(54.6)
  const sandwich = find('sandwich')
  for (let i = 0; i < 4 && w.carried !== sandwich; i++) use(30)
  assert.ok(w.carried === sandwich, w.target(h)?.label)
  tune(land, w, 1)
  run('', 60)
  to(55)
  assert.ok(w.carried === sandwich, 'and out again: ' + where())
})

test('A sandwich under the starlings, and for a minute they have no ears', () => {
  const { w, h, land, run, find, set } = there(129, 28, 4)
  const birds = find('birds-left')
  const sandwich = find('sandwich')
  Object.assign(sandwich, { x: X(130), y: Y(28), flying: true, moved: true })
  run('', 60)
  assert.ok(birds.full > 50, String(birds.full))
  assert.ok(Math.abs(sandwich.x - X(54)) < 32, 'the next one lies on the plate')
  w.call('bell', h.x, h.y - 20, h)
  run('', 60)
  assert.equal(birds.up, null)
  assert.equal(land.state.shown, 'quiz')
  set(131, 28)
  run('', 120 * 60)
  w.call('bell', h.x, h.y - 20, h)
  run('', 20)
  assert.ok(birds.up !== null, 'and then they have')
})

test('Cloud nine: the cloud lifts her from the gangway, and the weather man asks about the lemonade', () => {
  const { w, h, land, run, to, use, label, where, find } = there(95, 54, 4)
  // The birds are up: the Quiz gives way to the Weather, and the bank stands where she stood.
  slip(land, w, true)
  run('', 120)
  assert.ok(rowOf(h.y) <= 46.1, where())
  to(99.4)
  assert.equal(label(), 'Take')
  use()
  assert.ok(w.on(land, 'cloud-nine'))
  const man = find('weather-man')
  assert.ok(man.says.some((beat) => beat.when === 'cloud-nine'))
})

test('A sun in the nest: two visits later three goslings, and it stays so', () => {
  const { w, land, run, find, reload } = there(84, 76, 3, { visits: 3, found: ['deadair/goose'] })
  const valve = find('valve-n')
  valve.x = X(50)
  const sun = find('sun')
  const nest = find('goose')
  Object.assign(sun, {
    x: nest.x,
    y: nest.y - 7,
    moved: true,
    flying: false,
    channel: 3,
    page: 'nature',
  })
  run('', 20)
  assert.equal(land.kept.brood, w.visits('deadair'))
  assert.ok(!hatched(w))
  // Coming back counts as a visit itself.
  reload(land.kept.brood)
  assert.ok(!hatched(w))
  reload(land.kept.brood + 1)
  assert.ok(hatched(w))
  assert.equal(find('goslings').all.length, 3)
})

test('The Serial goes on: the kettle boils, and then there is a new part on every visit', () => {
  const { w, h, land, run, find, reload } = there(77, 68, 2, { visits: 2 })
  assert.equal(partOf(w, land), null)
  w.set(land, 'carrier', true, true)
  run('', 5)
  assert.equal(partOf(w, land), 'boiling')
  run('', 400)
  assert.equal(land.state.kitchen.mode, 'part')
  const seen = ['boiling']
  const first = land.kept.serial
  for (let n = 1; n < 6; n++) {
    reload(first + n - 1)
    seen.push(partOf(w, land))
  }
  assert.deepEqual(seen, ['boiling', 'paint', 'post', 'cat', 'roof', 'paint'])
  reload(first + 3)
  // Nobody sees them climb: she comes up from First Snow.
  Object.assign(h, { x: X(101) + 8, y: Y(94) - 2, vx: 0, vy: 0 })
  run('', 300)
  assert.ok(rowOf(find('reader').y) < 49 && rowOf(find('cook').y) < 49, 'they sit on the roof')
})

test('Behind the snow somebody lifts a lamp once she sits by the set', () => {
  const { w, run } = there(93, 94)
  run('down', 200)
  assert.ok(!w.found.has('lantern:deadair'))
  run('down', 700)
  assert.ok(w.found.has('lantern:deadair'), [...w.found].join(' '))
})

test('The old page: a girl on a stool, a note in a wardrobe, and one on a desk', () => {
  const { w, h, run, use, set } = there(120, 96, 1, { gear: ['handheld'] })
  h.dir = 1
  run('use', 1)
  run('use', 1500, () => w.found.has('girl:deadair'))
  assert.ok(w.found.has('girl:deadair'), [...w.found].join(' '))
  run('', 60)
  // Through the wall behind the ledge, holding E.
  set(49, 60)
  run('left', 2)
  run('', 2)
  run('use', 30)
  run('use+left', 240, () => h.x < X(45.4))
  assert.ok(h.old && h.x < X(46), colOf(h.x).toFixed(1))
  // A tap of E, still inside: she reads what hangs there.
  run('', 2)
  assert.ok(w.found.has('girl:deadair'))
})

const small = toys.flat(Infinity).filter((it) => it.lasts && it.does)
const channels = { now: 1, serial: 2, nature: 3, quiz: 4 }

test('Every small thing to touch answers, and none of them says a word', () => {
  // Keep each stage alive without layering dummy prompts over the rail, panel and levers.
  assert.equal(small.length, 28)
  for (const page of Object.keys(channels)) {
    const seen = small.filter((it) => it.page === page)
    assert.equal(seen.length, 3, page)
  }
  for (const { id, page, square, when } of small) {
    const [col, row] = square
    const found = when ? ['on:deadair/' + when] : []
    const { w, h, run, find, set } = there(col, row + 1, channels[page] ?? 1, { found })
    const it = find(id)
    set(colOf(it.x) - 0.5, rowOf(it.y))
    Object.assign(h, { x: it.x, y: it.y })
    const one = w.awake.includes(it) && it.kind.prompt(it, w)
    assert.ok(one, id + ' does not ask to be touched')
    w.paper = null
    it.kind.use(it, w, h)
    run('', 3)
    assert.ok(it.times === 1 && it.clears > 20, id)
    assert.ok(!w.paper, id)
    run('', Math.ceil(it.lasts * 120) + 5)
    assert.equal(it.clears, 0, id + ' is covered by the snow again')
  }
})

test('Mice of noise come to whoever stands, close to whoever sits, and nobody who walks has seen them', () => {
  const { h, run, find } = there(104, 94)
  const mice = find('snow-mice')
  run('right', 20)
  assert.ok(mice.all.every((one) => !one.out))
  run('', 700)
  assert.ok(mice.all.every((one) => one.out && Math.abs(one.x - h.x) > 30))
  run('down', 700)
  assert.ok(mice.all.some((one) => Math.abs(one.x - h.x) < 26))
  run('left', 100)
  run('left', 160)
  assert.ok(mice.all.filter((one) => one.out).length < 2)
})

test('What the land remembers stays small', () => {
  const props = def.things
    ? ['chair-left,1920,1184,4', 'chair-right,1936,1184,4', 'sun,1264,1184,4']
    : []
  const { land } = there(94, 94, 1, { kept: { props, brood: 3, serial: 4 } })
  assert.ok(JSON.stringify(land.kept).length < 200, JSON.stringify(land.kept))
})
