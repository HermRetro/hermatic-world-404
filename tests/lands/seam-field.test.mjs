import assert from 'node:assert/strict'
import test from 'node:test'
import { equip } from '../../src/game/inventory.js'
import { joins, pattern } from '../../src/lands/seam/parts/volume.js'
import { afloat, colOf, rowOf, seam } from '../helpers/seam.mjs'

function start(col, row, options = {}, enter = seam) {
  const game = enter(col, row, options)
  const { w, run } = game
  run('', 20)
  function cast(tool = 'bobbin', keys = '') {
    assert.ok(equip(w, tool))
    run(keys ? 'tool+' + keys : 'tool')
    return w.gear.tools.pocket.last
  }
  return { ...game, cast, has: (id) => w.on(game.land, id) }
}

test('1 · A wound reel stops at the clasp. The thread slips under it only from the sea', () => {
  const { w, h, cast, run, go, land, has, lineOf, again } = start(62, 38, { found: ['item:key'] })
  run('left', 8)
  assert.ok(cast('key').hit)
  run('', 320)
  assert.equal(lineOf(), 96)
  run('', 600)
  assert.equal(land.kept.at, 64)
  assert.ok(!has('pin1'))
  assert.ok(go(65.5))
  run('left', 4)
  assert.ok(cast().hit && has('pin1'))
  assert.ok(run('up', 2400, () => rowOf(h.y) < 17.4))
  run('left', 90, () => colOf(h.x) < 63.7)
  run('left+jump', 140, () => !!h.ground)
  assert.ok(colOf(h.x) < 59 && rowOf(h.y) < 21)
  assert.ok(w.on(land, 'pin1'))
  assert.equal(again().lineOf(), 64)
})

test('1 · Taking a crank out of the hands of the spring stops it on a whole column', () => {
  const { run, use, cast, lineOf } = start(62, 38, { found: ['item:key'] })
  run('left', 8)
  cast('key')
  run('', 415)
  assert.ok(use('spool-1'))
  run('', 140)
  const stopped = lineOf()
  run('', 440)
  assert.ok(Number.isInteger(stopped) && stopped > 64 && stopped < 96)
  assert.equal(lineOf(), stopped)
})

test('2 · One turn of thread, then walk BALLOONS to the owl and collect the card', () => {
  const { w, run, go, use, cast, has, lineOf, thing, lead } = start(62, 38)
  const book = thing('balloons')
  run('left', 5)
  assert.ok(cast().hit)
  run('', 141)
  assert.equal(lineOf(), 90)
  assert.ok(go(66.2) && use('balloons'))
  assert.ok(go(91))
  assert.ok(run('', 900, () => book.content))
  assert.ok(book.fish && rowOf(book.y) < 26)
  go(84)
  run('', 60)
  assert.ok(lead(94))
  run('', 240)
  assert.ok(w.found.has('seam/owl'))
  assert.ok(go(85.5))
  run('', 260)
  assert.ok(has('card'))
})

// Fetch the actual stool. A jump from each tread of the winding stair with
// the stool over her head has to fit under the other half of the stair.
function launch(line, from) {
  const game = start(66, 58, { line, on: ['card'], found: ['item:flag'] })
  const { h, run, go, use, thing } = game
  assert.ok(use('stool') && go(71.4))
  run('', 59)
  for (const goal of [71, 74, 71.5, 74, 71.5, 74, 71.5, 74]) {
    const dir = goal > colOf(h.x) ? 'right' : 'left'
    run(dir + '+jump', 60, () => Math.abs(colOf(h.x) - goal) < 0.16)
    run('jump', 34)
    run('', 58)
  }
  assert.equal(rowOf(h.y), 38)
  assert.ok(go(from))
  assert.ok(run('right+jump', 90, () => thing('stool').fish))
  return game
}

