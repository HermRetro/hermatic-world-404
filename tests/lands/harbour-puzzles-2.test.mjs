import assert from 'node:assert/strict'
import test from 'node:test'
import def from '../../src/lands/harbour/index.js'
import { hats } from '../../src/lands/harbour/parts/arrival/crowd.js'
import { open } from '../helpers/land.mjs'

// The second half of the harbour's puzzles, played with keys, also in the ways that do not work.
const x = (col) => def.at[0] + 16 * col + 8
const y = (row) => def.at[1] + 16 * row
const col = (h) => Math.floor((h.x - def.at[0]) / 16)
const floor = (h) => Math.round((h.y - def.at[1]) / 16)

/** The harbour with her on a square, `floor` being the row she stands on. */
function harbour(at, on = [], more = {}) {
  const game = open('harbour', { x: x(at[0]), y: y(at[1]), ...more })
  const { w, land } = game
  for (const name of on) w.set(land, name, true, true)
  /** What the crew of a mast has just read, as if she had hung it there. */
  game.say = (it, order) => it.kind.obey(it, w, { turned: false, act: null, ...order })
  /** The same land opened again from what it remembers. */
  game.again = (spot = at) => harbour(spot, [], { ...more, found: [...w.found], kept: { ...land.kept } })
  /** Keys for so many seconds, or until something is so. */
  game.hold = (keys, seconds, until) => game.run(keys, Math.round(seconds * 120), until)
  game.run('', 10)
  return game
}

const home = 58
const height = (it) => Math.round(((y(home) - it.y) / 16) * 10) / 10

test('three ropes hold the ship, and then something nobody has a flag for', () => {
  const { w, h, land, hold, thing, say, again } = harbour([244, 59], [], { gear: ['handheld'] })
  const it = thing('ship')
  assert.ok(!w.on(land, 'ship') && height(it) === 0)
  // SHIP UP before the ropes are off: they groan one after the other, and that is all.
  say(it, { act: 'up' })
  hold('', 2)
  assert.ok(height(it) === 0 && it.groans === 3, 'three ropes answer')
  it.kind.unsaid(it, w)
  // Looking now shows her the ring, and nothing gives.
  hold('use', 3)
  hold('', 0.5)
  assert.ok(!w.on(land, 'ship') && !h.old)
  say(it, { act: 'hold', turned: true })
  hold('', 1)
  assert.ok(w.on(land, 'untied') && it.slack === 1)
  // Now she comes a square, and no further.
  say(it, { act: 'up' })
  hold('', 4)
  assert.ok(height(it) === 1 && !w.on(land, 'ship'), 'one square')
  // Put down too early, the chain is as tight as before.
  hold('use', 5, () => it.seen > 0.4)
  hold('', 1)
  assert.ok(!w.on(land, 'ship') && it.seen === 0)
  assert.ok(
    hold('use', 5, () => w.on(land, 'ship')),
    'on the old page there is no chain',
  )
  hold('use', 1)
  hold('', 12)
  assert.ok(height(it) === 14, 'and she rises')
  const later = again()
  assert.ok(height(later.thing('ship')) === 14 && later.thing('ship').fall === 1)
  assert.ok(col(h) === 244 && floor(h) === 59)
})

test('the ship goes down again on the word, but never onto whoever is under her', () => {
  const { w, h, thing, hold, say } = harbour([244, 59], ['untied', 'ship'])
  const it = thing('ship')
  hold('', 12)
  assert.ok(height(it) === 14)
  hold('right', 6, () => col(h) >= 250)
  say(it, { act: 'up', turned: true })
  hold('', 6)
  assert.ok(height(it) === 14, 'she waits')
  hold('left', 6, () => col(h) <= 243)
  hold('', 14)
  assert.ok(height(it) === 0, 'and comes down once nobody is there')
  say(it, { act: 'hold' })
  say(it, { act: 'up' })
  hold('', 5)
  say(it, { act: 'hold' })
  const there = height(it)
  hold('', 2)
  assert.ok(there > 1 && Math.abs(height(it) - there) < 1, 'HOLD keeps her where she is')
})

