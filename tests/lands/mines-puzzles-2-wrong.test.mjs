import assert from 'node:assert/strict'
import test from 'node:test'
import { at, begin, colOf, ticks } from '../helpers/mines.mjs'

// The second half of the puzzles, done as somebody does them who does not know yet: with the wrong thing, in
// the wrong place, left in the middle, and come back to. Nothing may be lost, and nothing opens by itself.
const put = ({ h, run }, col, row) => {
  Object.assign(h, { ...at(col, row), vx: 0, vy: 0, ground: null })
  run('', 100)
}
const placed = (it, w, land, col, row) => {
  Object.assign(it, { homeX: land.left + col * 16, homeY: land.top + row * 16, placed: null })
  it.kind.start(it, w)
}

// The ledger: where a bell stands is what it writes.
function rung(game, col, row) {
  const { thing, w, land, run } = game
  const bell = thing('hand-bell')
  placed(bell, w, land, col, row)
  run('', 30)
  w.call('bell', bell.x, bell.y - 24, bell, 480, { sound: 'handbell', note: 3 })
  run('', ticks(9))
}
test('Only just right of the low stone the first row fits, nowhere else in the room', () => {
  const fits = []
  for (const [row, from, to] of [
    [68, 122, 128],
    [74, 131, 156],
    [68, 143, 152],
  ])
    for (let col = from; col <= to; col += 1) {
      const game = begin(134, 74)
      rung(game, col, row)
      if (game.on('ledger')) fits.push([col, row])
      assert.ok(!game.on('cup'), `the second row at ${col}, ${row}`)
    }
  assert.deepEqual(
    fits.map(([, row]) => row),
    fits.map(() => 74),
    JSON.stringify(fits),
  )
  assert.ok(fits.length >= 1 && fits.every(([col]) => col >= 137 && col <= 140), JSON.stringify(fits))
})

test('The bell is where it was when she comes again, wherever she left it', () => {
  for (const [col, row] of [
    [150, 74],
    [122, 68],
    [105, 74],
  ]) {
    const game = begin(123, 68)
    const { go, run, w, thing } = game
    const bell = thing('hand-bell')
    go(125)
    run('use', 1)
    assert.ok(w.carried === bell)
    put(game, col, row)
    run('use', 1)
    run('', 100)
    put(game, 20, 36)
    run('', ticks(20))
    put(game, 123, 68)
    go(colOf(bell.homeX) - 0.5)
    run('', 60)
    const near = Math.abs(bell.x - bell.homeX) < 12 && Math.abs(bell.y - bell.homeY) < 12
    assert.ok(near || w.carried === bell || bell.y < at(0, 77).y, `${colOf(bell.x)}`)
    assert.ok(!bell.gone)
  }
})

test('Felt makes any stone dumb, also one of the four, and she can always take it away again', () => {
  const game = begin(74, 44)
  const { go, run, w, land, thing, wait, on } = game
  const [felt, first] = [thing('cushion'), thing('voice-1')]
  placed(felt, w, land, 75, 44)
  run('', 60)
  go(74.6)
  run('use', 1)
  assert.ok(w.carried === felt)
  go(78)
  run('use', 1)
  assert.ok(first.has === felt)
  // The second one is heard by the ear, the first keeps still.
  w.call('bell', first.x, first.y - 30, null, 480)
  wait(3)
  assert.ok(first.rang < 0 && thing('voice-2').rang > 0)
  assert.ok(!on('heart'))
  // Away for a while. Either it lies there still or it has gone home, but the stone never keeps nothing.
  put(game, 20, 36)
  wait(15)
  put(game, 77, 44)
  if (first.has) {
    assert.ok(Math.abs(felt.x - first.x) < 4)
    go(78)
    run('use', 1)
    assert.ok(w.carried === felt)
  }
  assert.ok(!first.has)
})

