import assert from 'node:assert/strict'
import test from 'node:test'
import { equip } from '../../src/game/inventory.js'
import canopy from '../../src/lands/canopy/index.js'
import { hand } from '../../src/lands/kit/parts/loads/holders.js'
import { open } from '../helpers/land.mjs'

// Puzzles 7 to 12: the Hill, the Curtain, Finches Only, the Round, the seven bells and what the Hill is.
const x = (col) => canopy.at[0] + 16 * col + 8
const y = (floor) => canopy.at[1] + 16 * floor

/** She stands on the floor `floor` in column `c`; also on what is no square. */
function enter(c, floor, more = {}) {
  const all = open(canopy, { x: x(c), y: y(floor), ...more })
  const place = (col, row) =>
    Object.assign(all.h, { x: x(col), y: y(row) - 2, vx: 0, vy: 0, ground: null, hold: null })
  all.run('', 2)
  place(c, floor)
  all.run('', 30)
  return {
    ...all,
    place,
    col: () => (all.h.x - canopy.at[0]) / 16,
    row: () => (all.h.y - canopy.at[1]) / 16,
    on: (name) => !!all.w.on(all.land, name),
    /** The game is written down and loaded again, she standing where she stood. */
    reload() {
      const { w, h, run } = all
      const at = [h.x, h.y]
      w.restore([...w.found], structuredClone(w.memories().kept))
      Object.assign(h, { x: at[0], y: at[1], vx: 0, vy: 0, ride: null, hold: null })
      run('', 5)
    },
  }
}

const homes = { 4: 90, 8: 156, 3: 149, 9: 109, 6: 120, 5: 162, 7: 39 }
const ladders = [4, 8, 3, 9, 6, 5, 7]
/** Pulls the bells of the doors that are so many rows over the boards, one after the other. */
function ring({ place, run }, highs) {
  for (const high of highs) {
    place(homes[high] + 1.4, 36)
    run('', 40)
    run('use')
    run('', 90)
  }
}

test('Seven Doorbells: woken in the order of the ladders, everybody stays up and the last door opens', () => {
  const game = enter(39, 36)
  const { run, thing, land, on } = game
  ring(game, ladders.slice(0, 6))
  assert.equal(land.kept.bells.length, 6)
  assert.ok(!on('homes'), 'nobody says anything before the seventh')
  ring(game, [7])
  run('', 400)
  assert.ok(on('homes'))
  assert.ok(thing('bell-a').kind.prompt(thing('bell-a'), game.w) === null, 'now they may sleep in')
  // What falls out leads in.
  run('', 200)
  const ladder = thing('bed-ladder')
  assert.ok(game.w.carried === ladder, 'and onto the head of whoever has rung')
  game.reload()
  assert.ok(on('homes') && thing('bed-ladder'), 'after loading as well')
})

test('Seven Doorbells: out of turn they all go back to bed, and only the end of a round tells', () => {
  const game = enter(39, 36)
  const { run, thing, land, on, w } = game
  // The first two are right.
  ring(game, [4, 8, 9, 3, 6, 5])
  // Rung twice, somebody is gone from the row, and comes in at its end.
  ring(game, [5, 5])
  assert.equal(land.kept.bells.length, 6)
  ring(game, [7])
  run('', 180)
  const street = thing('doorbells')
  assert.ok(street.ends !== null)
  game.reload()
  run('', 1500)
  assert.equal(land.kept.bells, '', 'all of them sleep, also if the game was loaded in between')
  assert.ok(!on('homes'))
  const late = land.things.filter((it) => it.late).length
  assert.equal(late, 2, 'under two doors it is not quite dark')
  ring(game, ladders)
  run('', 400)
  assert.ok(w.on(land, 'homes'), 'and one can begin again')
})

