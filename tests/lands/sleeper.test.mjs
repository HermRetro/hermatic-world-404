import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { load } from '../../tools/lands/read.mjs'
import { faults } from '../../tools/lands/whole.mjs'
import { ledge, solid, veil } from '../../src/lands/kit/tiles.js'
import { edges, mountains, skyline } from '../../src/lands/sleeper/country/ground.js'
import {
  around,
  go,
  gone,
  hookOf,
  leftOf,
  lineOf,
  mark,
  over,
  stop,
  wide,
} from '../../src/lands/sleeper/line.js'

const sleeper = await load('sleeper')
const [left, top] = sleeper.def.at
const cols = 400
const place = (col, row) => ({ x: left + col * 16 + 8, y: top + row * 16 })
const squareOf = ({ x, y }) => [Math.floor((x - left) / 16), Math.floor((y - top - 1) / 16)]

/** She stands in a column on the floor of a row. `at` hangs the piece `of` with its left edge at a column. */
function stand(col, row, { of = 'h', at, still = false, ...more } = {}) {
  const world = open('sleeper', { ...place(col, row), ...more })
  if (at !== undefined) {
    const { land, h, run } = world
    const line = lineOf(land)
    const hang = () => (line.phi = wide * hookOf(land, of) + 6400 - at * 16)
    hang()
    if (still) Object.assign(line, { speed: 0, rest: line.phi })
    run('', 4)
    if (!still) hang()
    // What is real of the country has its place now, and carries her.
    for (let n = 0; n < 2; n++) {
      Object.assign(h, place(col, row), { vx: 0, vy: 0, ground: null })
      run('', 1)
    }
  }
  return world
}

test('The openings of the train lie where its neighbours expect them', () => {
  const said = faults([sleeper])
  // Finds, people and signals come after the ground. Whatever else is said here is about the ground.
  assert.deepEqual(
    said.filter((line) => !/^sleeper (has no|never sets) /.test(line)),
    [],
  )
})

// ---- where she can get

/** Ground nobody reaches without what is built later: first and last column, row above it, and why. */
const later = {
  'the high shelf of the Cold Van: ice': [106, 115, 25],
  'compartment 4: its door stays shut': [265, 269, 27],
}
/**
 * What is real of the country. The walker sees it only where it hangs at the start, and by the time anybody
 * comes there it has left; the tests of the round below climb about on it with real keys.
 */
/** What lies on the high shelf. */
const inIce = ['ice-block', 'sleeper-2']
const country = [
  'gap-deck',
  'gap-chair',
  'brush',
  'halt-deck',
  'limb',
  'crown',
  'nest',
  'rope-0',
  'rope-1',
  'hill',
  'spout',
]
// The walker counts the square before a shut door as a trap. With real keys she walks away, see below.
const sills = ['80,33', '120,33', '280,33']

// What is real of the country hangs higher than every roof. It goes on past the train while the walker stands on
// it, and all it knows is the place where it was. With real keys she gets off it on to the roofs, see below.
const lowestLand = 11
const onTrain = (it) => squareOf(it)[1] > lowestLand

/** Stretches of three squares and more of `row` she never came to. */
function unreached({ goal, reached }) {
  const list = []
  for (let i = 1; i < goal.length - 1; i++)
    if ([i - 1, i, i + 1].every((n) => goal[n] === 1 && !reached[n]))
      list.push([i % cols, Math.floor(i / cols)])
  return list
}
const reasonOf = ([col, row]) =>
  Object.keys(later).find((why) => {
    const [from, to, floor] = later[why]
    return col >= from && col <= to && row === floor
  })

