import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import def from '../../src/lands/waterworks/index.js'

// Who lives in the Waterworks and what there is to find besides the puzzles, played with keys. Columns and rows of
// the land; a row is a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const second = 120
const all = ['handheld', 'cable']

/** She stands somewhere in the land as somebody left it. */
function stand(col, row, { kept = {}, ...more } = {}) {
  const world = open('waterworks', { ...at(col, row), kept, ...more })
  world.run('', 30)
  const { h, w, land, run } = world
  /** Puts her elsewhere without walking there. */
  const put = (c, r) => {
    Object.assign(h, { ...at(c, r), vx: 0, vy: 0, ground: null, lastFloor: at(c, r).y })
    run('', 30)
  }
  /** What a save would hold, and the same land raised from it with her at the same place on another day. */
  const again = (more2 = {}) =>
    stand(col, row, {
      ...more,
      ...more2,
      kept: JSON.parse(JSON.stringify(land.kept)),
      found: [...w.found],
    })
  return { ...world, put, again }
}
const has = (world, name) => world.w.found.has(name) || world.w.found.has('waterworks/' + name)
const on = (world, name) => world.w.on(world.land, name)
const sit = (world, seconds) => world.run('down', Math.round(seconds * second))
/** Everything somebody says in the next seconds, in one string. */
function hear(world, seconds) {
  const lines = new Set()
  world.run('', Math.round(seconds * second), () => void lines.add(world.w.line?.text ?? ''))
  return [...lines].join('\n')
}

test('Toma wants his lunch, knows what she has seen, and is somewhere else once he has a letter', () => {
  const first = stand(87, 16)
  first.run('use', 1)
  assert.match(hear(first, 9), /sandwich/)
  const fed = stand(87, 16, { gear: ['cable'] })
  fed.run('use', 1)
  assert.match(hear(fed, 9), /Right on time/)
  fed.run('use', 1)
  assert.match(hear(fed, 9), /pickle/)
  // The same question on another day finds another answer.
  const later = fed.again()
  later.run('use', 1)
  assert.doesNotMatch(hear(later, 9), /Right on time/)
  const letter = stand(87, 16, { found: ['letter:toma'], gear: ['cable'] })
  letter.run('use', 1)
  letter.run('', 6 * second)
  assert.ok(has(letter, 'sent:toma'), 'he has it')
})

test('Ren lives in his bell until she has been down, and comes back up on every third visit after the door', () => {
  assert.ok(stand(149, 67).w.meets(stand(149, 67).thing('ren')))
  const away = stand(149, 67, { found: ['on:waterworks/ren-down'] })
  assert.ok(!away.w.meets(away.thing('ren')))
  for (const [visits, here] of [
    [1, false],
    [2, true],
    [3, false],
  ]) {
    const world = stand(149, 67, { found: ['on:waterworks/ren-down', 'on:underside/door'], visits })
    assert.equal(!!world.w.meets(world.thing('ren')), here, 'visit ' + world.w.visits('waterworks'))
  }
})

test('The square that lies face down in the Eye trusts her as soon as the sea is out', () => {
  const wet = stand(127, 74, { kept: { w: 1 } })
  sit(wet, 6)
  assert.ok(!has(wet, 'square:waterworks-1') && !has(wet, 'square:waterworks-4'))
  const dry = stand(127, 74, { kept: { b: 1, n: 2, w: 0, t: 3 } })
  sit(dry, 8)
  assert.ok(has(dry, 'square:waterworks-4'))
})

test('The square on the glass floor rolls out for whoever sits down', () => {
  const world = stand(51, 36)
  sit(world, 9)
  assert.ok(has(world, 'square:waterworks-1'))
})

test('A square mends the fourth gauge, and it shows the Tank', () => {
  const world = stand(95, 16, { found: ['square:overflow-2'] })
  const mended = stand(95, 16, { found: ['square:overflow-2', 'home:overflow-2'] })
  const gauges = (w) => w.land.things.filter((it) => it.of === 't' && w.w.meets(it) && it.h).length
  assert.ok(gauges(mended) > gauges(world))
})

test('Secret 1: two seconds with the folded swallows and one flies', () => {
  const world = stand(96, 31)
  sit(world, 3.5)
  assert.ok(has(world, 'swallows'))
  assert.ok(has(world.again(), 'swallows'))
})

test('Secret 2: the bell on the hanging tray brings the otter to tea, but only after its lunch', () => {
  const world = stand(132, 45, { kept: { b: 0, n: 3, w: 1, t: 2, otter: 'n', fed: true }, gear: all })
  const tray = world.thing('tray')
  Object.assign(world.h, { x: tray.x, y: tray.y - 11, vx: 0, vy: 0 })
  world.run('', 20)
  world.run('use', 1)
  assert.ok(
    world.run('', 14 * second, () => has(world, 'tray')),
    'it came',
  )
})

