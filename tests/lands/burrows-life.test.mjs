import assert from 'node:assert/strict'
import test from 'node:test'
import { loaf } from '../../src/lands/kit/parts/loads/loaf.js'
import { crate } from '../../src/lands/kit/parts/loads/crate.js'
import { trifles } from '../../src/lands/burrows/trifles.js'
import { people } from '../../src/lands/burrows/texts.js'
import { at, col, go, hop, reload, row, walk, x, y } from '../helpers/burrows.mjs'
import { open } from '../helpers/land.mjs'

// Everybody who lives in the burrows, and everything there is to find beside the puzzles.
const has = ({ w }, name) => w.found.has(name) || w.kept({ id: name })
const put = ({ w, land }, spec, c, floor) => w.add(land, { ...spec, x: x(c), y: y(floor) })
const all = (list) => list.flatMap((one) => (Array.isArray(one) ? all(one) : [one]))
const flat = all(trifles)
/** Writes down whatever is said and heard from now on. */
function listen({ w }) {
  const [said, heard] = [[], []]
  const { say, noise } = w
  w.say = (text, ...more) => {
    said.push(...[text].flat())
    return say(text, ...more)
  }
  w.noise = (name, ...more) => {
    heard.push(name)
    return noise(name, ...more)
  }
  return { said, heard }
}
const press = (game, wait = 60) => {
  game.run('use', 2)
  game.run('', wait)
}
const sit = ({ run }, seconds) => run('down', Math.round(seconds * 120))

test('Whatever looks as if it would answer, answers, and none of it is kept', () => {
  const game = at(1, 32)
  const { heard } = listen(game)
  const before = game.w.found.size
  for (const { id, when } of flat) {
    if (when === 'moths') continue
    const it = game.thing(id)
    Object.assign(game.h, { x: it.x, y: it.y - 2, vx: 0, vy: 0, ground: null, ride: null })
    game.run('', 40)
    heard.length = 0
    const tried = it.n
    press(game, 90)
    assert.equal(it.n, tried + 1, id + ' takes E')
    assert.ok(heard.length, id + ' is heard')
  }
  // Looking down a gap or at a jar finds nothing that a save would have to know.
  const kept = [...game.w.found].filter((name) => flat.some(({ id }) => name === 'burrows/' + id))
  assert.equal(kept.length, 0, kept.join())
  assert.ok(game.w.found.size - before < 6, 'only what she met on the way')
})

test('Every room has at least three small things that answer', () => {
  const game = at(1, 32)
  const rooms = new Map()
  for (const it of game.land.things) {
    if (!it.kind.use || it.era === 'then') continue
    const room = Math.floor(col(it) / 40) + ',' + Math.floor((row(it) - 0.5) / 20)
    rooms.set(room, (rooms.get(room) ?? 0) + 1)
  }
  for (const { at: place } of game.land.def.rooms)
    assert.ok((rooms.get(String(place)) ?? 0) >= 3, place + ' has ' + rooms.get(String(place)))
})

test('Secret 3: the bell sends the bats away, and what lay among them trusts her', () => {
  const game = at(103, 9)
  const square = game.thing('burrows-3') ?? game.land.things.find((one) => one.art === 'burrows-3')
  sit(game, 4)
  assert.ok(!game.w.found.has('square:burrows-3'), 'not while they sleep there')
  game.run('', 20)
  press(game, 0)
  assert.ok(
    game.run('', 900, () => game.thing('bats').side === 1),
    'they go and sleep elsewhere',
  )
  game.run('right', 30, () => col(game.h) > 104)
  assert.ok(game.run('down', 1500, () => game.w.found.has('square:burrows-3')), 'it comes ' + col(square)) // prettier-ignore
})

test('Secret 4: under the spectacles lies a piece of the old road', () => {
  const game = at(24, 86)
  game.run('', 30)
  press(game, 60)
  assert.ok(game.run('down', 1500, () => game.w.found.has('square:burrows-4')))
})

test('Secret 6: from inside the great root one sees all of the hall', () => {
  const game = at(94, 9)
  walk(game, 87.4)
  press(game)
  assert.ok(has(game, 'burrows/perch'), col(game.h) + ',' + row(game.h))
})