for (const gear of [[], ['handheld', 'cable', 'umbrella']])
  playtest(
    `From the veranda with ${gear.join(', ') || 'nothing'} she gets into every carriage and out again`,
    () => {
      const result = explore(sleeper.def, {
        from: Object.values(place(4, 34)).join(),
        gear,
        seconds: 600,
      })
      const never = result.rooms
        .filter(({ all, been }) => all && !been)
        .map(({ room }) => String(room.at))
      assert.deepEqual(never, [])
      const things = result.missed.map((it) => it.name).filter((name) => !name.startsWith('at/'))
      assert.deepEqual(
        things.filter((name) => !country.includes(name) && !inIce.includes(name)),
        [],
      )
      const ground = unreached(result)
      assert.deepEqual(
        ground.filter((square) => !reasonOf(square)),
        [],
      )
      const why = new Set(ground.map(reasonOf))
      assert.deepEqual([...why].sort(), Object.keys(later).sort())
      const lost = result.lost.filter(onTrain).map((it) => String(squareOf(it)))
      assert.deepEqual(
        lost.filter((square) => !sills.includes(square)),
        [],
      )
    },
  )

test('Whoever stands before a door that opens from the other side can walk away from it', () => {
  for (const [col, wall] of [
    [78, 80],
    [118, 120],
    [278, 280],
  ]) {
    const { h, run } = stand(col, 34)
    run('right', 90)
    assert.ok(squareOf(h)[0] < wall, `shut at ${wall}: she is at ${squareOf(h)}`)
    run('left', 90)
    assert.ok(squareOf(h)[0] < col - 4, `back from ${wall}: she is at ${squareOf(h)}`)
  }
  for (const [col, wall] of [
    [83, 80],
    [123, 120],
    [365, 362],
  ]) {
    const { h, run } = stand(col, 34)
    run('left', 90)
    run('use', 2)
    run('', 60)
    run('left', 160)
    assert.ok(squareOf(h)[0] < wall, `open from the right at ${wall}: she is at ${squareOf(h)}`)
  }
})

// ---- the line

test('The country goes by at an even pace, stands only on its marks and never runs past one', () => {
  for (const pace of [120, 240]) {
    const { land, run } = stand(20, 34)
    const line = lineOf(land)
    line.pace = pace
    run('', 240)
    const before = line.phi
    run('', 120)
    assert.equal(line.phi - before, pace)
    stop(land)
    run('', 400)
    assert.equal(line.speed, 0)
    assert.equal(line.phi % mark, 0)
    const rest = line.phi
    run('', 240)
    assert.equal(line.phi, rest)
    go(land)
    run('', 240)
    assert.ok(line.phi > rest && line.speed === pace)
  }
})

test('Pieces exchanged on the board come in at the front and never change beside the train', () => {
  const { land, run } = stand(20, 34)
  const line = lineOf(land)
  line.rush = 20
  const swapped = [...line.hooks]
  ;[swapped[3], swapped[9]] = [swapped[9], swapped[3]]
  const seen = (hook) => {
    const x = leftOf(land, hook)
    return x > land.left - wide - over && x < land.right
  }
  land.kept.order = swapped.join('')
  let before = [...line.hooks]
  for (let n = 0; n < 900; n++) {
    run('', 1)
    for (let hook = 0; hook < 13; hook++)
      if (line.hooks[hook] !== before[hook]) assert.ok(!seen(hook), `hook ${hook} changed in sight`)
    before = [...line.hooks]
  }
  assert.deepEqual(line.hooks, swapped)
})

test('At the tail the country goes on over its roller at every moment, from the first', () => {
  const { land, run } = stand(20, 34)
  const line = lineOf(land)
  line.rush = 4
  for (let n = 0; n < 1100; n++) {
    const reaches = line.hooks.map((_, hook) => (gone(land, hook) ? land.right : leftOf(land, hook)))
    assert.ok(Math.min(...reaches) <= land.left - over, `it ends in sight at ${line.phi}`)
    run('', 1)
  }
})

test('Hills and mountains both meet without a step where two edges are the same, and only there', () => {
  for (const a of Object.keys(edges))
    for (const b of Object.keys(edges)) {
      const same = edges[a][1][0] === edges[b][0][0]
      for (const line of [skyline, mountains]) {
        const step = Math.abs(line(a, wide - 1) - line(b, 0))
        assert.ok(same ? step <= 1 : step >= 9, `${line.name} from ${a} to ${b}: ${step}`)
      }
    }
})

