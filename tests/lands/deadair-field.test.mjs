import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/deadair/index.js'
import { tune } from '../../src/lands/deadair/channels.js'
import { beats, groups } from '../../src/lands/deadair/parts/glass.js'
import { noise } from '../../src/lands/deadair/look/screen.js'
import { field } from '../helpers/field.mjs'

const tools = ['item:ink', 'item:flag', 'item:fork', 'item:key', 'item:lens']
const row = (h) => (h.y - def.at[1]) / 16
const col = (h) => (h.x - def.at[0] - 8) / 16

// Choose the programme before the first tick. All changes after that
// go through her hands or the things she disturbed.
function on(x, y, n, options = {}) {
  const scene = field(def, x, y, { settle: 0, gear: ['umbrella'], found: tools, ...options })
  tune(scene.land, scene.w, n)
  scene.run('', 60)
  return scene
}

test('The steps stay on the Serial, the other fragments have gone into the set', () => {
  for (let n = 1; n <= 4; n++) {
    const { h, w, land, run } = on(88.5, 92, n, { calm: n === 4 })
    run('', 300)
    const [screen] = noise({ w, land, ox: h.x - 240, oy: h.y - 200, W: 480, H: 312 })
    assert.ok(screen.reception >= 0.75)
    assert.ok(screen.stays > 0.9)
    assert.equal(w.plane.boards(def.at[0] + 87 * 16, def.at[1] + 90 * 16), n === 2)
    for (let c = 90; c < 119; c++)
      assert.ok(!w.plane.filled(def.at[0] + c * 16 + 8, def.at[1] + 83 * 16, def.at[1] + 88 * 16))
  }
})

test('Four settled stations play a rhythm with the same spacing as the Dead Spot, even without motion', () => {
  const { land, thing, walk } = on(88.5, 92, 1, { calm: true })
  const drum = thing('grains')
  walk('use :70 use :70')
  assert.equal(drum.heard.size, 3)
  assert.ok(!land.state.decoded)
  walk('use :30')
  assert.equal(drum.heard.size, 3)
  walk(':80')
  assert.equal(drum.next, 1)
  walk(':500')
  assert.ok(land.state.decoded)
  assert.equal(drum.next, 6)
  assert.deepEqual(groups(beats.map((b) => b.when)), [3, 1, 2])
})

test('A tug rewinds one channel, a spring turns it forward after she leaves the set', () => {
  const { cast, land, run, walk } = on(88.5, 92, 1)
  assert.ok(cast().hit)
  assert.equal(land.state.shown, 'quiz')
  run('', 90)
  assert.ok(cast('key').hit)
  walk('right:76 :220')
  assert.equal(land.state.shown, 'quiz')
  run('', 90)
  assert.equal(land.state.shown, 'now')
})

test('A walker that hears a whistle waits past its departure and starts when ridden', () => {
  const { h, cast, thing, run, walk, w } = on(53, 60, 3)
  const one = thing('walker-1')
  assert.ok(cast('flag').hit)
  run('', 445)
  assert.equal(one.mode, 'waits')
  assert.ok(one.called)
  walk('right+jump:48 :72')
  assert.ok(w.rests(h.ground, one))
  assert.equal(one.called, 0)
  walk(':1650 right+jump:51 :100')
  assert.equal(row(h), 56)
  assert.ok(w.found.has('deadair/walker-1'))
})

test('Her whistle catches the right aerial in mid jump and makes a landing on the Weather', () => {
  const { h, cast, land, walk, run } = on(144.5, 36, 4)
  walk('right+jump:24 :72 right+jump:26')
  assert.equal(land.state.slip, 0)
  assert.ok(cast('flag').hit)
  run('', 110)
  assert.equal(land.state.shown, 'now')
  assert.equal(row(h), 29)
  assert.ok(h.ground)
  run('', 1000)
  assert.equal(land.state.shown, 'quiz')
})

test('A humming stem quiets the left birds without a sandwich or a crawl', () => {
  const { h, thing, cast, land, run } = on(135, 28, 4)
  run('left', 2)
  assert.ok(cast('fork').hit)
  run('left', 116)
  assert.ok(thing('birds-left').lull > 0)
  assert.equal(land.state.slip, 0)
  assert.equal(row(h), 28)
  assert.ok(col(h) < 125)
})

test('The glass under a goose is fast. Reflected light lets her move during the pause', () => {
  const { cast, thing, w, walk } = on(91, 72, 3)
  assert.ok(!cast().hit)
  assert.ok(!thing('valve-n').moved)
  assert.ok(cast('lens').hit)
  walk(':180 right:8 :12 use :60')
  assert.equal(w.carried?.name, 'valve-n')
  assert.ok(w.found.has('deadair/goose'))
})

