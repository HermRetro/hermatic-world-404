import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/unfinished/index.js'
import { behind } from '../../src/lands/unfinished/behind.js'
import { dimmed } from '../../src/lands/unfinished/parts/lamp-behind.js'

// What goes on behind the land and in front of it, and what of it answers to her. Columns and rows are those of the
// land, a row being that of a floor.
const second = 120
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })

function start(col, row, { calm = false, on = [], ...more } = {}) {
  const game = open(def, { ...at(col, row), ...more })
  const { w, land, run } = game
  game.g.world.reduced = calm
  for (const signal of on) w.set(land, signal, true)
  run('', 3)
  const { far, close } = land.state.behind
  const cast = [...far, ...close]
  const all = (name) => cast.filter((it) => it.act.name === name)
  return { ...game, all, who: (name) => all(name)[0] }
}
const country = ({ w, land }) => w.on(land, 'country')

for (const calm of [false, true]) {
  const how = calm ? ', without motion as well' : ''

  test(
    'Whoever sits down in the empty place gets the colours, and they go when she gets up' + how,
    () => {
      const game = start(222, 33, { calm })
      const { land, run, w } = game
      const sheets = behind.layers.find((one) => one.name === 'sheets')
      run('', second)
      assert.equal(land.state.bloom, 0)
      assert.equal(sheets.shows(w), 1)
      assert.ok(
        run('down', 8 * second, () => land.state.bloom === 1),
        'the colours are out',
      )
      assert.ok(country(game))
      // Nothing blank hangs in front of the hills then.
      assert.equal(sheets.shows(w), 0)
      run('right', second)
      assert.ok(
        run('', 4 * second, () => land.state.bloom === 0),
        'they are gone',
      )
      assert.ok(!country(game))
    },
  )

  test('While the cable is between the sockets the big lamp is out, and never at once' + how, () => {
    const game = start(118, 35, { calm })
    const { w, land, run } = game
    assert.equal(dimmed(w, land), 0)
    assert.equal(def.dark(w), 0)
    w.set(land, 'unplugged', true)
    let before = 0
    let steepest = 0
    run('', 4 * second, () => {
      steepest = Math.max(steepest, dimmed(w, land) - before)
      before = dimmed(w, land)
      return false
    })
    assert.equal(before, 1)
    assert.ok(steepest < 0.02, 'it takes its time: ' + steepest)
    assert.ok(def.dark(w) > 0.5 && def.dark(w) < 0.75, 'dark, but not black: ' + def.dark(w))
    w.set(land, 'unplugged', false)
    assert.ok(
      run('', 4 * second, () => dimmed(w, land) === 0),
      'it is on again',
    )
  })

  test('Once after supper a hand comes, checks the drawing and never comes again' + how, () => {
    const game = start(212, 33, { calm, on: ['supper'] })
    const { w, land, run } = game
    const hand = game.who('hand')
    assert.ok(
      run('', 40 * second, () => hand.here),
      'it comes',
    )
    assert.ok(
      run('', 30 * second, () => !hand.here),
      'it goes',
    )
    assert.ok(w.on(land, 'checked'))
    const next = start(212, 33, { calm, found: [...w.found], on: ['supper'] })
    assert.ok(next.w.on(next.land, 'checked'), 'the tick stays')
    assert.ok(!next.run('', 60 * second, () => next.who('hand').here), 'and it does not come again')
  })

  test('One of the far hills is another one after a while' + how, () => {
    const game = start(128, 10, { calm })
    const hill = game.who('hill')
    const before = hill.n
    const phases = new Set()
    game.run('', 95 * second, () => {
      phases.add(hill.phase)
      return false
    })
    assert.equal(hill.n, before + 1)
    assert.equal([...phases].join(), calm ? 'stands' : 'stands,goes,gone,drawn')
  })

  test('A loud call rolls a hanging sheet up, and it comes down again' + how, () => {
    const game = start(148, 10, { calm })
    const [page] = game.all('page')
    game.run('', second)
    assert.equal(page.open, 0)
    game.w.call('thud', game.h.x, game.h.y, null, 400)
    assert.ok(
      game.run('', 3 * second, () => page.open === 1),
      'it is up',
    )
    assert.ok(
      game.run('', 6 * second, () => page.open === 0),
      'it hangs',
    )
    // It does not flap at every noise.
    game.w.call('thud', game.h.x, game.h.y, null, 400)
    assert.ok(!game.run('', 3 * second, () => page.open > 0))
  })

  test('Somebody far away lifts a lamp when she sits in the quiet room' + how, () => {
    const game = start(60, 31, { calm })
    const { w, run } = game
    run('', 2 * second)
    const found = () => [...w.found].some((one) => one.includes('lantern:unfinished'))
    assert.ok(!found())
    assert.ok(run('down', 12 * second, found), 'she has seen it')
  })

  test('The birds come down when she is still, and rise when she walks' + how, () => {
    const game = start(104, 16, { calm })
    const birds = game.who('birds')
    game.run('right', 20)
    assert.ok(birds.sits < 1)
    assert.ok(
      game.run('down', 12 * second, () => birds.sits === 1),
      'they sit',
    )
    assert.ok(
      game.run('left', 3 * second, () => birds.sits < 0.5),
      'they rise',
    )
  })
}

test('With the colours comes the old song, from the country itself and with nothing left out', () => {
  const { w, land, run } = start(222, 33)
  const heard = []
  const chord = () => [...w.held.values()].some((one) => one.sound === 'chord')
  const { noise } = w
  w.noise = (name, x, y, more) => {
    if (name === 'pluck') heard.push(more.note)
    return noise(name, x, y, more)
  }
  run('', second)
  assert.ok(!chord())
  run('down', 24 * second)
  assert.ok(chord())
  assert.ok(heard.join().includes('3,2,1,0,-1,1,2,3'), heard.join())
  run('right', second)
  run('', 3 * second, () => land.state.bloom === 0)
  run('', second)
  assert.ok(!chord())
})

test('The lamp goes out by itself every few minutes, for a breath', () => {
  const { w, land, run } = start(118, 35)
  const times = []
  let was = false
  run('', 340 * second, () => {
    const out = dimmed(w, land) > 0.6
    if (out !== was) times.push(Math.round(w.time))
    was = out
    return false
  })
  assert.equal(times.length, 4, times.join())
  assert.ok(times[1] - times[0] <= 5, times.join())
})

test('The line behind the land goes on while she walks, and thinks when she stands', () => {
  const game = start(210, 33)
  const { run, h } = game
  const pen = game.all('pen').at(-1)
  const drawn = (keys, ticks) => {
    const before = pen.drawn
    run(keys, ticks)
    return pen.drawn - before
  }
  drawn('', second)
  assert.equal(drawn('', 2 * second), 0)
  assert.ok(drawn('right', second) > 30, 'it draws, and she is at ' + h.x)
  const quiet = start(210, 33, { calm: true }).all('pen').at(-1)
  assert.ok(quiet.drawn > 0, 'without motion most of it is there')
})

test('At the end of the paper something passes close in front of her before long', () => {
  const { all, run, w } = start(210, 33)
  const close = [...all('tracing'), ...all('loose')]
  assert.ok(
    run('', 95 * second, () => close.some((one) => one.here)),
    'nothing came until ' + w.time,
  )
})