test('The high chair is given up for whoever looks at who sits there', () => {
  const world = stand(45, 12, { gear: all })
  const chair = world.thing('high-chair')
  Object.assign(world.h, { x: chair.x, y: chair.y - 55, vx: 0, vy: 0 })
  world.run('', 20)
  assert.ok(world.w.rests(world.h.ground, chair), 'she stands on it')
  world.run('use', 4 * second)
  assert.ok(on(world, 'high-chair'))
  assert.ok(on(world.again(), 'high-chair'))
})

test('A cap for the smallest crab: found behind the door with the feet, and the largest cap comes free', () => {
  const world = stand(48, 36)
  world.land.state.feet = 1
  world.put(44, 36)
  world.h.x = world.thing('cubicle-1').x
  world.run('use', 1)
  world.run('', second)
  const small = world.thing('small-cap')
  assert.ok(small, 'it hung there')
  assert.notEqual(world.land.state.feet, 1, 'and the feet are elsewhere')
  world.h.x = small.x
  world.run('use', 1)
  world.run('', 30)
  assert.equal(world.w.carried?.name, 'small-cap')
  world.put(46, 72)
  world.h.x = world.thing('crabs').x + 40
  world.run('use', 1)
  world.run('', 2 * second)
  assert.ok(has(world, 'crabs'))
  assert.ok(world.thing('large-cap'), 'nobody sits on it any longer')
  assert.ok(world.again().thing('large-cap'), 'nor on another day')
})

test("The largest cap, left in the Nave, is the newt's", () => {
  const world = stand(150, 36, { found: ['waterworks/crabs', 'crabs'] })
  const big = world.thing('large-cap')
  assert.ok(big)
  Object.assign(big, { x: at(96, 0).x, y: at(0, 45).y, vx: 0, vy: 0, seat: null })
  assert.ok(world.run('', 6 * second, () => on(world, 'cap')))
  assert.ok(!world.thing('large-cap'))
  assert.ok(!world.again().thing('large-cap'))
})

test('The sock from the chute makes a pair, and the mangle plays for it once', () => {
  const world = stand(33, 72, { found: ['on:waterworks/chute'] })
  const sock = world.thing('striped-sock')
  assert.ok(sock, 'it came down with the towels')
  world.h.x = sock.x
  world.h.y = sock.y
  world.run('', 60)
  world.run('use', 1)
  world.run('', 20)
  assert.equal(world.w.carried?.name, 'striped-sock')
  world.put(32, 72)
  world.run('use', 1)
  assert.ok(on(world, 'socks'))
  assert.ok(
    world.run('', 14 * second, () => has(world, 'mangle')),
    'the mangle has played',
  )
  const later = world.again()
  assert.ok(!later.thing('striped-sock'))
  assert.ok(has(later, 'framed-pairs'))
})

test('Three knocks on three days at the round window, and on the last there are two hands beside each other', () => {
  let world = stand(74, 46, { visits: 0 })
  for (const day of [1, 2, 3]) {
    assert.ok(!on(world, 'knock-' + day))
    world.run('use', 1)
    world.run('', 2 * second)
    assert.ok(on(world, 'knock-' + day), 'day ' + day)
    world.run('use', 1)
    world.run('', 2 * second)
    assert.ok(!on(world, 'knock-' + (day + 1)), 'one a day')
    if (day < 3) world = world.again({ visits: day })
  }
  assert.ok(has(world, 'round-window'))
})

test('Behind the organ something answers whoever sits still long enough', () => {
  const world = stand(129, 22)
  sit(world, 5)
  world.run('right', 20)
  assert.ok(!on(world, 'other'))
  sit(world, 9)
  world.run('down', 11 * second, () => on(world, 'other'))
  assert.ok(on(world, 'other'))
  assert.ok(on(world.again(), 'other'))
})

test('The stove behind the organ keeps its fire, and somebody has known it would', () => {
  const world = stand(114, 36, { gear: all })
  const cat = world.thing('organ-cat')
  assert.ok(!world.w.meets(cat))
  world.thing('stove').kind.kindle(world.thing('stove'), world.w)
  world.run('', 20)
  assert.ok(world.w.meets(cat))
  const later = world.again()
  assert.ok(later.thing('stove').lit && later.w.meets(later.thing('organ-cat')))
})

test('She is measured mark by mark, and after the last something looks in at the window', () => {
  const world = stand(158, 44)
  world.h.x = world.thing('measured').x
  for (let n = 0; n < 6; n++) {
    assert.ok(!has(world, 'measured'))
    world.run('use', 1)
    world.run('', 40)
  }
  assert.ok(has(world, 'measured'))
})

test('The other girl feeds what she is not to feed, and waves once she is seen', () => {
  const world = stand(47, 13, { gear: all })
  world.run('use', 6 * second)
  assert.ok(has(world, 'girl:waterworks'))
})