test('Secret 7: his lamp is put out in passing, and he sleeps better for good', () => {
  const game = at(127, 14)
  const box = game.thing('matchbox')
  assert.ok(!box.out)
  game.run('', 30)
  press(game, 2)
  assert.ok(
    game.run('', 900, () => game.w.target(game.h)?.label === 'Climb in'),
    'it comes down',
  )
  press(game, 2)
  const passes = () => game.h.ride && Math.abs(game.h.y - box.y) < 40
  assert.ok(game.run('', 2400, passes), 'the lift goes past him ' + col(game.h) + ',' + row(game.h))
  game.run('use', 2)
  game.run('', 20)
  assert.ok(box.out && has(game, 'burrows/matchbox'))
  assert.ok(
    game.run('', 2400, () => !game.h.ride),
    'and the journey goes on',
  )
  reload(game, 124, 15)
  assert.ok(game.thing('matchbox').out)
})

test('Secret 8: behind the moths there is a room for one, and a cap that knows her', () => {
  const game = at(118, 49, { found: ['on:burrows/moths'] })
  sit(game, 1.5)
  assert.ok(has(game, 'burrows/crack'))
  game.run('', 30)
  walk(game, 117)
  press(game)
  assert.equal(game.w.carried?.what, 'shycap')
})

test('Secret 9: a belt holds the bridge together, and something under itself', () => {
  const game = at(62, 30)
  const page = () => game.w.found.has('page:nell-1')
  game.run('', 30)
  press(game, 30)
  assert.ok(!page(), 'she has to sit down first')
  sit(game, 1.6)
  game.run('', 60)
  walk(game, 62.8)
  press(game, 200)
  assert.ok(page())
})

test('Secrets 10 and 11: a drawing says how, and whoever breathes with him is looked at', () => {
  const game = at(55, 86)
  walk(game, 57)
  press(game, 200)
  assert.ok(game.w.found.has('page:crayon-1'))
  press(game, 60)
  go(game, 41, 90)
  for (let n = 0; n < 12 && !has(game, 'burrows/eye'); n++) {
    const { breath } = game.land.state
    game.run('', 1200, () => breath.t >= 3.45 && breath.t < 3.6)
    game.run('down', 1200, () => breath.t < 0.1)
  }
  assert.ok(has(game, 'burrows/eye'), 'he looks')
  assert.ok(game.thing('eye').t !== null)
  assert.ok(
    game.run('', 1300, () => game.thing('eye').t === null),
    'it closes again',
  )
})

test('Secret 12: his hand carries her over him, past his face, to the night table and back', () => {
  const game = at(88, 91, { found: ['on:burrows/giant'] })
  walk(game, 88.4)
  sit(game, 3.4)
  assert.ok(game.h.ride, 'the fingers close ' + col(game.h) + ',' + row(game.h))
  let left = 200
  assert.ok(game.run('', 2400, () => ((left = Math.min(left, col(game.h))), !game.h.ride)))
  assert.ok(left < 12, 'past his face ' + left)
  assert.ok(has(game, 'burrows/palm') && Math.abs(col(game.h) - 22) < 3 && row(game.h) < 86.5, col(game.h) + ',' + row(game.h)) // prettier-ignore
  assert.ok(
    game.run('', 2400, () => game.thing('palm').phase === 'open'),
    'and it goes home',
  )
  // E on the way turns it round.
  go(game, 88.4, 91)
  sit(game, 3.4)
  game.run('', 400)
  press(game, 0)
  assert.ok(game.run('', 1500, () => !game.h.ride))
  assert.ok(col(game.h) > 80)
})

test('Secret 13: in fog the round stone is loose, and stays so', () => {
  const game = at(5, 15)
  const { w, land } = game
  game.run('', 600)
  assert.ok(!w.on(land, 'fogdoor'))
  const weather = w.weather
  w.weather = () => 'fog'
  walk(game, 5)
  assert.ok(game.run('', 1500, () => w.on(land, 'fogdoor')))
  w.weather = weather
  walk(game, 3)
  game.run('', 200)
  press(game, 200)
  assert.ok(
    [...w.found].some((name) => name === 'sky:fog'),
    [...w.found].join(),
  )
  reload(game, 3, 15)
  assert.ok(w.on(land, 'fogdoor'))
})

test('Secret 14: the mended bed takes anything, and something comes of it', () => {
  const game = at(22, 30, { found: ['home:canopy-3'] })
  const { land } = game
  assert.equal(land.kept.planted, '')
  put(game, loaf(), 25, 30)
  game.run('', 60)
  assert.equal(land.kept.planted, 'loaf')
  game.run('', 420)
  reload(game, 25, 30)
  assert.equal(land.kept.planted, 'loaf')
  press(game)
  assert.equal(land.kept.planted, '', 'and may be pulled out again')
})

test('Secret 14: without its square the bed does not work', () => {
  const game = at(22, 30)
  put(game, loaf(), 25, 30)
  game.run('', 120)
  assert.equal(game.land.kept.planted, '')
})

