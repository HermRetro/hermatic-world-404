import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'
import { potsOf } from '../../src/lands/unfinished/parts/pot.js'

// The second half of the puzzles, 8 to 13, played with keys. Columns and rows are those of the plan; a row here is
// that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const colOf = (x) => Math.floor((x - def.at[0]) / 16)
const rowOf = (y) => Math.round((y - def.at[1]) / 16)
const where = (h) => colOf(h.x) + ',' + rowOf(h.y)

// The dog has seen her before.
const met = ['unfinished/dog']
const street = ['street-shelf', 'street-shelf', 'street-shelf', 'street-shelf']

/** She stands somewhere; `kept` is what the land remembers, `found` what the world does. */
function begin(col, row, { kept = {}, ...more } = {}) {
  const game = open('unfinished', { ...at(col, row), kept: { ...def.fresh, ...kept }, ...more })
  const { h, w, run } = game
  run('', 30)
  return {
    ...game,
    /** Walks until she stands within a few pixels of the middle of a column. */
    to(goal, seconds = 12) {
      const x = at(goal, 0).x
      const key = x > h.x ? 'right' : 'left'
      const there = run(key, seconds * 120, () => (h.x - x) * (key === 'right' ? 1 : -1) >= -3)
      run('', 12)
      assert.ok(there, 'to column ' + goal + ', but she is at ' + where(h))
    },
    press(label) {
      if (label) assert.equal(w.target(h)?.label, label, 'at ' + where(h))
      run('use', 1)
      run('', 6)
    },
    /** A pot from her head into the ring before her, and the time it takes. */
    pour() {
      this.press('Pour')
      run('', 180)
    },
    /** Walks on until she has so many pots on her head. */
    gather(many, key = 'right') {
      for (let n = 0; n < many; n++) {
        const wish = n ? 'Stack' : 'Lift'
        assert.ok(
          run(key, 600, () => w.target(h)?.label === wish),
          wish + ', at ' + where(h),
        )
        run('use', 1)
        run('', 40)
      }
      assert.equal(w.carried?.n, many)
    },
    /** So many pots on her head, as if she had just brought them. */
    bring(many) {
      const all = potsOf(game.land).filter((one) => !one.gone)
      for (const pot of all.slice(0, many)) {
        Object.assign(pot, { x: h.x + 6 * h.dir, y: h.y, vx: 0, vy: 0, asleep: 0 })
        run('', 2)
        run('use', 1)
        run('', 30)
      }
      assert.equal(w.carried?.n, many)
    },
    real: (name) => !!game.thing(name).real,
    on: (name) => w.on(game.land, name),
    /** As many as there are, on her head, loose or on a ring. */
    pots: () =>
      potsOf(game.land).filter((one) => !one.gone).length + (w.carried ? (w.carried.n ?? 1) - 1 : 0),
    /** The same game saved and loaded, she where she was. */
    again: () =>
      begin(colOf(h.x), rowOf(h.y), { ...more, kept: { ...game.land.kept }, found: [...w.found] }),
  }
}

/** Two pots into the four rings of the street and two more. */
function laid(game) {
  for (const all of [
    [168, 161],
    [174, 172],
  ]) {
    game.to(155)
    game.gather(2)
    for (const col of all) {
      game.to(col)
      game.pour()
    }
  }
}

test('8: Four pots, four drawings, she sits down, and it was one evening', () => {
  const game = begin(156, 36, { kept: { pots: street, shelf: 'street-shelf' } })
  const { h, w, run } = game
  laid(game)
  for (const name of ['lamp', 'somebody', 'table', 'chair']) assert.ok(game.real(name), name)
  assert.equal(game.pots(), 4)
  assert.ok(!game.on('supper'))
  game.to(174)
  run('down', 90)
  assert.equal(rowOf(h.y), 35, 'she sits on the chair and not before it')
  run('down', 120)
  assert.ok(game.on('supper'))
  assert.ok(run('down', 2400, () => w.found.has('item:ink')))
  assert.equal(game.thing('supper').shone, game.thing('supper').windows.length)
  // It stays: the lights, and what she was given.
  const later = game.again()
  assert.ok(later.on('supper') && later.w.found.has('item:ink'))
  assert.equal(later.thing('supper').shone, later.thing('supper').windows.length)
  assert.equal(later.pots(), 4)
})