test('what the harbour remembers of the ropes alone lets the ship pull at her chain again', () => {
  const { land, w, again } = harbour([244, 59], ['untied'])
  const { thing, hold, say } = again([244, 59])
  hold('', 1)
  assert.ok(height(thing('ship')) === 0 && w.on(land, 'untied'))
  say(thing('ship'), { act: 'up' })
  hold('', 4)
  assert.ok(height(thing('ship')) === 1)
})

test('a stowaway comes into the hold over the gangway of the old page and out through the side', () => {
  const { h, hold, thing, w, land } = harbour([240, 52], [], { gear: ['handheld'] })
  hold('use', 1.2)
  assert.ok(h.old)
  hold('use+right', 14, () => col(h) >= 256)
  hold('', 1.5)
  assert.ok(!h.old && floor(h) === 56 && Math.abs(col(h) - 256) < 5, 'she is in the hold')
  hold('', 1)
  assert.ok(thing('ship').show === 1, 'and sees it')
  hold('left', 5)
  assert.ok(col(h) === 248, 'the side is shut')
  hold('use', 0.2)
  hold('left', 3)
  assert.ok(w.on(land, 'ship') === false && col(h) < 248 && floor(h) === 59, 'out at the side')
})

test('on the old page she walks past the ship over the lid of the warm room, and back out of the dock', () => {
  const { w, land, h, hold, thing } = harbour([244, 59], [], { gear: ['handheld'] })
  hold('use', 0.2)
  hold('use+right', 14, () => col(h) >= 274)
  hold('', 1)
  assert.ok(!h.old && floor(h) === 59 && col(h) === 274, 'she has come out behind the stern')
  hold('use', 0.2)
  hold('use+left', 20, () => col(h) <= 257)
  hold('', 1)
  assert.ok(floor(h) === 59 && col(h) >= 256 && col(h) <= 258, 'the lid holds her under the keel')
  hold('use', 0.2)
  hold('use+left', 14, () => col(h) <= 244)
  hold('', 1)
  assert.ok(!h.old && floor(h) === 59 && col(h) <= 245, 'and she is out at the bow')
  assert.ok(!thing('dock-lid').open)
  w.set(land, 'ship', true, true)
  hold('', 2)
  assert.ok(thing('dock-lid').open, 'open once the ship has let go')
})

test('once she has risen, the hold is reached by the rope from the warm room', () => {
  const { h, hold } = harbour([256, 67], ['untied', 'ship'])
  hold('', 12)
  hold('right', 0.1)
  hold('up+jump', 0.3)
  hold('up', 6)
  hold('up+right+jump', 0.4)
  hold('', 1)
  assert.ok(floor(h) === 42 && h.ground, `stands in the hold, not on ${col(h)},${floor(h)}`)
})

/** Takes the line in West End and hoists it as bare as it is. */
function bare({ w, h, thing, hold, land }) {
  assert.ok(w.target(h)?.it === thing('line-west'), 'the line is in reach')
  hold('use', 0.05)
  hold('', 0.1)
  hold('up', 0.05)
  hold('', 1)
  assert.ok(land.state.lines.west?.read.nothing, 'a line of no words flies')
}

test('Tibb lays the planks for whoever says nothing at all', () => {
  const game = harbour([23, 33])
  const { w, h, land, hold, thing, again } = game
  const [tibb, fence] = [thing('tibb'), thing('fence')]
  // Sitting beside him with nothing on the mast is only sitting.
  hold('down', 6)
  assert.ok(!tibb.eye && tibb.does === 'sleep')
  hold('', 0.2)
  bare(game)
  assert.ok(tibb.eye, 'one eye')
  // Standing about does not convince him, and a step is a word.
  hold('', 6)
  assert.ok(tibb.does === 'sleep' && tibb.trust === 1)
  hold('left', 0.2)
  hold('', 0.1)
  assert.ok(!tibb.eye && tibb.trust === 0, 'he shuts it again')
  hold('down', 3)
  hold('right', 0.1)
  hold('', 0.2)
  assert.ok(tibb.does === 'sleep' && !w.on(land, 'planks'), 'too short')
  assert.ok(hold('down', 7, () => tibb.does === 'rise'))
  // From here on she may do what she likes.
  hold('right', 0.5)
  assert.ok(fence.kind.box(fence, w), 'the way is still shut')
  hold('', 25)
  assert.ok(w.on(land, 'planks') && fence.fallen.every((one) => one === 1))
  hold('', 12)
  assert.ok(tibb.does === 'rest')
  const later = again([4, 40])
  assert.ok(later.thing('tibb').does === 'rest')
  later.hold('left', 3, () => col(later.h) < 0)
  assert.ok(col(later.h) < 0, 'the way is open for good')
})