test('Secret 18: everything that has ever got lost in the flat root', () => {
  const game = at(74, 70, { found: ['on:burrows/giant'] })
  game.run('', 30)
  press(game, 0)
  assert.ok(
    game.run('', 2400, () => !game.h.ride && col(game.h) < 10),
    col(game.h) + '',
  )
  game.run('', 120)
  assert.ok(has(game, 'burrows/flat'))
})

test('Secret 19: the sixth shadow sits down where the sixth figure lies', () => {
  const game = at(89, 71, { gear: [], found: ['item:key'] })
  const mobile = game.thing('mobile')
  walk(game, 89)
  press(game, 600)
  assert.ok(game.w.on(game.land, 'mobile-runs'), 'it is wound up')
  assert.ok(
    game.run('', 1200, () => mobile.walked >= 68),
    'it has walked ' + mobile.walked,
  )
  walk(game, 83.7)
  press(game)
  press(game)
  assert.ok(mobile.up && has(game, 'burrows/mobile'))
  reload(game, 88, 71)
  assert.ok(game.thing('mobile').up)
})

test('Secret 21: whoever sits on the empty plinth is looked at, and dusted', () => {
  const game = at(22, 54)
  const { said } = listen(game)
  hop(game, 20.5)
  assert.ok(row(game.h) < 53, 'she stands on it ' + row(game.h))
  sit(game, 15.5)
  assert.ok(has(game, 'burrows/plinth'))
  assert.ok(said.flat().join().length, 'he says something')
})

test('Secret 22: his breath carries her umbrella over the shaft, and not while he draws', () => {
  const over = (gear, moment) => {
    const game = at(138, 66, { gear })
    const { breath } = game.land.state
    game.run('', 1200, () => Math.abs(breath.t - moment) < 0.02)
    return game.run('right+jump', 700, () => col(game.h) > 152 && row(game.h) < 70.3)
  }
  assert.ok([3, 3.4, 4.2].every((moment) => over(['umbrella'], moment)))
  assert.ok(!over([], 3.4), 'without it she falls')
})

test('Secret 22: from the chair over there the whole shaft is seen to breathe', () => {
  const game = at(155, 70)
  assert.ok(!has(game, 'burrows/chair'))
  sit(game, 1.2)
  assert.ok(has(game, 'burrows/chair'))
})

test('Secret 24: a mole looks out of the shelf and has only one word for it', () => {
  const game = at(123.4, 10)
  const { said } = listen(game)
  sit(game, 4.5)
  assert.ok(has(game, 'burrows/molehill') && said.includes(people.shelfMole.first), said.join())
})

test('Room Two opens after six odd things, the Window Room after twelve, for good', () => {
  const lands = ['marsh', 'mines', 'canopy', 'road', 'still', 'seam', 'edge', 'blank', 'overflow', 'sleeper', 'harbour', 'samehill'] // prettier-ignore
  const odd = lands.map((name) => 'odd:' + name)
  for (const [count, signal, c, r] of [
    [6, 'six', 12, 48],
    [12, 'twelve', 7, 54],
  ]) {
    // prettier-ignore
    const less = at(c, r, { found: odd.slice(0, count - 1) })
    less.run('', 120)
    assert.ok(!less.w.on(less.land, signal), signal + ' too early')
    const game = at(c, r, { found: odd.slice(0, count) })
    game.run('', 120)
    assert.ok(game.w.on(game.land, signal), signal)
    reload(game, c, r)
    assert.ok(game.w.on(game.land, signal))
  }
})

test('The nurse gives her song to whoever has been quiet for six seconds', () => {
  const game = at(91, 71)
  game.run('', 60)
  assert.ok(!game.w.found.has('tape:lullaby'))
  assert.ok(game.run('down', 2400, () => game.w.found.has('tape:lullaby')))
})

test('Fen goes to bed at eleven in the middle of a sentence, and gives a spore for good', () => {
  const game = at(133, 55)
  const hour = game.w.hour
  game.w.hour = () => 1
  game.run('', 900)
  assert.ok(col(game.thing('fen')) < 129, 'in bed ' + col(game.thing('fen')))
  game.w.hour = () => 20
  // Nobody ever sees how he gets from the one to the other.
  go(game, 62, 30)
  go(game, 132.6, 56)
  assert.ok(col(game.thing('fen')) > 133)
  walk(game, 133.4)
  const gave = () => [...game.w.found].some((name) => name.startsWith('burrows/fen/gave/'))
  for (let n = 0; n < 5 && !gave(); n++) press(game, 900)
  game.w.hour = hour
  assert.ok(gave())
  assert.ok(game.land.things.some((it) => it.name === 'fen-seed' && Math.abs(it.x - game.h.x) < 80))
})