test('8: With one thing missing nothing happens, and somebody says which', () => {
  const kept = {
    pots: ['@lamp', '@somebody', '@table', 'street-shelf'],
    shelf: 'street-shelf',
    fills: ['lamp<lamp', 'somebody<somebody', 'table<table'],
  }
  const game = begin(170, 36, { kept, found: ['unfinished/maybe/met'] })
  const { w, run } = game
  game.to(174)
  run('down', 400)
  assert.ok(!game.on('supper'))
  run('', 10)
  game.to(168)
  game.press('Talk')
  assert.match(w.line.text, /^Do sit/)
})

test('8: Whoever gets up in the middle and goes gets the bottle later', () => {
  const kept = {
    pots: ['@lamp', '@somebody', '@table', '@chair'],
    shelf: 'street-shelf',
    fills: ['lamp<lamp', 'somebody<somebody', 'table<table', 'chair<chair'],
  }
  const game = begin(172, 36, { kept, found: ['unfinished/maybe/met'] })
  const { w, run } = game
  game.to(174)
  run('down', 200)
  assert.ok(game.on('supper'))
  run('', 5)
  game.to(196)
  assert.ok(!w.found.has('item:ink'))
  // The pot comes off somebody's head, and goes back on.
  const later = game.again()
  later.to(166)
  later.press('Take')
  assert.ok(!later.thing('maybe'))
  later.pour()
  assert.ok(later.run('', 3000, () => later.w.found.has('item:ink')))
})

test('11: The square of the Edge closes the wing, one pot, and up in the Nest a string shows the answer', () => {
  const found = ['square:edge-3', 'with:edge-3']
  const game = begin(30, 31, { found })
  const { h, w, run } = game
  // Without it the ink runs out of the wing.
  game.bring(1)
  game.to(28)
  const early = begin(30, 31)
  early.bring(1)
  early.to(28)
  early.pour()
  assert.ok(!early.real('bird') && early.pots() === 4)

  assert.ok(
    run('', 1800, () => w.found.has('home:edge-3')),
    'it leaps into the wing',
  )
  game.pour()
  assert.ok(game.real('bird'))
  game.to(27)
  game.press('Climb on')
  assert.ok(run('', 3000, () => !h.ride))
  run('', 60)
  assert.equal(rowOf(h.y), 6, where(h))
  game.to(90)
  game.press('Pull')
  run('', 400)
  assert.equal(game.thing('blind').seen, 1)
  run('', 1200)
  assert.equal(game.thing('blind').out, 0, 'it rolls up again')
})

test('13: Thrown up from below the pot pours, the rope hangs, and up there lies the folded sheet', () => {
  const game = begin(20, 56)
  const { h, w, run } = game
  game.bring(1)
  game.to(24)
  run('up', 10)
  run('up+use', 2)
  run('', 260)
  assert.ok(game.real('rope'), where(h))
  assert.equal(game.pots(), 4)
  game.to(27)
  assert.ok(run('up', 900, () => rowOf(h.y) <= 47))
  run('up', 120)
  run('right+jump', 30)
  run('', 60)
  assert.equal(rowOf(h.y), 45, where(h))
  game.to(28)
  game.press('Read')
  assert.ok(w.paper)
  run('use', 1)
  run('', 10)
  // From the edge up there she has the pot again, and falls with the rope gone.
  game.to(26)
  game.press('Take')
  assert.ok(!game.real('rope') && w.carried)
  assert.equal(game.pots(), 4)
})

/** From the can to the third tower. `late`: the dog is only asked once the eraser has been. */
function neither({ late = false } = {}) {
  const game = begin(113, 36, { found: met, kept: { pots: street.map(() => 'ink-shelf') } })
  const { h, w, run, thing } = game
  game.bring(2)
  game.to(111)
  game.pour()
  assert.ok(!game.real('can') && thing('can').blot, 'the can does not hold it')
  const wait = () =>
    assert.ok(
      run('', 4800, () => game.on('foot')),
      'the eraser comes for the blot',
    )
  if (late) wait()
  game.to(116)
  assert.ok(run('down', 600, () => thing('dog').plugs === 2))
  run('', 5)
  if (!late) wait()
  return { ...game, h, w }
}