test('who has ink opens the door that somebody has drawn, and Tibb can still be woken', () => {
  const none = harbour([3, 40])
  assert.ok(none.w.target(none.h)?.it === none.thing('drawn-door'))
  none.hold('use', 0.05)
  none.hold('', 2)
  none.hold('left', 2)
  assert.ok(!none.w.on(none.land, 'inked') && col(none.h) >= 2)
  const { w, h, land, hold, thing, again } = harbour([3, 40], [], { found: ['item:ink'] })
  hold('use', 0.05)
  hold('', 2)
  assert.ok(w.on(land, 'inked') && !w.on(land, 'planks'))
  hold('left', 3, () => col(h) < 0)
  assert.ok(col(h) < 0, 'through the door')
  const later = again([22, 33])
  assert.ok(
    later.w.on(later.land, 'inked') && later.thing('fence').kind.box(later.thing('fence'), later.w),
  )
})

const mill = 'on:road/home-thumbnail'

test('without the windmill the great kite only lifts its nose', () => {
  const { w, h, thing, hold, say } = harbour([220, 12])
  const kite = thing('great-kite')
  w.sky.setWeather('storm', 900)
  say(kite, { act: 'up' })
  hold('', 20)
  assert.ok(kite.up === 0 && kite.nose === 1 && w.target(h)?.it !== thing('line-end'))
})

test('the line of the great kite is carried to the lid, and the lightning does the rest', () => {
  const { w, h, land, thing, hold, say, again } = harbour([220, 12], [], { found: [mill] })
  const [kite, end, horns] = ['great-kite', 'line-end', 'horns'].map(thing)
  say(kite, { act: 'up' })
  hold('', 5)
  assert.ok(kite.up === 1 && w.target(h)?.it === end)
  hold('use', 0.05)
  assert.ok(end.at === 'hand')
  // Let go on the way, it is wound back.
  hold('left', 1)
  assert.ok(col(h) >= 214, 'it holds her down to a walk')
  hold('', 0.1)
  hold('use', 0.05)
  assert.ok(end.at === 'back')
  hold('', 2)
  assert.ok(end.at === 'winch')
  hold('right', 2, () => col(h) === 220)
  hold('', 0.3)
  // In a storm nothing strikes as long as it is in her hand.
  w.sky.setWeather('storm', 900)
  hold('use', 0.05)
  hold('', 25)
  assert.ok(w.weather() === 'storm' && horns.struck < 0 && end.at === 'hand')
  hold('left', 9, () => col(h) === 206)
  hold('', 0.1)
  assert.ok(end.kind.prompt(end, w) === 'Tie')
  hold('use', 0.05)
  assert.ok(end.at === 'ring' && !w.on(land, 'lid'))
  assert.ok(
    hold('', 17, () => w.on(land, 'lid')),
    'within seventeen seconds',
  )
  hold('left', 1, () => !h.ground)
  hold('', 2)
  assert.ok(floor(h) > 12 && end.at === 'winch', 'the lid is open, and the line back')
  hold('right', 2, () => w.found.has('sky:storm') || col(h) >= 209)
  hold('use', 0.05)
  hold('', 1)
  assert.ok(w.found.has('sky:storm'))
  const later = again([204, 12])
  later.hold('', 1)
  assert.ok(later.w.on(later.land, 'lid') && later.thing('great-kite').up === 0)
})