// ---- the great round

test('Standing on the platform she is held back by the gauge and set down on the roof', () => {
  const { h, land, run } = stand(30, 17, { at: 8 })
  run('', 840)
  assert.ok(!land.state.round && !h.ride)
  const [col, row] = squareOf(h)
  assert.ok(col >= 12 && col <= 16 && row <= 21, 'she is at ' + squareOf(h))
})

for (const [name, col, row, of, keys] of [
  ['Ducked on the platform', 30, 17, 'h', 'down'],
  ['In the room in the tree', 30, 9, 'w', ''],
  ['On the hill over the tunnel', 30, 5, 't', ''],
])
  test(`${name} she goes the whole round below the train and comes in at the front`, () => {
    const { h, land, run } = stand(col, row, { of, at: 10 })
    assert.ok(run(keys, 1600, () => h.ride))
    const { part, dx } = land.state.round
    let deepest = h.y
    let most = h.x
    const done = run(keys, 2400, () => {
      deepest = Math.max(deepest, h.y)
      most = Math.max(most, h.x)
      return !h.ride
    })
    assert.ok(done, 'she is at ' + squareOf(h))
    assert.ok(deepest > -1430 && most > land.right, 'below the train and behind the curtain')
    assert.ok(Math.abs(h.x - (land.right - 64)) < 8, 'she is at ' + squareOf(h))
    assert.ok(Math.abs(h.x - part.x - dx) <= 3, 'on the same place of the same piece')
    assert.equal(squareOf(h)[1] + 1, row)
    run(keys, 6)
    assert.ok(h.ground === part)
  })

test('Below the train Right makes it go twice as fast, and any key wakes a country that stands', () => {
  const { h, land, run } = stand(30, 17, { at: 10 })
  run('down', 1600, () => h.ride)
  run('', 200)
  stop(land)
  run('', 500)
  const at = h.x
  run('', 200)
  assert.equal(h.x, at)
  run('up', 5)
  run('right', 200)
  const before = h.x
  run('right', 120)
  const fast = h.x - before
  const then = h.x
  run('', 240)
  const slow = (h.x - then) / 2
  assert.ok(fast > slow * 1.4, `${fast} px and ${slow} px a second`)
})

test('Hanging on a rope she is on the limb by the time she comes round', () => {
  const { h, run } = stand(28, 15, { of: 'w', at: 20 })
  run('up', 30)
  assert.ok(h.hold, 'she has the rope')
  assert.ok(run('', 1600, () => h.ride))
  assert.ok(run('', 2400, () => !h.ride))
  run('', 6)
  assert.equal(squareOf(h)[1], 11, 'she is at ' + squareOf(h))
})

test('From the limb of the Wood and from the hill she gets down on to the train at either end', () => {
  for (const [of, name, col, row] of [
    ['w', 'limb', 12, 12],
    ['w', 'limb', 26, 12],
    ['t', 'hill', 20, 5],
  ])
    for (const way of ['left', 'right']) {
      const { h, run } = stand(60 + col, row, { of, at: 60 })
      assert.equal(h.ground?.name, name)
      run(way, 900, () => h.ground && squareOf(h)[1] > lowestLand)
      assert.ok(squareOf(h)[1] >= 17, `${name}, ${way}: she is at ${squareOf(h)}`)
    }
})

// ---- falling, and getting up again

test('Who drops between two carriages is taken to the tail, ducks by herself and lands on the veranda', () => {
  for (const col of [159, 199, 398]) {
    const { h, run } = stand(col, 34)
    run('', 60)
    assert.ok(
      run('', 8200, () => squareOf(h)[0] < 6 && !!h.ground && squareOf(h)[1] <= 33),
      `from ${col} she is at ${squareOf(h)}`,
    )
  }
})