test('The bed ladder leads from the awning into the last house, and comes home when it is forgotten', () => {
  const game = enter(39, 36, { found: ['on:canopy/homes'] })
  const { run, thing, w, h, place, row, land } = game
  run('', 120)
  const ladder = thing('bed-ladder')
  place((ladder.x - canopy.at[0]) / 16 - 0.5, 36)
  run('', 10)
  run('use')
  run('', 40)
  assert.ok(w.carried === ladder, 'on her head')
  assert.equal(ladder.up, 0)
  place(37.4, 34)
  run('', 20)
  run('down+use', 2)
  run('', 120)
  assert.ok(ladder.up === 48 && Math.abs(ladder.y - y(34)) < 3, 'it stands on the awning: ' + ladder.y)
  h.x = ladder.x
  run('up', 90)
  run('', 10)
  assert.ok(Math.abs(row() - 31) < 0.3, 'on its top: ' + row())
  run('jump', 60)
  run('', 40)
  assert.ok(Math.abs(row() - 29) < 0.3, 'in the last house: ' + row())
  assert.ok(w.found.has('canopy/bells'))
  place(100, 36)
  run('', 600)
  place(39, 36)
  run('', 60)
  assert.ok(
    Math.abs(land.things.find((it) => it === ladder).y - y(36)) < 5,
    'it lies before the house again: ' + [ladder.x - x(0), ladder.y - y(0)],
  )
})

/** Where the pieces of the Pair's pile are, by column and row. */
const pileOf = ({ thing }) =>
  ['stone', 'crate', 'anvil'].map((name) => {
    const it = thing('pile-' + name)
    return [(it.x - canopy.at[0]) / 16, (it.y - canopy.at[1]) / 16]
  })
/** She steps onto the bough beside a piece, lifts it, runs two steps outwards and throws it to the west. */
function hurl({ place, run, thing, w }, name) {
  const it = thing('pile-' + name)
  const bough = thing('curtain')
  place((it.x - canopy.at[0]) / 16, (bough.kind.floor(bough, it.x) - canopy.at[1]) / 16 - 0.3)
  run('', 40)
  run('use')
  run('', 50)
  assert.ok(w.carried === it, name + ' is on her head')
  run('left', 8)
  run('left+use')
  run('', 260)
}

test('The Curtain: with the pile gone from the bough the wind reaches the round door, for good', () => {
  const game = enter(38, 10)
  const { run, thing, on, land, w } = game
  run('', 300)
  const door = thing('wind-door')
  assert.deepEqual(
    pileOf(game).map(([c]) => Math.round(c - 0.5)),
    [37, 36, 34],
    'it lies where they put it',
  )
  assert.ok(
    thing('curtain').sunk > 5.9 && door.lift.every((one) => Math.abs(one) < 0.1),
    'no ribbon stirs',
  )
  hurl(game, 'stone')
  hurl(game, 'anvil')
  assert.ok(!on('curtain'))
  game.place(20, 36)
  run('', 150)
  assert.ok(door.lift[0] < -0.05 && door.lift[0] > -0.6, 'with the crate alone the ribbons only stir')
  for (const [c, r] of [pileOf(game)[0], pileOf(game)[2]])
    assert.ok(c > 15 && c < 31 && r < 38, 'west of it, on a limb or on the boards: ' + [c, r])
  const lay = pileOf(game)
  game.reload()
  run('', 200)
  assert.deepEqual(pileOf(game)[0].map(Math.round), lay[0].map(Math.round))
  game.place(20, 36)
  run('', 100)
  assert.ok(Math.abs(thing('curtain').sunk - 2) < 0.3, 'what is gone stays gone through a save')
  hurl(game, 'crate')
  assert.ok(!on('curtain'), 'she is a weight herself')
  run('left', 120)
  // Whoever has fallen down to the needles sees it on coming back to the Street.
  game.place(20, 36)
  run('', 500)
  assert.ok(on('curtain') && w.kept(door) && door.open === 1)
  assert.ok(land.kept.pile.every(Boolean))
  game.reload()
  run('', 60)
  assert.ok(on('curtain') && door.open === 1)
  // In to the maker of the wind.
  game.place(18, 29)
  run('left', 300, () => game.col() < 6.8)
  run('use')
  assert.ok(w.found.has('sky:wind'), 'at ' + [game.col(), game.row()])
})

test('The Curtain: whoever is carried up from the needles finds the bough hanging and the door shut', () => {
  for (const col of [33, 22]) {
    const { run, thing, on, row } = enter(col, 72)
    run('down', 1100)
    assert.ok(row() < 47, 'the Pair have carried her up: ' + row())
    run('', 400)
    assert.ok(!on('curtain') && thing('curtain').sunk > 5.9, 'from below at ' + col)
    for (const name of ['stone', 'crate', 'anvil'])
      assert.ok(thing('pile-' + name).under === thing('curtain'), name + ' lies where it lay')
  }
})