test('12: Line rubbed out, dog in the gap, one pot: neither, and a room between them', () => {
  const game = neither()
  const { h, w, run, thing } = game
  // The pencil has to wait for the dog, so there is no hurry at all.
  run('', 3600)
  assert.ok(game.on('foot') && thing('firm').firm, 'both drawings are firm')
  game.to(102)
  game.pour()
  assert.ok(game.real('tower-a') && game.real('tower-b'))
  assert.equal(game.pots(), 4)
  Object.assign(h, at(104, 18), { vx: 0, vy: 0 })
  run('', 30)
  game.to(106)
  run('right+jump', 30)
  run('right', 60)
  assert.equal(rowOf(h.y), 17, where(h))
  assert.ok(game.on('loft'))
  game.to(112)
  game.press('Read')
  assert.ok(run('use', 1) && w.paper)
  while (w.paper) run('use', 1)
  run('', 10)
  game.press('Press')
  assert.equal(w.paper.leaf, 8)
  while (w.paper) run('use', 1)
  run('', 10)
  assert.equal(w.target(h).label, 'Read')
  // The dog has got up, the pencil has drawn its line again, and both towers stand.
  run('', 3000)
  assert.ok(game.real('tower-a') && game.real('tower-b'))
  const later = game.again()
  assert.ok(later.on('loft') && later.real('tower-a') && later.real('tower-b'))
})

test('12: Without the dog all of it runs out, and with the line drawn again there is one tower', () => {
  const game = begin(113, 36, { found: met, kept: { pots: street.map(() => 'ink-shelf') } })
  const { run } = game
  game.bring(2)
  game.to(111)
  game.pour()
  assert.ok(run('', 4800, () => game.on('foot')))
  game.to(102)
  game.pour()
  assert.ok(!game.real('tower-a') && !game.real('tower-b'))
  assert.equal(game.pots(), 4)
  game.press('Take')
  run('', 4800, () => !game.on('foot'))
  assert.ok(!game.on('foot'), 'the pencil has been')
  game.pour()
  assert.ok(game.real('tower-a') && !game.real('tower-b'))
})

const quiet = { kept: { pots: street.map(() => 'street-shelf'), shelf: 'street-shelf' } }

test('10: She sits, is gone round, and rides what comes of it to the square on its ledge', () => {
  const game = begin(212, 34, quiet)
  const { h, w, run, thing } = game
  game.bring(1)
  assert.equal(thing('circle'), undefined)
  assert.ok(
    run('down', 1200, () => thing('circle')),
    'the compasses have been',
  )
  assert.ok(h.sit > 0)
  // With both hands full, E lays the pot down as long as she sits. So she gets up in the middle of it.
  run('', 10)
  game.pour()
  assert.ok(game.real('circle') && thing('moon'))
  run('', 10)
  // It lets her out, and then it can be climbed.
  run('left', 40)
  run('right+jump', 45)
  run('', 60)
  assert.equal(h.ground, thing('moon'), where(h))
  assert.ok(run('right', 900, () => colOf(thing('moon').x) >= 217))
  run('right+jump', 50)
  run('', 40)
  assert.equal(rowOf(h.y), 28, where(h))
  game.to(219)
  assert.ok(
    run('down', 2400, () => w.found.has('square:unfinished-2')),
    'the square comes to her',
  )
  assert.equal(game.pots(), 4)
  const later = game.again()
  assert.ok(later.real('circle') && later.thing('moon'))
  assert.equal(later.pots(), 4)
})

test('10: Up too early, without a pot, taken back, and drawn once more somewhere else', () => {
  const game = begin(214, 34, quiet)
  const { h, run, thing } = game
  run('down', 1200)
  assert.equal(thing('circle'), undefined, 'without ink it only comes to look')
  run('', 20)
  game.bring(1)
  assert.ok(run('down', 1200, () => thing('compasses').turn > 0.5))
  run('left', 30)
  assert.equal(thing('compasses').turn, 0)
  assert.equal(thing('circle'), undefined)
  assert.ok(run('down', 1200, () => thing('circle')))
  run('', 10)
  game.to(208)
  // Somewhere else it is drawn anew, there is never more than one.
  assert.ok(run('down', 1500, () => Math.abs(thing('circle')?.home.x - h.x) < 4))
  run('', 10)
  game.pour()
  assert.ok(game.real('circle'))
  assert.ok(run('right', 60, () => h.x - thing('moon').x > 32))
  run('', 10)
  game.press('Take')
  run('', 90)
  assert.ok(!game.real('circle') && !thing('moon'))
  assert.equal(game.pots(), 4)
})