test('3 · Signal from the bank and catch the returning turtle above the chest', () => {
  const { h, cast, run, thing, use, has } = launch(96, 94)
  const stool = thing('stool')
  run('left', 22)
  run('', 309)
  run('right', 4)
  const out = stool.x
  assert.ok(cast('flag', 'up').hit && stool.called)
  run('right+jump', 34)
  run('', 13)
  assert.ok(stool.x < out && use('stool'))
  assert.ok(run('', 3600, () => colOf(h.x) >= 119))
  assert.ok(run('', 60, () => h.hold?.prompt() === 'Open'))
  run('use')
  assert.ok(has('pin2'))
})

test('4 · MOTHS circles a pool of light first, then finds the polyp and opens the cage', () => {
  const { h, cast, go, run, use, thing, crank, has } = start(133, 32, {
    line: 145, on: ['pin2'], found: ['item:lens'],
  })
  const book = thing('moths')
  assert.ok(go(134.5) && use('moths') && go(142))
  cast('lens')
  go(146, { most: 40 })
  assert.ok(run('', 600, () => book.lamp?.by === h && book.content))
  assert.ok(run('', 1800, () => book.lamp?.by === thing('polyp') && colOf(book.x) > 153))
  go(123, { most: 300 })
  assert.ok(crank('spool-3', 160))
  run('', 200)
  assert.ok(has('cage'))
})

test('5 · Hitch the living stool, get into the cellar ahead of the line and escape with POTATOES', () => {
  const { w, run, cast, thing, go, use, lineOf } = launch(78, 77.1)
  run('left', 10)
  run('right', 3)
  assert.ok(cast('bobbin', 'up').hit && thing('stool').tied)
  run('', 213)
  assert.ok(lineOf() > 79 && go(72.8))
  run('down')
  run('', 60)
  assert.ok(go(104, { most: 400 }))
  const book = thing('potatoes')
  assert.ok(run('', 4800, () => !book.fish))
  run('', 960)
  assert.ok(!thing('stool').tied)
  assert.ok(go(105.4))
  run('', 90)
  assert.ok(use('potatoes') && go(98.4) && use('fire-door'))
  run('', 120)
  assert.ok(go(90) && w.carried === book)
})

test('6 · Weight remembers its pan. Wind up a hook and reach back to let it down', () => {
  const { land, cast, run, go, thing, again } = start(9, 58, {
    kept: { pan: 'potatoes', hem: 55 }, found: ['item:key'],
  })
  cast('key')
  assert.ok(go(15))
  const loose = () => !thing('potatoes').fish || land.kept.pan !== 'potatoes'
  assert.ok(!run('', 510, loose))
  const up = again()
  up.run('', 40)
  assert.ok(up.thing('potatoes').fish && rowOf(up.land.state.low) === 40)
  assert.ok(!run('', 540, loose))
  assert.equal(land.kept.hook, 1)
  assert.equal(rowOf(thing('potatoes').y), 40)
  run('left', 3)
  assert.ok(cast().hit)
  assert.ok(!run('', 420, loose))
  const down = again()
  down.run('', 40)
  assert.ok(down.thing('potatoes').fish && rowOf(down.land.state.low) === 55)
  assert.ok(!run('', 540, loose))
  assert.equal(land.kept.hook, 0)
  assert.equal(rowOf(thing('potatoes').y), 55)
  assert.equal(again().land.kept.pan, 'potatoes')
})

test('7 · Find the tiny roof with the lens and wind the lid while walking to the forms', () => {
  const { w, cast, run, go, use, thing, land, has } = start(52, 35, { found: ['item:lens', 'item:key'] })
  assert.ok(cast('lens').hit && thing('tank').until > w.time)
  run('', 5)
  assert.ok(cast('key').hit && go(50.4))
  run('', 489)
  assert.equal(land.kept.notch, 2)
  assert.ok(use('paperweight') && go(52) && use('forms'))
  assert.ok(run('', 2200, () => has('castle')))
  assert.ok(thing('castle-roof').broken)
})