test('The whistle swings over the end of the diving board, one jump away', () => {
  const world = stand(59, 9)
  world.run('right+jump', 60, () => has(world, 'odd:waterworks'))
  if (!has(world, 'odd:waterworks')) world.run('use', 1)
  world.run('', 60)
  assert.ok(has(world, 'odd:waterworks'))
})

test('Whatever is only touched keeps nothing and takes nothing away', () => {
  const world = stand(112, 16, { gear: all })
  const toys = world.land.things.filter((it) => it.art && it.word && it.lasts)
  assert.ok(toys.length > 60)
  const before = JSON.stringify([...world.w.found].sort())
  for (const toy of toys) {
    if (/^cubicle/.test(toy.name ?? '') || !world.w.meets(toy)) continue
    toy.kind.use(toy, world.w, world.h)
  }
  world.run('', 5 * second)
  assert.equal(JSON.stringify([...world.w.found].sort()), before)
})

test('Small fish turn to where the water will go before it goes', () => {
  const world = stand(103, 16, { kept: { b: 0, n: 3, w: 1, t: 2 } })
  const fish = world.land.things.find((it) => it.name === 'shoal-n-82')
  assert.equal(fish.heed, 0)
  world.run('use', 1)
  world.run('', Math.round(0.6 * second))
  assert.ok(fish.heed > 0.5)
  assert.equal(world.land.kept.n, 3, 'the mark has not moved yet')
})

test('Whoever rides up the copper pipe is looked at, and there is a second saucer on the next day', () => {
  const world = stand(98, 16)
  const cat = world.thing('lit-window')
  assert.equal(cat.saucers, 1)
  Object.assign(world.h, {
    ride: { x: cat.x - 30, y: cat.y, step: () => {} },
    x: cat.x - 30,
    y: cat.y + 10,
  })
  cat.kind.step(cat, world.w, 1 / 120)
  world.h.ride = null
  assert.ok(on(world, 'cat-window'))
  assert.equal(world.again().thing('lit-window').saucers, 2)
})

test('Over the dry Eye drops fall upwards, and over the wet one they do not', () => {
  for (const [w, rises] of [
    [0, true],
    [1, false],
  ]) {
    const world = stand(143, 74, { kept: { b: 1, n: 2, w, t: 3 - w } })
    sit(world, 3)
    assert.equal(world.thing('upwards').since !== null, rises)
  }
})

test('Every room has somebody in it, and at least three things to touch', () => {
  const { land, w } = stand(94, 16)
  const names = def.rooms.flat().filter(Boolean)
  for (const { at: spot, name } of names) {
    const inside = (it) => {
      const [c, r] = [Math.floor((it.x - def.at[0]) / 16), Math.floor((it.y - 1 - def.at[1]) / 16)]
      return Math.floor(c / 40) === spot[0] && Math.floor(r / 20) === spot[1]
    }
    const touched = land.things.filter(
      (it) => inside(it) && w.meets(it) && (it.kind.prompt || it.kind.wants),
    )
    assert.ok(touched.length >= 3, name + ' has ' + touched.length)
  }
})

test('Secret 8: up the stair of the old tower and along the gallery to the programme', () => {
  const world = stand(78, 12, { gear: all })
  const { h, run } = world
  run('use', 60)
  assert.ok(h.old, 'nothing here takes E before the handheld does')
  assert.ok(
    run('use+left', 14 * second, () => h.x < at(43, 0).x + 6),
    'she came to ' + (h.x - def.at[0]) / 16,
  )
  assert.equal(Math.round((h.y - def.at[1]) / 16), 6)
  run('', 60)
  run('use', 1)
  assert.ok(has(world, 'page:programme'), 'she has it in her book')
})

test('Secret 11: whoever sits three seconds on the east ledge has seen the lamp in the boat', () => {
  const world = stand(153, 36)
  const him = world.land.state.behind.far.find((it) => it.name === 'lantern:waterworks')
  assert.ok(him, 'he is out there')
  sit(world, 2)
  assert.ok(!has(world, 'lantern:waterworks'), 'two seconds are too short')
  sit(world, 2)
  assert.ok(has(world, 'lantern:waterworks'))
  assert.ok(has(world.again(), 'lantern:waterworks'), 'and has seen it for good')
})

test('The great arrow points at the main wheel once in a game, and not before the third visit', () => {
  const early = stand(136, 60, { visits: 1 })
  early.run('', 90 * second)
  assert.ok(!on(early, 'cursor'), 'the second visit is too early')
  const world = stand(136, 60, { visits: 2 })
  const arrow = world.land.state.behind.far.find((it) => it.name === 'cursor')
  let came = 0
  let was = false
  const watch = () => {
    if (arrow.here && !was) came++
    was = arrow.here
  }
  world.run('', 240 * second, watch)
  assert.equal(came, 1)
  const later = world.again({ visits: 6 })
  assert.ok(on(later, 'cursor'), 'it is kept')
})