test('The Curtain: what falls straight down is tidied up again, and nothing opens on the way', () => {
  const game = enter(38, 10)
  const { run, thing, on } = game
  run('', 200)
  // Her own jump off the end, with all of it still there, and one piece kicked down after her.
  const stone = thing('pile-stone')
  Object.assign(stone, { x: x(33), y: y(60), under: null })
  game.place(38, 71)
  run('', 200)
  assert.ok(pileOf(game)[0][1] > 69, 'on the needles')
  run('', 2400)
  const bough = thing('curtain')
  assert.ok(stone.under === bough, 'the two have put it back: ' + pileOf(game)[0])
  assert.ok(!on('curtain') && bough.sunk > 5.5)
})

test('Finches Only: a finch is let in, she is not, until the draught bears her umbrella', () => {
  const game = enter(88, 36, { gear: ['umbrella'] })
  const { run, thing, on, h, col, row } = game
  const gate = thing('finches')
  // Somebody shows how it is meant.
  assert.ok(run('', 1200, () => gate.guest > 2 && !gate.scared))
  run('', 60)
  assert.ok(Math.abs(gate.hand - 0.25) < 0.08, 'the needle stands at the finch')
  assert.ok(run('', 400, () => gate.ajar === 1) && !on('flap'), 'the small door is enough for it')
  // She as she is.
  run('right', 300, () => col() > 95.3)
  run('', 60)
  assert.ok(h.ground === gate && gate.locked > 0 && gate.hand > 0.8 && !on('flap'))
  // Open the wrong way round: the umbrella first, then the draught, or on it for a moment only.
  run('left', 60)
  run('', 60)
  run('up+right', 200, () => col() > 95.4)
  run('up', 20)
  assert.ok(h.ground === gate && !on('flap'), 'it looks closely')
  run('up', 60)
  assert.ok(on('flap') && game.w.found.has('canopy/finches'))
  run('', 60)
  assert.ok(on('flap'), 'and it stays open long enough to go in')
  run('right', 60, () => col() > 96.3)
  run('', 200, () => row() > 42.9)
  assert.ok(row() > 42.9 && col() > 95 && col() < 99, 'in the cellar: ' + [col(), row()])
  run('left', 400, () => row() > 45)
  assert.ok(row() > 45, 'and out by the chute: ' + [col(), row()])
})

test('Finches Only: on the old page there is no flap yet, but floor', () => {
  const { h, run, col, row } = enter(96, 36, { gear: ['handheld'] })
  run('use', 200)
  assert.ok(h.old, 'she stands on the old page')
  run('use', 200)
  assert.ok(Math.abs(row() - 36) < 0.2 && col() > 95 && col() < 99, 'still up there: ' + [col(), row()])
})

test('Finches Only: whatever is laid on the scales is weighed, and who has been let in once is known', () => {
  const game = enter(100, 36, { gear: ['umbrella'] })
  const { run, thing, on, w, land } = game
  const gate = thing('finches')
  const stone = thing('street-stone')
  Object.assign(stone, { x: gate.x, y: gate.y - 4, vx: 0, vy: 0, under: null })
  game.place(92, 36)
  run('', 200)
  assert.ok(stone.under === gate && gate.hand > 1 && !on('flap'))
  game.place(100, 36)
  run('', 1500)
  assert.ok(!gate.guest, 'nobody comes while something lies there')
  // Known: from now on her own weight will do.
  w.set(land, 'finches', true, true)
  w.keep(gate)
  Object.assign(stone, { x: x(92), y: y(36) })
  game.reload()
  game.place(95, 35.7)
  run('', 120)
  assert.ok(on('flap'))
  game.place(92, 36)
  run('', 900)
  assert.ok(!on('flap'), 'and it is shut behind her, so that nobody falls in who only walks by')
})

/** Up the apple tree with the loaf, laid down at the tip of its bough, and back to the trunk. */
function feed({ run, place, thing, w }) {
  place(99.5, 12)
  run('', 30)
  run('use')
  run('', 50)
  assert.equal(w.carried, thing('loaf'))
  for (const [keys, n] of [['right', 22], ['jump', 60], ['', 20], ['jump', 60], ['', 20], ['right', 20]])
    run(keys, n)
  run('right+jump', 20)
  run('right', 42)
  run('', 40)
  run('down+use', 2)
  run('', 40)
  assert.ok(!w.carried && thing('apple').sunk > 2)
} // prettier-ignore
/** From the Hill onto the tip of the Great Bough, where she sits down. */
function sit({ run, place, thing, h, col }, ticks) {
  place(116.5, 12)
  run('', 10)
  run('right', 14)
  run('right+jump', 60, () => col() > 121.4)
  run('', 60)
  assert.ok(h.ground === thing('great'))
  run('down', ticks)
}