test('The letter for Fen is worth a lamp with a shade, and is so another day', () => {
  const game = at(131, 56, { found: ['letter:fen'] })
  game.w.hour = () => 20
  walk(game, 133)
  for (let n = 0; n < 6 && !game.w.found.has('sent:fen'); n++) press(game, 700)
  assert.ok(game.w.found.has('sent:fen') && game.w.found.has('gear:burrows/fenlamp'), [...game.w.found].join()) // prettier-ignore
  reload(game, 129, 56)
  const lamp = game.thing('fenlamp')
  assert.ok(lamp && !lamp.gone)
  walk(game, 129.5)
  press(game)
  assert.equal(game.w.carried, lamp)
})

test('Whoever knocks in the row is answered at the next door', () => {
  const game = at(43, 15)
  const doors = game.land.things.filter((it) => it.half && it.n !== undefined && it.tries !== undefined)
  assert.equal(doors.length, 6)
  game.run('', 30)
  press(game, 110)
  assert.deepEqual(
    doors.map((it) => !!it.open),
    [false, true, false, false, false, false],
  )
  assert.ok(
    game.run('', 600, () => doors.every((it) => !it.open)),
    'and it shuts again',
  )
})

test('The hare has one look for whoever sits down beside him, and never runs', () => {
  const game = at(15, 15)
  const hare = game.thing('hare')
  const from = hare.x
  game.run('right', 40)
  game.run('', 120)
  sit(game, 1.5)
  assert.ok(hare.looks, 'at her')
  sit(game, 3)
  assert.ok(!hare.looks && hare.x === from, 'and up again')
})

test('The scales are always right, whatever is laid on them', () => {
  const game = at(15, 32)
  const scales = game.thing('balance')
  sit(game, 5)
  assert.equal(scales.lies, 'biscuit')
  game.run('', 60)
  const box = put(game, crate(), 14, 32)
  game.w.gear.tools.carry.lift(box)
  walk(game, 15.4)
  press(game, 240)
  assert.ok((scales.has === box && scales.lies === 'heavy') || scales.lies === 'even', scales.lies)
  assert.ok(Math.abs(scales.tilt) < 0.6)
  press(game, 60)
  assert.ok(game.w.carried === box, 'and she has it back')
})

test('A crate is occupied, and the one beside it is only warm', () => {
  const game = at(5, 66)
  const { said } = listen(game)
  game.run('', 30)
  press(game, 120)
  assert.ok(said.includes(people.crate.knock), said.join())
})

test('The bed that was free is hers once it is whole', () => {
  const game = at(98, 71, { found: ['home:burrows-2'] })
  game.run('', 60)
  sit(game, 3)
  const bed = game.thing('spare-bed')
  assert.ok(game.h.ground === bed && bed.guest > 1.4)
  assert.ok(Math.abs(game.h.x - bed.x) < 24)
  game.run('right', 60)
  assert.ok(game.h.ground !== bed || bed.guest === 0)
  const other = at(98, 71)
  other.run('', 60)
  sit(other, 3)
  assert.ok(!other.thing('spare-bed').guest, 'not before that')
})

test('The snail goes once round the great root', () => {
  const game = at(80, 28)
  const snail = game.thing('snail')
  const seen = new Set()
  for (let n = 0; n < 130; n++) {
    game.run('', 120)
    const [c, r] = [col(snail), row(snail)]
    if (r < 28.5) seen.add('over')
    if (r > 37) seen.add('under')
    if (c > 87.5 && r > 29 && r < 37) seen.add('right')
    if (c < 73 && r > 29 && r < 37) seen.add('left')
  }
  assert.equal(seen.size, 4, [...seen].join())
})

test('The old page has its own people, and they are only there', () => {
  const game = at(134, 15, { gear: ['handheld'] })
  const { land } = game
  const only = land.things.filter((it) => it.era === 'then' && it.w > 40)
  assert.ok(only.length >= 9)
  game.run('use', 90)
  assert.ok(game.h.old, 'she looks')
  assert.ok(
    only.every((it) => game.w.here(it, true)),
    'and they are there',
  )
  assert.ok(
    only.every((it) => !game.w.here(it, false)),
    'and nowhere else',
  )
})