const inHand = { found: met, kept: { pots: street.map(() => 'ink-shelf') } }

/** She stands somewhere with a pot, the dog in one line beside her, and pours into its nose. */
function legs(col, row, way = 'left') {
  const game = begin(col, row, inHand)
  const { h, w, run, thing } = game
  game.bring(1)
  run(way, 1)
  const dog = thing('dog')
  Object.assign(dog, { x: h.x - 32 * h.dir, y: h.y })
  assert.ok(
    run('', 600, () => w.target(h)?.it.name === 'dog-lines'),
    'she can reach its nose, at ' + where(h),
  )
  game.pour()
  return game
}

test('9: On level ground it is a dog that lies there, and the pot comes back', () => {
  const game = legs(92, 54)
  const { run, thing } = game
  assert.ok(game.real('dog-lines') && game.on('dog-lies'))
  assert.equal(thing('hound').legs, 0)
  const { x } = thing('hound')
  run('right', 200)
  assert.equal(thing('hound').x, x, 'without legs it stays where it is')
  const later = game.again()
  assert.ok(later.on('dog-lies') && later.real('dog-lines') && later.thing('dog').busy)
  assert.equal(later.pots(), 4)
})

test('9: From the book it gets short legs, comes along, stays when it is told, and fetches a pot', () => {
  const game = begin(92, 54, inHand)
  const { h, w, run, thing } = game
  const book = thing('perspective')
  assert.ok(run('left', 240, () => w.target(h)?.label === 'Lift'))
  game.press('Lift')
  run('', 40)
  game.to(92)
  run('use', 1)
  run('', 60)
  assert.ok(!w.carried && Math.abs(book.x - h.x) < 40)
  game.bring(1)
  // A small hop from right before it.
  run('jump', 16)
  run((book.x > h.x ? 'right' : 'left') + '+jump', 200, () => Math.abs(h.x - book.x) < 5)
  assert.ok(
    run('', 90, () => h.ground === book),
    where(h),
  )
  run('', 90)
  assert.ok(run('', 600, () => w.target(h)?.it.name === 'dog-lines'))
  game.pour()
  const hound = thing('hound')
  assert.ok(game.on('dog-short') && hound.legs === 1, 'legs: ' + hound.legs)
  run('right', 240)
  run('', 360)
  assert.ok(Math.abs(hound.x - h.x) < 66, 'it has come along')
  // Told to stay it stays, and called it comes.
  game.to(colOf(hound.x))
  game.press('Stay')
  run('left', 150)
  run('', 60)
  assert.ok(Math.abs(hound.x - h.x) > 100)
  game.to(colOf(hound.x))
  game.press('Call')
  assert.ok(!hound.stays)
  // A pot that lies about is brought to her feet when she sits down.
  const pot = potsOf(game.land)[2]
  Object.assign(pot, { x: h.x - 140, y: h.y, vx: 0, vy: 0, asleep: 0 })
  run('', 30)
  assert.ok(run('down', 1500, () => Math.abs(pot.x - h.x) < 50 && !hound.job))
  assert.equal(game.pots(), 4)
})

test('9: From the step it gets long legs, and its back is a step of three', () => {
  const game = legs(65, 34)
  const { h, run, thing } = game
  const hound = thing('hound')
  assert.ok(game.on('dog-tall') && hound.legs === 2, 'legs: ' + hound.legs)
  // It has jumped up to her by now, and comes down again with her.
  game.to(70)
  run('', 200)
  assert.equal(rowOf(hound.y), 36)
  game.to(colOf(hound.x))
  game.press('Stay')
  run('jump', 45)
  run('', 60)
  assert.ok(h.ground === hound, where(h) + ', the dog at ' + (hound.x - h.x))
  assert.equal(rowOf(h.y), 33)
  run('right', 30)
  run('', 60)
})