test('How to Get a Hill Down: bread brings the goat out, the goat the crown, the lee the finches, they her', () => {
  const game = enter(98, 12)
  const { run, thing, h, w, row, col } = game
  const [goat, apple, sleeve] = ['goat', 'apple', 'sleeve'].map(thing)
  run('', 200)
  assert.ok(goat.mood === 'stand' && goat.spot === 0, 'bread on its cloth is nothing to it')
  assert.ok(sleeve.lift > 0.9)
  feed(game)
  assert.ok(goat.spot > 0 && goat.y < y(10), 'it has come after her')
  run('left', 58)
  run('left+jump', 45)
  run('left', 40)
  run('', 700)
  assert.ok(goat.under === apple && apple.sunk > 3.8, 'the crown hangs in the wind')
  assert.ok(Math.abs(sleeve.lift) < 0.1, 'and behind it the sleeve droops')
  run('', 3000)
  assert.ok(goat.under === apple, 'it stays where it has eaten')
  sit(game, 1000)
  assert.ok(thing('great-finches').sits === 8 && thing('great').sunk > 8.8)
  run('jump', 10)
  run('right', 130)
  run('', 60)
  assert.ok(Math.abs(row() - 9) < 0.1 && col() > 127, 'in the nest: ' + [col(), row()])
  run('left', 200, () => col() < 133)
  run('', 20)
  run('use')
  run('', 360)
  assert.ok(w.gear.has('umbrella') && !h.ride)
  assert.ok(!thing('pegs').dried, 'the line hangs empty while she looks')
  game.place(98, 12)
  run('', 60)
  assert.ok(thing('pegs').dried, 'and later a boot dries there')
  game.reload()
  assert.ok(w.gear.has('umbrella') && thing('umbrella').given !== null)
})

test('How to Get a Hill Down, wrong: too early, thrown off, called down, bread in the wrong place', () => {
  const game = enter(98, 12)
  const { run, place, thing, w, h } = game
  const [goat, apple, loaf] = ['goat', 'apple', 'loaf'].map(thing)
  // Without the lee nobody lands, however long she sits.
  sit(game, 1200)
  assert.equal(thing('great-finches').sits, 0)
  // Whoever jumps off the tip herself throws goat and bread down after her.
  feed(game)
  run('', 400)
  assert.ok(goat.under === apple)
  run('right+jump', 60)
  run('', 500)
  assert.ok(goat.under !== apple && goat.y > y(9), 'and it finds back to its place')
  // The bread is on its cloth again after a while, wherever it went.
  place(30, 36)
  run('', 900)
  place(98, 12)
  run('', 60)
  assert.ok(Math.abs(loaf.x - loaf.homeX) < 3 && !loaf.broken)
  // Laid before its feet it is eaten just there.
  run('use')
  place(108.5, 12)
  run('', 60)
  run('down+use', 2)
  run('left', 100)
  run('', 900)
  assert.ok(goat.fed && goat.y === goat.homeY && goat.under !== apple)
  // Up there it hears a bell.
  place(30, 36)
  run('', 900)
  feed(game)
  run('left', 58)
  run('left+jump', 45)
  run('', 800)
  assert.ok(goat.under === apple)
  w.call('bell', x(106), y(11), null, 400)
  run('', 900)
  assert.ok(goat.under !== apple, 'and comes')
  // Left in the middle and loaded: it all begins again, nothing is lost.
  game.reload()
  run('', 60)
  assert.ok(goat.spot === 0 && thing('loaf') && h.y < y(40))
})

/** At the lark in the east, with the key from the clockwork. */
function dawn(more) {
  const game = enter(182, 9, { found: ['item:key'], ...more })
  const lies = () => {
    const hill = game.thing('hill')
    return hill.kind.floor(hill, x(76), game.w) !== null
  }
  return { ...game, lies }
}