test('Whoever walks or leaps off the tail comes back to the veranda', () => {
  for (const keys of ['left', 'left+jump']) {
    const { h, run } = stand(4, 34)
    run('left', 10)
    const off = run(keys, 90, () => squareOf(h)[0] < 0)
    assert.ok(off, keys + ': she is still on the train')
    run('', 600)
    // On the boards, on the coach that waits there and reaches a little over them, on a step of the mast
    // above, or on the iron step below.
    const back = h.ground && h.ground.id !== 'sleeper/net' && h.y <= place(0, 36).y
    assert.ok(back && squareOf(h)[0] >= -1, `${keys}: ${squareOf(h)}`)
  }
})

test('Every bellows throws her back over the roofs', () => {
  const { land } = stand(20, 34)
  const all = land.things.filter((it) => it.name.includes('bellows-'))
  assert.equal(all.length, 7)
  for (const { x } of all) {
    const { h, run } = open('sleeper', { x, y: top + 28 * 16, found: ['on:sleeper/gangway'] })
    let highest = h.y
    run('', 200, () => {
      highest = Math.min(highest, h.y)
      return false
    })
    assert.ok(highest <= top + 18 * 16, `at ${squareOf({ x, y: highest })}`)
  }
})

test('The heap cannot be climbed from the roof, but from the platform, going or standing', () => {
  const alone = stand(266, 18, { at: 100, still: true })
  alone.run('right', 60)
  for (let n = 0; n < 6; n++) alone.run('right+jump', 60)
  assert.ok(squareOf(alone.h)[1] >= 19, 'she is at ' + squareOf(alone.h))
  for (const still of [true, false]) {
    const { h, run } = stand(266, 18, { at: still ? 262 : 266, still })
    run('right+jump', 50)
    run('right', 60)
    run('right+jump', 60)
    run('right', 60)
    assert.ok(squareOf(h)[0] >= 282 && squareOf(h)[1] < 19, 'she is at ' + squareOf(h))
  }
})

// ---- measures that puzzles depend on

const bitsOf = (land, page = 'now') => {
  const { bits } = land.pages.get(page)
  return (col, row) => bits[row * cols + col]
}

test('Nothing fixed stands as high as the country goes', () => {
  const { land } = stand(20, 34)
  const bits = bitsOf(land)
  // The curtain at the front is the only thing that reaches up there.
  for (let col = 0; col < 399; col++)
    for (let row = 0; row < 14; row++) assert.equal(bits(col, row) & (solid | ledge), 0, `${col},${row}`)
})

/** What is designed for a place: first and last column and the row of its floor. */
const kept = {
  'veranda, with the stop of the coach': [2, 9, 34],
  "the Inspector's desk under the cupola": [20, 31, 28],
  'barrier and crawl': [34, 38, 34],
  'the sheep and her rail': [49, 54, 34],
  'the double bass': [62, 63, 34],
  'square:sleeper-1, on the rack': [58, 62, 28],
  Hodge: [98, 104, 34],
  'square:sleeper-2, on the high shelf': [106, 115, 26],
  'sorting counter': [130, 137, 30],
  'the flap for the mail': [146, 149, 34],
  'garden and fire': [168, 170, 34],
  "Odile's kitchen": [172, 187, 34],
  "Odile's ridge, seat of the lantern": [179, 180, 17],
  'the attic': [174, 185, 28],
  'letterbox pole': [192, 195, 22],
  'the bear': [206, 211, 34],
  'Miss Marten and the hole:clockwork-3 opposite her': [212, 219, 34],
  'the piano': [220, 225, 27],
  'compartment 1': [244, 249, 28],
  'compartment 2, square:sleeper-3 in the boot before it': [251, 256, 28],
  'compartment 3': [258, 263, 28],
  'compartment 4': [265, 269, 28],
  'compartment 5': [271, 275, 28],
  'the tiny room': [288, 293, 28],
  'crate of earth and toy train': [302, 305, 34],
  'the board with thirteen hooks': [324, 350, 28],
  'the table laid for two': [328, 340, 34],
  'cab, with the cord of the whistle': [363, 369, 34],
  'the bedroom in the boiler': [382, 390, 32],
  'front platform': [392, 396, 32],
}