test('a line that ends at the winch only rings its bell, and the kite coming down takes it along', () => {
  const { w, h, land, thing, hold, say } = harbour([220, 12], [], { found: [mill] })
  const [kite, end, horns] = ['great-kite', 'line-end', 'horns'].map(thing)
  w.sky.setWeather('storm', 900)
  say(kite, { act: 'up' })
  assert.ok(hold('', 24, () => horns.struck > 0))
  hold('', 1)
  assert.ok(horns.struck > 0 && !w.on(land, 'lid'))
  hold('use', 0.05)
  hold('left', 9, () => col(h) === 206)
  hold('', 0.1)
  hold('use', 0.05)
  assert.ok(end.at === 'ring')
  // Somebody takes the word down again before anything has happened.
  kite.kind.unsaid(kite)
  hold('', 4)
  assert.ok(end.at === 'winch' && kite.up === 0 && !w.on(land, 'lid'))
  // Over the edge with the line in her hand.
  say(kite, { act: 'up' })
  hold('right', 5, () => col(h) === 220)
  hold('', 5)
  hold('use', 0.05)
  assert.ok(end.at === 'hand')
  hold('right+jump', 4)
  assert.ok(floor(h) > 14 && end.at !== 'hand')
})

/** Takes the line at whose foot she stands and hoists these words with keys. */
function hoist({ thing, run, w, h }, mast, text) {
  const line = thing('line-' + mast)
  assert.ok(w.target(h)?.it === line, `she reaches the line of ${mast}, not ${w.target(h)?.it.id}`)
  const press = (key) => {
    run(key, 3)
    run('', 4)
  }
  press('use')
  const said = text.split(' ')
  for (let n = 0; n < 4; n++) {
    const { clip } = line.hand
    for (let turns = 0; (line.clips[clip] ?? '') !== (said[clip] ?? ''); turns++) {
      assert.ok(turns < 18, `${said[clip]} is on the board`)
      press('right')
    }
    press('down')
  }
  press('up')
}

test('a square of weather in its frame is a word, and the word is the weather everywhere', () => {
  const game = harbour([211, 12], [], { found: ['sky:rain', 'sky:snow'] })
  const { w, h, land, hold, thing, again } = game
  assert.ok(land.kept.weather === '' && w.target(h)?.it === thing('frame-rain'))
  hold('use', 0.05)
  hold('right', 1, () => col(h) === 212)
  hold('', 0.2)
  assert.ok(w.target(h)?.it === thing('frame-snow'))
  hold('use', 0.05)
  hold('right', 1, () => col(h) === 213)
  hold('', 0.2)
  assert.ok(w.target(h)?.it !== thing('frame-wind'), 'there is no wind in her pocket')
  hold('right', 2, () => h.x > x(217))
  hold('', 0.3)
  hoist(game, 'crown', 'rain come')
  hold('', 4)
  assert.ok(land.kept.weather === 'rain' && w.on(land, 'weather'))
  hold('', 20)
  assert.ok(w.weather() === 'rain')
  // It hangs there as well after loading, and can be taken down.
  const later = again([217, 12])
  later.hold('', 5)
  assert.ok(later.land.kept.weather === 'rain' && later.thing('line-crown').up)
  hoist(later, 'crown', 'snow come')
  later.hold('', 4)
  assert.ok(later.land.kept.weather === 'snow', 'the newer one wins')
  hoist(later, 'crown', 'snow not come')
  later.hold('', 4)
  assert.ok(later.land.kept.weather === '')
  hoist(later, 'crown', 'rain come')
  later.hold('', 4)
  later.hold('use', 0.05)
  later.hold('', 1)
  assert.ok(later.land.kept.weather === '', 'taken down it is over')
})