for (const line of [44, 47]) {
  test('8 · Lower the real stone on a thread at ' + line + ' and get it back', () => {
    const { w, h, run, go, use, thing, cast, has } = start(57, 30, { line, on: ['pin1'] }, afloat)
    const stone = thing('pebble-1')
    go(59.6, { keys: 'down' })
    run('down', 200)
    assert.ok(use('pebble-1'))
    run('up+jump', 200, () => rowOf(h.y) < 32)
    assert.ok(go(55.3, { keys: 'up' }))
    run('down', 200, () => rowOf(h.y) > 29.9)
    assert.ok(Math.abs(h.x - thing('chimney').x) > 60)
    assert.ok(cast('bobbin', 'down').hit && !w.carried)
    assert.ok(thing('chimney').has === stone)
    run('', 840)
    assert.ok(!stone.gone && !thing('chimney').has)
    assert.equal(!!has('hearth'), line === 47)
    if (line === 44) assert.ok(stone.x > thing('chimney').x + 7)
    else assert.equal(stone.x, stone.homeX)
  })
}

test('9 · The only continuous chain of stitches is the one in the far book', () => {
  function chains(used, rest) {
    if (!rest.length) return [used]
    return rest.flatMap((volume) => {
      if (used.length && !joins({ volume: used.at(-1) }, { volume })) return []
      return chains([...used, volume], rest.filter((other) => other !== volume))
    })
  }
  assert.deepEqual(chains([], [1, 2, 3, 4, 5]), [pattern])
})

test('10 · Cast to the lamp. Carry BALLOONS across the tables. Wind the projector to catch it', () => {
  const { w, h, land, has, cast, run, use, go, thing, lineOf, again } = start(53, 35, {
    line: 106, on: ['pin1'], found: ['item:key','item:lens'],
  })
  cast()
  run('', 62)
  assert.equal(land.kept.notch, 0)
  assert.ok(go(55) && cast().hit)
  run('', 42)
  assert.ok(has('night'))
  assert.ok(go(66.2) && use('balloons'))
  assert.ok(go(84) && go(101.2))
  run('', 50)
  run('right+jump', 68, () => colOf(h.x) > 104.6)
  run('jump', 20)
  run('', 80)
  const book = thing('balloons')
  const glass = thing('showcase')
  assert.ok(cast('lens').hit && glass.until > w.time)
  run('right', 50, () => !w.carried)
  run('left', 6)
  run('', 14)
  assert.ok(book.fish && !glass.has)
  assert.ok(cast('key').hit)
  run('', 500)
  assert.ok(go(107))
  run('', 120)
  assert.equal(lineOf(), 110)
  assert.ok(glass.has === book && glass.lit === 1)
  const later = again(107, 32)
  later.run('', 20)
  assert.equal(later.thing('showcase').has?.title, 'balloons')
})

test('11 → 9 · Listen to the shell, play the handheld, clear the pane, take an impression and return', () => {
  const { w, land, run, cast, go, thing, has, again } = start(163, 5, {
    line: 146, on: ['pin1','pin2'], gear: ['handheld'],
    found: ['tape:amethyst','item:fork','item:ink','item:lens'],
  })
  run('left', 6)
  assert.ok(cast('fork').hit && thing('shell').sung > 0)
  run('', 41)
  assert.ok(!has('rim'))
  assert.ok(equip(w, 'handheld'))
  run('tool', 4)
  run('', 1500)
  assert.ok(has('rim') && go(154))
  assert.ok(!has('pattern') && cast('fork').hit)
  run('', 350)
  assert.ok(thing('pane').open && go(152))
  assert.ok(cast('ink').hit && w.on(land, 'pattern'))
  const back = again(141, 52)
  back.run('', 20)
  assert.ok(back.w.on(back.land, 'pattern'))
  assert.ok(equip(back.w, 'lens'))
  back.run('tool')
  assert.ok(back.thing('lent').readUntil > back.w.time)
  assert.ok(!back.w.on(back.land, 'between'))
})