test('The heart sung with the bell on her head and at the edge of the picture opens as well', () => {
  const game = begin(76, 44)
  const { go, run, w, land, thing, wait, on } = game
  placed(thing('hand-bell'), w, land, 77, 44)
  run('', 60)
  go(76.4)
  run('use', 1)
  assert.ok(w.carried === thing('hand-bell'))
  for (const col of [78, 85, 89]) {
    go(col)
    run('use', 1)
  }
  wait(6)
  // She may have thrown it instead of striking, but nothing is lost and the song still goes.
  if (!on('heart')) {
    assert.ok(w.carried === thing('hand-bell') || thing('hand-bell').under)
    go(76)
    wait(5)
    for (const col of [78, 85, 89]) {
      go(col)
      run('use', 1)
    }
    wait(6)
  }
  assert.ok(on('heart'))
})

test('Sung once, it is a room in a loaded game, and the four stones play by themselves in time', () => {
  const { w, thing, on, wait } = begin(88, 44, { found: ['on:mines/heart'] })
  assert.ok(w.on(null, 'mines/heart') || on('heart'))
  assert.equal(thing('ear').opened, true)
  wait(26)
  const [one, two, three, four] = [1, 2, 3, 4].map((n) => thing('voice-' + n).rang)
  assert.ok(one > 0 && one < two && two < three && three < four, `${[one, two, three, four]}`)
})

test('The Canon left in the middle is quiet when she comes back, and takes the whole song again', () => {
  const game = begin(20, 56, { found: ['on:mines/canon'] })
  const { go, run, wait, on } = game
  go(8)
  run('use', 1)
  put(game, 64, 56)
  wait(8)
  put(game, 32, 56)
  run('use', 1)
  wait(8)
  assert.ok(!on('plug'))
})

test('A wire from horn to horn does nothing by itself, and pulled out again it is late as ever', () => {
  const game = begin(145, 36, { gear: ['cable'] })
  const { go, run, on, wait, w, thing } = game
  const cable = w.gear.tools.cable
  go(154.4)
  run('use', 1)
  go(149.9)
  run('use', 1)
  assert.ok(
    cable.far(thing('horn-stone')) === thing('horn-stump'),
    'the other way round it holds as well',
  )
  wait(6)
  assert.ok(!on('wire'))
  run('use', 1)
  wait(0.3)
  assert.ok(!cable.far(thing('horn-stone')))
})

test('The square stays in the cupboard until it is open', () => {
  const { go, run, w, on } = begin(149, 36)
  go(151.5)
  run('down', ticks(4))
  assert.ok(!on('wire') && !w.found.has('square:mines-4'))
})

test('Knocks: three, five, or a pause too long mean no, and she can begin again at once', () => {
  const game = begin(16, 30)
  const { go, run, wait, on } = game
  go(13.6)
  for (const gaps of [
    [0.8, 0.4],
    [0.8, 0.4, 0.8, 0.4],
    [0.8, 0.4, 2.4],
  ]) {
    run('use', 1)
    for (const gap of gaps) {
      wait(gap)
      run('use', 1)
    }
    wait(6)
    assert.ok(!on('tuesday'), gaps.join())
  }
  assert.ok(!on('tuesday'))
  // Left in the middle, and back.
  run('use', 1)
  put(game, 40, 36)
  wait(4)
  put(game, 13.6, 30)
  wait(2)
  run('use', 1)
  for (const gap of [0.7, 0.35, 0.7]) {
    wait(gap)
    run('use', 1)
  }
  wait(6)
  assert.ok(on('tuesday'))
})

test('To the song of the night watch the far lamps stand as the second row wants them', () => {
  const { h, w, land, wait } = begin(139, 14)
  const men = land.state.behind.far.find((one) => one.act.name === 'watchmen')
  wait(5)
  assert.ok(!men.posed)
  w.call('tune:nightwatch', h.x, h.y - 20, null, 260)
  wait(1.5)
  assert.equal(men.posed, 1)
  wait(22)
  assert.equal(men.posed, 0)
})

test("The Miner's Sun in the wide hall takes the voice of whatever rings under it", () => {
  const { go, run, wait, thing } = begin(74, 44)
  const sun = thing('sun')
  const lit = []
  assert.equal(sun.voice, null)
  go(78)
  run('use', 1)
  wait(2.2)
  lit.push(sun.voice)
  go(85)
  run('use', 1)
  run('', ticks(4), () => sun.voice === 'middle')
  lit.push(sun.voice)
  assert.deepEqual(lit, ['low', 'middle'])
})