test('what has no flag is called by what it is not, and takes her once round the harbour', () => {
  const game = harbour([217, 12])
  const { w, h, land, hold, thing, again } = game
  const it = thing('swimmer')
  // One thing alone does not bring it.
  hoist(game, 'crown', 'kettle come')
  hold('', 5)
  assert.ok(it.phase === 'away')
  hoist(game, 'crown', 'not kettle come')
  hold('', 3)
  assert.ok(it.phase === 'comes')
  hold('', 17)
  assert.ok(it.phase === 'rests' && w.on(land, 'gathered'))
  hold('left', 6, () => col(h) === 201)
  assert.ok(floor(h) === 12 && h.ground, 'she walks onto its back')
  // Taken down now, it stays as long as she is on it.
  thing('swimmer').kind.unsaid(it)
  hold('', 8)
  assert.ok(it.phase === 'rests')
  hold('left', 3, () => col(h) === 197)
  hold('', 0.2)
  assert.ok(w.target(h)?.it === thing('window-chair'))
  hold('use', 0.05)
  assert.ok(it.phase === 'rides' && h.ride && w.on(land, 'whale'))
  const been = new Set()
  hold('', 90, () => {
    been.add(col(h) >> 4)
    return it.phase === 'rests'
  })
  assert.ok(it.phase === 'rests' && been.size > 10, 'round the whole harbour')
  hold('', 0.2)
  assert.ok(!h.ride && col(h) === 199 && floor(h) === 12 && h.ground)
  hold('left', 6)
  assert.ok(col(h) < 186)
  hold('', 14)
  assert.ok(it.phase === 'away', 'it goes when she has')
  const later = again([217, 12])
  assert.ok(later.w.on(later.land, 'whale'))
  hoist(later, 'crown', 'not she come')
  later.hold('', 14)
  assert.ok(later.thing('swimmer').phase === 'rests' && later.thing('gathering').began === null)
})

test('she can get off it on the way, and it goes home alone', () => {
  const { w, h, hold, thing, say, land } = harbour([204, 12])
  w.set(land, 'gathered', true, true)
  const it = thing('swimmer')
  say(it, { thing: 'she', except: true, act: 'come' })
  hold('', 11)
  hold('left', 4, () => col(h) === 197)
  hold('', 0.2)
  hold('use', 0.05)
  hold('', 24)
  hold('jump', 0.05)
  hold('', 6)
  assert.ok(!h.ride && h.ground, 'she stands somewhere')
  assert.ok(hold('', 60, () => it.phase === 'rests'))
})

test('SHIP alone tells the old quay that she is here, and one hat stays in the now', () => {
  const game = harbour([227, 52], [], { gear: ['handheld'] })
  const { w, h, land, thing, hold, again } = game
  const crowd = thing('waiting')
  // Looking without a flag shows her who sat there, and that is all.
  hold('use', 5)
  assert.ok(h.old && crowd.age === 0, 'they wait')
  hold('', 0.5)
  hold('right', 4, () => col(h) >= 237)
  hold('', 0.3)
  hoist(game, 'dock', 'ship')
  hold('left', 5, () => col(h) <= 228)
  assert.ok(!w.on(land, 'arrival'), 'the flag alone is not enough')
  // Put down too early they are back on their chairs.
  hold('use', 2)
  assert.ok(crowd.age > 1)
  hold('', 0.5)
  assert.ok(crowd.age === 0 && !w.on(land, 'arrival'))
  hold('use', 6)
  assert.ok(!w.on(land, 'arrival'), 'nothing changes while she looks')
  hold('', 0.5)
  assert.ok(w.on(land, 'arrival') && land.kept.arrived === w.visits('harbour'))
  const later = again()
  assert.ok(later.w.on(later.land, 'arrival') && later.land.kept.arrived === 1)
})

test('SHIP UP and NOT SHIP are not the arrival', () => {
  for (const text of ['ship up', 'not ship']) {
    const game = harbour([237, 52], [], { gear: ['handheld'] })
    const { h, thing, hold } = game
    hoist(game, 'dock', text)
    hold('left', 5, () => col(h) <= 228)
    hold('use', 6)
    assert.ok(h.old && thing('waiting').age === 0, text)
  }
})

test('KITE UP at the Field: its tail carries her onto Lamp Rock, and it comes back alone', () => {
  const game = harbour([226, 34])
  const { w, h, hold, thing } = game
  const kite = thing('field-kite')
  assert.ok(kite.kind.rope(kite) === null)
  hoist(game, 'field', 'kite up')
  assert.ok(
    hold('', 9, () => kite.up === 1),
    'the crew sends it up',
  )
  hold('right', 3, () => col(h) >= 231)
  hold('', 0.3)
  hold('up', 0.2)
  assert.ok(h.hold?.thing === kite, 'the tail is within reach')
  assert.ok(
    hold('', 20, () => kite.far === kite.end),
    'it goes where the wind goes',
  )
  hold('jump', 0.1)
  hold('', 1)
  assert.ok(col(h) >= 261 && col(h) <= 268 && floor(h) === 22, 'on Lamp Rock')
  hold('', 16)
  assert.ok(kite.far === 0 && kite.up === 1, 'back over its peg, still up')
  // Down from the rock to the platform and to the meadow again.
  hold('left', 3)
  hold('', 2)
  assert.ok(h.ground && floor(h) >= 32)
})