test('The Hill Gets Up: the lark is wound up, she wakes and goes, and later there is a hill again', () => {
  const game = dawn()
  const { h, w, run, land, on, lies, thing, place } = game
  assert.ok(lies())
  // Somebody has left the bread up there.
  const bread = thing('loaf')
  hand(w, bread, x(76), y(10) - 2)
  run('use')
  run('', 120 * 12)
  assert.ok(w.gaze, 'one looks over there')
  assert.ok(lies() && !on('flown'), 'she has only put out her head')
  run('', 120 * 12)
  assert.ok(on('flown') && w.found.has('canopy/flown') && !lies())
  run('', 120 * 9)
  assert.ok(!w.gaze, 'and back to her')
  assert.equal(land.kept.bird, 'away')
  game.reload()
  assert.ok(!lies() && land.kept.bird === 'away', 'still away after loading')

  // The nest: down to the egg, which answers with one more, and up again on both sides.
  place(81.5, 16)
  run('', 60)
  assert.equal(game.row(), 16)
  const egg = thing('egg')
  const answered = () => {
    let n = 0
    let last = egg.hit
    run('', 480, () => {
      if (egg.hit !== last) n++
      last = egg.hit
      return false
    })
    return n
  }
  assert.equal(egg.kind.prompt(egg, w), 'Knock')
  run('use')
  run('', 20)
  run('use')
  assert.equal(answered(), 3)
  run('left+jump', 60)
  run('left', 60)
  assert.ok(game.row() <= 13.1, 'out to the left: ' + game.row())
  place(90, 15)
  run('right+jump', 60)
  run('right', 40)
  assert.ok(game.row() <= 13.1 && game.col() > 91, 'out to the right')

  // As long as she looks nothing changes. Then there is a hill, and nothing lies under it.
  run('', 200)
  assert.ok(!lies())
  place(182, 9)
  run('', 60)
  assert.ok(lies() && land.kept.bird === '')
  assert.ok(
    bread.gone || bread.y <= y(10) + 8 || Math.abs(bread.x - bread.homeX) < 4,
    'the bread is not buried',
  )
  assert.ok(on('flown'), 'for good')

  // Once more: now she only looks who it is.
  run('use')
  run('', 120 * 13)
  assert.ok(lies())
  run('', 120 * 16)
  assert.ok(lies() && !w.gaze && land.kept.bird === '')
  assert.ok(h.ground)
})

test('The Hill Gets Up, played wrong: no key, let go, walked away, left in the middle', () => {
  const bare = enter(182, 9)
  bare.run('use')
  bare.run('', 600)
  assert.ok(bare.thing('lark').t < 0 && !bare.w.gaze)

  const game = dawn()
  const { run, thing, on, lies, land, place } = game
  run('use')
  run('', 40)
  run('jump', 60)
  run('', 240)
  assert.ok(thing('lark').t < 0, 'let go before the third turn')
  place(182, 9)
  run('', 30)
  run('use')
  run('', 120 * 14)
  // The game is left while she looks who has called.
  game.reload()
  run('', 600)
  assert.ok(lies() && !on('flown') && !game.w.gaze)
  place(182, 9)
  run('', 30)
  run('use')
  run('', 200)
  // Off she goes, down from the perch, while everybody sings.
  run('left', 500)
  run('', 120 * 30)
  assert.ok(on('flown') && land.kept.bird === 'away')
})

test('The Hill Gets Up: a crack more after every night at a fire, and after the fourth somebody looks out', () => {
  const game = dawn({ found: ['item:key', 'canopy/flown'], kept: { bird: 'away' } })
  const { run, land, place, thing, w } = game
  w.set(land, 'flown', true, true)
  const fires = [[183, 55], [98, 36], [10, 5], [183, 55], [98, 36]] // prettier-ignore
  for (const [n, [c, floor]] of fires.entries()) {
    place(c, floor)
    run('', 120 * 4)
    // She sits there until it is time to go, and still it is one night.
    run('down', 120 * 41)
    assert.equal(land.kept.egg, Math.min(4, n + 1), 'night ' + (n + 1))
  }
  const egg = thing('egg')
  place(79, 13)
  run('', 10)
  place(82, 16)
  let out = 0
  run('', 300, () => ((out = Math.max(out, egg.out)), false))
  assert.equal(out, 1)
  run('', 200)
  assert.equal(egg.out, 0)
  game.reload()
  assert.equal(land.kept.egg, 4)
})