test('Every place that is kept for later has a floor and room for her', () => {
  const { land } = stand(20, 34)
  const bits = bitsOf(land)
  const wrong = []
  for (const [name, [from, to, row]] of Object.entries(kept))
    for (let col = from; col <= to; col++) {
      const floor = bits(col, row) & (solid | ledge)
      if (!floor || [1, 2, 3].some((n) => bits(col, row - n) & solid))
        wrong.push(`${name}: ${col},${row}`)
    }
  assert.deepEqual(wrong, [])
})

test('The two hidden rooms look solid and can be walked into', () => {
  const { land } = stand(20, 34)
  const bits = bitsOf(land)
  for (const [col, row] of [
    [228, 25],
    [135, 34],
  ])
    assert.ok(bits(col, row) & veil && !(bits(col, row) & solid), `${col},${row}`)
  const pantry = stand(226, 27)
  pantry.run('right', 90)
  assert.ok(squareOf(pantry.h)[0] >= 229, 'she is at ' + squareOf(pantry.h))
  const dog = stand(159, 34)
  dog.run('', 2400, () => squareOf(dog.h)[0] <= 135)
  dog.run('left+jump', 60)
  dog.run('', 30)
  assert.ok(squareOf(dog.h)[1] <= 35, 'she is at ' + squareOf(dog.h))
})

test('On the old page the gallery leads through a saloon into the attic', () => {
  const { land } = stand(20, 34)
  const bits = bitsOf(land, 'then')
  for (let col = 145; col <= 187; col++) {
    assert.ok(bits(col, 28) & (solid | ledge), 'floor at ' + col)
    for (const row of [25, 26, 27]) assert.equal(bits(col, row) & solid, 0, `open at ${col},${row}`)
  }
  // And there is no mountain in the Baggage car.
  for (let col = 284; col < 316; col++)
    for (let row = 31; row < 34; row++) assert.equal(bits(col, row) & solid, 0, `${col},${row}`)
  assert.equal(around, 13 * wide)
})

// ---- what makes the carriages rooms

test('She can hop on a bench, a table and a bed, and walks past them on the floor', () => {
  for (const [col, floor, high] of [
    [46, 34, 17],
    [223, 34, 31],
    [260, 28, 21],
    [384, 32, 24],
  ]) {
    const { h, run } = stand(col, floor)
    const foot = h.y
    run('jump', 60)
    run('', 60)
    assert.equal(foot - h.y, high, 'on what stands at ' + col)
    const low = stand(col - 2, floor)
    low.run('right', 40)
    assert.ok(low.h.y === foot && squareOf(low.h)[0] > col - 1, 'past what stands at ' + col)
  }
})

test('Furniture is no way up to what puzzles keep out of reach', () => {
  // From the highest block of ice to the shelf, and from the counter to the gallery of the Mail Van.
  for (const [col, floor, over] of [
    [114, 34, 26],
    [133, 30, 26],
  ]) {
    const { h, run } = stand(col, floor)
    let highest = h.y
    for (let n = 0; n < 5; n++)
      run('jump', 60, () => {
        highest = Math.min(highest, h.y)
        return false
      })
    assert.ok(highest > top + over * 16, `from ${col} she gets to ${squareOf({ x: h.x, y: highest })}`)
  }
})

test('Nothing falls from the sky up here, and the pipes run until somebody turns them off', () => {
  const { land, w, run } = stand(200, 34)
  w.sky.setWeather('storm')
  run('', 300)
  const { rain, snow } = w.sky.at(left + 3200)
  assert.deepEqual([rain, snow], [0, 0])
  assert.equal(land.kept.dry, false)
})