test('Nowhere is it silent for longer than twenty seconds, and nothing sounds without a stop', () => {
  const rooms = [[61, 15], [61, 5], [15, 54], [15, 48], [6, 54], [13, 66], [110, 91], [104, 15]] // prettier-ignore
  for (const [c, floor] of rooms) {
    const game = at(c, floor)
    const { h, w } = game
    const heard = []
    const { noise } = w
    w.noise = (name, u, v, ...more) => {
      if (Math.abs(u - h.x) < 330 && Math.abs(v - h.y) < 190) heard.push(w.time)
      return noise(name, u, v, ...more)
    }
    const begun = w.time
    game.run('', 40 * 120)
    const gaps = [...heard, w.time].map((time, n) => time - (heard[n - 1] ?? begun))
    assert.ok(Math.max(...gaps) < 20, c + ',' + floor + ' is silent for ' + Math.max(...gaps))
    assert.ok(heard.length < 200, c + ',' + floor + ' has ' + heard.length + ' sounds')
  }
})

test('The frog on the dam comes for the gramophone', () => {
  const game = at(44, 67, { found: ['on:burrows/kitchen', 'item:key'] })
  const frog = game.thing('dam-frog')
  const from = frog.x
  walk(game, 43.6)
  assert.equal(game.w.target(game.h)?.label, 'Wind')
  press(game, 0)
  assert.ok(
    game.run('', 1200, () => frog.x < from - 8),
    'it leaps towards it ' + (frog.x - from),
  )
  const { heard } = listen(game)
  game.run('', 1200)
  assert.ok(heard.filter((name) => name === 'hop').length > 2, 'and goes on ' + heard.join())
})

test('The curator says something to whoever stands before his booth with nothing', () => {
  const game = at(39, 44)
  const { said } = listen(game)
  walk(game, 37.2)
  for (let n = 0; n < 4 && !said.length; n++) press(game, 200)
  assert.ok(said.length, 'E at ' + col(game.h) + ' is ' + game.w.target(game.h)?.it.id)
})

test('Secret 20: a door of chalk is one as soon as somebody has ink for it, and stays one', () => {
  const none = at(17, 54, { found: ['on:burrows/bar'] })
  none.run('', 30)
  press(none, 400)
  assert.ok(!none.w.on(none.land, 'whitedoor'), 'chalk alone is not a door')
  const game = at(17, 54, { found: ['on:burrows/bar', 'item:ink'] })
  game.run('', 30)
  press(game, 600)
  assert.ok(game.w.on(game.land, 'whitedoor'))
  reload(game, 17, 54)
  assert.ok(game.w.on(game.land, 'whitedoor') && game.land.state.chute)
})

test('Secret 15: on the stair that is not there any more somebody sits, only in the glass', () => {
  const game = at(141, 72)
  const girl = game.land.things.find((it) => String(it.name).startsWith('girl:'))
  assert.ok(girl && game.w.here(girl, true) && !game.w.here(girl, false))
})

test('Whom he has looked at, for her all jars glow warmer when she sits down', () => {
  for (const found of [[], ['burrows/eye']]) {
    const game = at(133, 72, { found })
    const near = (it) => Math.abs(col(it) - 130) < 2 && row(it) > 60
    const jar = game.land.things.find((it) => 'warm' in it && near(it))
    sit(game, 3)
    assert.equal(jar.warm > 0.9, found.length > 0)
    game.run('right', 20)
    game.run('', 200)
    assert.equal(jar.warm, 0)
  }
})

test('Down the shaft from the marsh the rolled up rope unrolls under her, and she can climb back', () => {
  const { w, h, run } = open('marsh', { x: -3016, y: 132, found: ['on:marsh/lid'] })
  assert.ok(!w.on(null, 'burrows/rope'))
  run('', 150)
  run('down')
  run('', 60)
  run('down', 820)
  assert.ok(w.on(null, 'burrows/rope'))
  assert.ok(h.ground && Math.round(h.y) === 884, 'on the floor: ' + h.y)
  run('', 120)
  run('up', 900)
  run('up+jump', 60)
  run('', 60)
  assert.ok(h.ground && h.y === 132, 'back in the marsh: ' + h.y)
})

test('Whoever lets go in that shaft takes the rolled up rope along, and can climb back as well', () => {
  const { w, h, run } = open('marsh', { x: -3016, y: 132, found: ['on:marsh/lid'] })
  run('', 150)
  run('down')
  run('', 60)
  run('down', 200)
  run('jump', 6)
  run('', 240)
  assert.ok(h.ground && Math.round(h.y) === 884, 'on the floor: ' + h.y)
  assert.ok(w.on(null, 'burrows/rope'))
  run('up', 900)
  run('up+jump', 60)
  run('', 60)
  assert.ok(h.ground && h.y === 132, 'back in the marsh: ' + h.y)
})