test('A gust shifts the spare chair and the lamp comes away. Both moves survive a reload', () => {
  const { cast, thing, land, w, walk } = on(79, 68, 2)
  assert.equal(land.state.kitchen.mode, 'evening')
  assert.ok(cast('umbrella').hit)
  walk(':120 left:16 :14 use :100')
  assert.equal(w.carried?.name, 'valve-s')
  assert.ok(w.found.has('deadair/kitchen-lamp'))
  const back = on(79, 68, 2, { found: [...w.found], kept: structuredClone(land.kept) })
  assert.equal(back.land.state.kitchen.mode, 'polite')
  assert.equal(back.thing('chair-right').x, Math.round(thing('chair-right').x))
  assert.ok(back.thing('valve-s').moved)
})

test('A hooked sun leaves its post and can be recovered when the birds change the programme', () => {
  const { cast, thing, w, walk, land } = on(86, 54, 1)
  walk('left:6')
  assert.ok(cast().hit)
  assert.equal(thing('sun').channel, 0)
  walk(':240')
  assert.equal(land.state.shown, 'serial')
  walk('use :120')
  assert.equal(w.carried?.name, 'sun')
})

test('A delayed pull of the applause cord gives time to stand in the hollow before the cloud appears', () => {
  const { cast, has, w, land, walk } = on(86, 54, 4)
  assert.ok(cast('key').hit)
  walk('right:115')
  assert.equal(land.state.shown, 'quiz')
  assert.ok(!has('clap'))
  walk(':570 use :100')
  assert.equal(land.state.shown, 'now')
  assert.equal(w.carried?.name, 'valve-w')
})

test('After the first two answers her wet print counts for nobody only if she steps off', () => {
  const { cast, walk, has } = on(79, 74, 4, {
    found: [...tools, 'on:deadair/quiz-chair', 'on:deadair/quiz-sun'],
  })
  walk('left:23 :30')
  cast('ink')
  walk(':320')
  assert.ok(!has('answer'))
  walk('right:30 :350')
  assert.ok(has('answer'))
})

const fitted = (hole, channel, valve) => {
  const id = 'deadair/socket-' + hole + '-' + channel
  return [id, 'rest:' + id + '=deadair:valve-' + valve]
}

test('The fork finds a valve on another channel. It still has to be taken and fitted by hand', () => {
  const { cast, land, w, to, use, thing, has, run } = on(129, 16, 1, {
    found: [...tools, ...fitted(0, 2, 'w')],
  })
  assert.ok(cast('fork').hit)
  run('', 75)
  assert.equal(land.state.shown, 'serial')
  assert.equal(thing('socket-0-2').has?.name, 'valve-w')
  to(127)
  use()
  assert.equal(w.carried?.name, 'valve-w')
  assert.ok(!has('carrier'))
})

test('Only a full bank starts the mast when the switch is pulled by thread', () => {
  for (const n of [3, 4]) {
    const found = [
      'on:deadair/answer',
      'deadair/kitchen-lamp',
      ...['n', 'w', 's', 'q'].slice(0, n).flatMap((v, i) => fitted(i, 1, v)),
    ]
    const { cast, has, run } = on(128, 16, 1, { found })
    assert.ok(cast().hit)
    run('', 50)
    assert.equal(has('carrier'), n === 4)
  }
})

test('She can leave one impression at the hatch and provide the other half of the weight herself', () => {
  const { thing, cast, has, run } = on(103, 94, 1)
  assert.ok(!has('two'))
  cast('ink')
  run('', 60)
  assert.equal(thing('prints').load, 2)
  assert.ok(has('two'))
})

test('A whistle only opens the door for Dot if the mat was brought from the Serial', () => {
  for (const props of [[], ['mat,2312,256,0']]) {
    const { thing, cast, has, walk, run } = on(143.5, 16, 1, { kept: { props } })
    walk('right:65 :100')
    cast('flag')
    const dog = thing('dot-dog')
    if (props.length) {
      assert.equal(dog.phase, 'claws')
      assert.equal(row(dog), 16)
      run('', 1500)
      assert.ok(has('dot'))
    } else {
      run('', 220)
      assert.equal(dog.mode, 'follows')
    }
  }
})

test('From the moon she can catch the first cord before the stop, then catch all three remaining ones', () => {
  const { cast, walk, has, land, thing, run } = on(114, 16, 1, { found: ['on:deadair/carrier'] })
  walk('use :160')
  assert.ok(thing('runner').v > 0)
  for (const next of [2, 3, 4, 1]) {
    cast('bobbin')
    assert.equal(land.state.knob, next)
    run('', 400)
  }
  assert.ok(has('rail'))
})

test('The fifth click joins true stars temporarily, also in reduced motion', () => {
  const { cast, run, land, thing, w } = on(54, 60, 5, {
    found: [...tools, 'on:deadair/fifth'],
    calm: true,
  })
  assert.ok(cast('lens').hit)
  run('', 150)
  assert.ok(land.state.trace > w.time)
  assert.ok(thing('star-0').clears)
  run('', 1000)
  assert.ok(land.state.trace < w.time)
})