// The road of the Round: a column, how high she goes on being carried up there, and how high at most.
const road = [
  [44.5, 4.8], [61, 6], [93, 8], [123, 5.5], [161, 18.5], [147, 22.5], [108, 24.4], [98, 25], [74, 25.5],
  [61, 27.5], [44, 40, 26], [19, 13],
] // prettier-ignore

/** Flies her on from one place of the road to the next: Jump held, a side pressed, now and then let go. */
function flight({ h, run }, legs, seen = () => {}) {
  const row = () => (h.y - canopy.at[1]) / 16
  let foot = 0
  for (const [c, high, most = 0] of legs) {
    for (let t = 0; ; t++) {
      assert.ok(
        t < 1800,
        'she gets to column ' + c + ', and is at ' + [(h.x - canopy.at[0]) / 16, row()],
      )
      const dx = x(c) - h.x
      const near = Math.abs(dx) < 22
      if (near && row() <= high) break
      const keys = [row() >= most && 'jump', !near && (dx > 0 ? 'right' : 'left')]
        .filter(Boolean)
        .join('+')
      if (h.ground) {
        foot++
        run('')
        run(keys, 30)
      } else run(keys)
      seen()
    }
  }
  return foot
}
function winged(c, floor, more) {
  const game = enter(c, floor, { gear: ['umbrella'], found: ['canopy/curtain'], ...more })
  // The pile lies in the needles.
  for (const [n, name] of ['stone', 'crate', 'anvil'].entries()) {
    const load = game.thing('pile-' + name)
    if (load) hand(game.w, load, x(24 + 4 * n), y(60) - 2)
  }
  game.w.set(game.land, 'curtain', true, true)
  game.run('', 200)
  return game
}

test('The Round: by umbrella round the whole street, one finch more in every rising air, and all of them stay', () => {
  const game = winged(17, 5)
  const { h, w, run, thing, on, place } = game
  const birds = thing('round')
  run('right+jump', 14)
  const foot = flight(game, road)
  assert.ok(foot < 12, 'hardly a foot on the ground: ' + foot)
  assert.ok(on('round') && w.found.has('canopy/round'), 'with her: ' + birds.joined)
  run('jump', 200)
  assert.equal(birds.joined.length, 8)
  game.reload()
  assert.ok(on('round'))

  // From now on they come when she only stands still, wherever that is, and go when she runs.
  place(152, 36)
  run('', 360)
  assert.equal(birds.joined.length, 8)
  assert.ok(
    birds.at.every((one) => one.sits),
    'each on something',
  )
  run('right', 90)
  assert.equal(birds.joined.length, 0)
  assert.ok(h.ground)
})

test('The Round can be begun anywhere, and is not finished by whoever walks', () => {
  // From the stovepipe in the east round to the nest.
  const game = winged(158, 14)
  const { run, thing, on, place } = game
  const birds = thing('round')
  place(158, 14)
  flight(game, [...road.slice(4), ...road.slice(0, 3)])
  assert.ok(!on('round') && birds.joined.length === 7, 'one is missing: ' + birds.joined)
  flight(game, [road[3]])
  assert.ok(on('round'))

  // Three have come; she walks about for a while, and they go home.
  const walks = winged(17, 5)
  walks.run('right+jump', 14)
  flight(walks, road.slice(0, 2))
  const with_ = walks.thing('round')
  assert.ok(with_.joined.length >= 2)
  walks.place(76, 9)
  walks.run('', 300)
  assert.ok(with_.joined.length >= 2, 'they sit down with her')
  walks.run('', 300)
  assert.equal(with_.joined.length, 0)
  assert.ok(!walks.on('round'))
  // On foot, by the same places, nobody comes along.
  const plain = enter(158, 36)
  plain.place(107, 36)
  plain.run('left', 200)
  assert.equal(plain.thing('round').joined.length, 0)
  run('', 10)
})

test('The Round lets her call the travelling birds back to their seats for a little longer',()=>{
  const game=winged(17,5,{found:['canopy/curtain','item:flag']})
  game.run('right+jump',14)
  flight(game,road.slice(0,2))
  const tour=game.thing('round')
  game.place(76,9)
  game.run('',330)
  const joined=tour.joined.length
  assert.ok(joined>=2)
  assert.ok(equip(game.w,'flag'))
  game.run('tool')
  game.run('',300)
  assert.equal(tour.joined.length,joined)
  game.run('',260)
  assert.equal(tour.joined.length,0)
})