test('the kite of the Field lets go of nobody, waits for nobody and stands still on the word', () => {
  const game = harbour([231, 34])
  const { h, hold, thing, say } = game
  const kite = thing('field-kite')
  assert.ok(say(kite, { act: 'hold' }) === false, 'it lies on the ground')
  say(kite, { act: 'up' })
  hold('', 3)
  hold('up', 0.2)
  hold('', 4)
  // Somebody takes the flags down while she hangs there.
  kite.kind.unsaid(kite)
  hold('', 2)
  assert.ok(h.hold?.thing === kite)
  // Dropped halfway she falls onto the platform, and the kite turns round.
  hold('jump', 0.1)
  hold('', 12)
  assert.ok(h.ground && kite.up === 0 && kite.far === 0)
  hold('left', 12, () => col(h) <= 231)
  say(kite, { act: 'up' })
  hold('', 3)
  say(kite, { act: 'hold' })
  hold('up', 0.2)
  hold('', 3)
  assert.ok(h.hold?.thing === kite && kite.far === 0, 'held still it takes nobody along')
})

test('the house on the stud is a way into Bell Rock, and its bell is answered once another hangs in the fog', () => {
  const game = harbour([92, 56])
  const { w, h, land, hold, thing } = game
  const bell = thing('fog-bell')
  const stud = thing('stud')
  assert.ok(stud.out > 10 && !w.on(land, 'bellrock'))
  hoist(game, 'lee', 'kettle not up')
  assert.ok(hold('', 40, () => w.on(land, 'bellrock')))
  hold('', 2)
  // From above, as from the rope, down through both hatches.
  Object.assign(h, { x: x(131), y: y(42), vx: 0, vy: 0, ground: null })
  assert.ok(hold('', 4, () => h.ground && floor(h) > 60))
  hold('left', 3, () => w.target(h)?.it === bell)
  hold('use', 0.05)
  assert.ok(Math.abs(bell.swayV) > 20 && !bell.due.length, 'it rings, and nobody answers')
  hold('', 12)
  w.set(land, 'marsh/bell', true, true)
  hold('use', 0.05)
  assert.ok(bell.due.length === 2)
  hold('', 6)
  assert.ok(!bell.due.length, 'answered twice')
  // And out by the door over the nets.
  for (let n = 0; n < 3 && col(h) > 125; n++) {
    hold('left+jump', 0.5)
    hold('left', 0.6)
  }
  hold('left', 2)
  assert.ok(col(h) < 126, 'out at ' + col(h) + ',' + floor(h))
})

test('something large goes by behind the gulf, once in a long while, and shies at a bang', () => {
  const { w, hold, thing, say } = harbour([102, 41])
  const it = thing('swimmer')
  hold('', 8)
  assert.ok(!it.pass)
  assert.ok(hold('', 4, () => it.pass))
  hold('', 5)
  w.noise('thud', it.x, it.y)
  it.kind.hear(it, w, { name: 'thud' })
  hold('', 3)
  assert.ok(it.pass.sunk > 0.5)
  hold('', 60)
  assert.ok(!it.pass && it.lull > 200, 'and then not for minutes')
  // While it goes by it can be called, and then it comes itself.
  // Even when its own time has come it waits until nothing large has been seen for three quarters of a minute.
  it.land.state.wonder = w.time
  it.lull = 0
  hold('', 40)
  assert.ok(!it.pass, 'not so soon after another')
  assert.ok(hold('', 10, () => it.pass))
  say(it, { thing: 'she', except: true, act: 'come' })
  hold('', 0.1)
  assert.ok(!it.pass && it.phase === 'comes')
})

test('one more chair has a hat with every visit after the arrival, up to all twelve', () => {
  const on = (visit, arrived) => hats({ id: 'harbour', kept: { arrived } }, { visits: () => visit })
  assert.deepEqual([on(3, 0), on(3, 3), on(4, 3), on(14, 3), on(40, 3)], [0, 1, 2, 12, 12])
})
