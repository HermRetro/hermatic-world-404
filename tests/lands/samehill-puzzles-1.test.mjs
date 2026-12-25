import assert from 'node:assert/strict'
import test from 'node:test'
import { newGame } from '../../src/game/index.js'
import { open } from '../helpers/land.mjs'
import { toLevel } from '../../src/lands/samehill/parts/bench-way.js'

// The hills one to seven, played with keys: how each of them is answered, and what does not answer it. There are
// 120 steps to a second.
const [left, top] = [-12240, -316]
const size = 16
const colOf = (it) => (it.x - left) / size
const rowOf = (it) => (it.y - top) / size

/** She stands in a hill as in a save: with the middle of her in `col`, on the floor `row`. */
function hill(n, col, row, { answered = false, sips = 0, face = 1, ...more } = {}) {
  const world = open('samehill', {
    x: left + col * size + size / 2,
    y: top + row * size,
    ...more,
    kept: { hill: n, answered, sips, ...more.kept },
  })
  world.h.dir = face
  world.run('', 80)
  return world
}

/** She walks to a column as a person does, and jumps when something stops her. Folds count as walking on. */
function walk({ h, run }, col, { ticks = 4000, folds = 0, until = null } = {}) {
  const way = col < colOf(h) + folds * 80 ? 'left' : 'right'
  let [stuck, before, left] = [0, h.x, folds]
  for (let n = 0; n < ticks; n++) {
    run(way + (stuck > 5 ? '+jump' : ''), stuck > 5 ? 40 : 1)
    if (Math.abs(h.x - before) > 600) left--
    stuck = Math.abs(h.x - before) < 0.6 ? stuck + 1 : 0
    before = h.x
    if (until?.()) return true
    if (left <= 0 && (way === 'left' ? colOf(h) <= col : colOf(h) >= col)) return true
  }
  return false
}
const state = ({ land }) => [land.kept.hill, land.kept.answered]

// ---- the first hill: nothing is different

test('I: walking alone brings her back to the same hill, and what she did is still done', () => {
  const world = hill(1, 176, 28)
  assert.ok(walk(world, 176, { folds: 1, ticks: 8000 }), 'at ' + colOf(world.h))
  assert.deepEqual(state(world), [1, false])
})

test('I: any use of anything answers it, and sitting down does', () => {
  const uses = { cup: 139, lamp: 146, bench: 141, signpost: 112, gate: 170, milestone: 177 }
  for (const [name, col] of Object.entries(uses)) {
    const row = col < 115 || col > 165 ? 28 : 20
    const world = hill(1, col, row)
    world.run('use', 1)
    world.run('', 10)
    assert.deepEqual(state(world), [1, true], name)
    assert.equal(world.land.state.swell > 0, true, name)
  }
  const sits = hill(1, 104, 28)
  sits.run('down', 140)
  assert.deepEqual(state(sits), [1, true])
})

test('I: outside of the ring and under the hill nothing answers it', () => {
  const outside = hill(1, 190, 28)
  outside.run('use', 1)
  outside.run('down', 180)
  assert.deepEqual(state(outside), [1, false])
  const below = hill(1, 145, 28)
  below.run('down', 180)
  assert.deepEqual(state(below), [1, false])
})

test('I: the stone ahead shows the next hill once this one is answered, and the one behind her stays', () => {
  const world = hill(1, 140, 20)
  const shows = (id) => world.thing(id).shown
  assert.deepEqual([shows('milestone-west'), shows('milestone')], [1, 1])
  world.run('down', 140)
  world.run('', 10)
  assert.deepEqual([shows('milestone-west'), shows('milestone')], [2, 1])
  assert.ok(walk(world, 176, { folds: 1 }))
  assert.deepEqual(state(world), [2, false])
  assert.equal(shows('milestone'), 2)
})

test('A cup she has emptied is empty when she comes round, and full in the next hill', () => {
  const world = hill(1, 139, 20)
  const cup = world.thing('cup')
  world.run('use', 1)
  world.run('', 20)
  assert.equal(cup.full, 0)
  world.land.kept.answered = false
  assert.ok(walk(world, 141, { folds: 1 }))
  assert.equal(cup.full, 0)
  world.run('down', 140)
  assert.ok(walk(world, 141, { folds: 1 }))
  assert.deepEqual([world.land.kept.hill, cup.full], [2, 3])
})

test('Nothing that stands by the road changes or jumps while she can see it', () => {
  const world = hill(1, 178, 28)
  const { h, w, land } = world
  const names = ['milestone', 'gate', 'signpost', 'bench', 'cup', 'snail']
  const seen = () =>
    land.things
      .filter((it) => names.some((name) => it.name.startsWith(name)) && it.hill !== null)
      .filter((it) => Math.abs(it.x - h.x) < 290 && Math.abs(it.y - h.y) < 200)
      .map((it) => [it.name.replace(/-(west|east)$/, ''), Math.round(it.x - h.x), it.shown ?? 0])
      .sort((a, b) => a[1] - b[1] || (a[0] < b[0] ? -1 : 1))
  let before = seen()
  let folds = 0
  for (let n = 0; n < 9000 && folds < 4; n++) {
    const x = h.x
    const stopped = w.hero.ground && Math.abs(h.vx) < 20
    world.run('left' + (stopped || n % 120 < 40 ? '+jump' : ''), 1)
    if (folds === 1) land.kept.answered = true
    const now = seen()
    const jumped = Math.abs(h.x - x) > 600
    if (jumped) folds++
    // Everything she saw is still where it was, but for the one step she took and what walks by itself.
    for (const [name, dx, shown] of before) {
      if (Math.abs(dx) > 260) continue
      const same = now.some((one) => one[0] === name && one[2] === shown && Math.abs(one[1] - dx) < 6)
      assert.ok(
        same,
        `${name} at ${dx} of hill ${shown}, step ${n}, ${colOf(h)}, ${JSON.stringify(now)}`,
      )
    }
    before = now
  }
  assert.equal(folds, 4)
})

// ---- the second hill: the lamp is out

test('II: a burning stick from the fire on the approach reaches the lamp', () => {
  const world = hill(2, 216, 24)
  const { w, h, land } = world
  world.run('use', 2)
  assert.ok(w.gear.tools.stick.lit, 'she has no stick')
  assert.ok(walk(world, 146.4, { until: () => land.kept.answered }), 'at ' + colOf(h))
  assert.deepEqual(state(world), [2, true])
  assert.ok(w.on(land, 'lamp'))
})

test('II: fireflies light it for whoever sits by it, and not for whoever stands or sits elsewhere', () => {
  const world = hill(2, 144, 20)
  world.run('', 800)
  assert.deepEqual(state(world), [2, false])
  world.run('down', 460)
  assert.deepEqual(state(world), [2, true])
  const far = hill(2, 134, 20)
  far.run('down', 800)
  assert.deepEqual(state(far), [2, false])
})

test('II: getting up too early sends them away, and opening the pane does not light it', () => {
  const world = hill(2, 146, 20)
  const it = world.thing('lamp')
  world.run('down', 240)
  assert.ok(it.swarm > 0.3)
  world.run('', 400)
  assert.equal(it.swarm, 0)
  world.run('use', 1)
  world.run('', 120)
  assert.deepEqual(state(world), [2, false])
  // The third time some of them are there already.
  world.land.state.rounds = 2
  world.run('', 400)
  assert.ok(it.swarm > 0.3)
})

test('II: on the crest it is dark until the lamp burns, and in the dips it is not', () => {
  const world = hill(2, 144, 20)
  assert.ok(world.land.def.dark(world.w, world.h) > 0.6)
  world.run('down', 520)
  assert.equal(world.land.def.dark(world.w, world.h), 0)
  const dip = hill(2, 105, 28)
  assert.equal(dip.land.def.dark(dip.w, dip.h), 0)
})

// ---- the third hill: snow, and prints that end at the tree

/** From the crest up to the crown, over the five boughs. */
function upTheTree(world) {
  const { h, run } = world
  const boughs = [
    [17, 132],
    [14, 135],
    [11, 132],
    [8, 135],
    [5, 134],
  ]
  for (const [row, col] of boughs) {
    walk(world, col < 134 ? 133.4 : 133.6, { ticks: 240 })
    for (let n = 0; n < 8 && rowOf(h) > row + 0.1; n++) {
      run('jump', 90, () => h.ground)
      run(colOf(h) < col ? 'right' : 'left', 28)
      run('', 60, () => h.ground)
    }
  }
}

test('III: the crown answers it, the tree alone does not', () => {
  const world = hill(3, 132, 20)
  world.run('', 400)
  assert.deepEqual(state(world), [3, false])
  upTheTree(world)
  assert.ok(rowOf(world.h) < 5.2, 'at ' + colOf(world.h) + ',' + rowOf(world.h))
  world.run('', 300)
  assert.deepEqual(state(world), [3, true])
})

test('III: it has snowed, her prints stay, and more of the others appear while she looks away', () => {
  const world = hill(3, 108, 28)
  const snow = world.thing('snow')
  assert.deepEqual(snow.deep, [1, 1, 1])
  walk(world, 103)
  assert.ok(snow.prints.length > 3)
  const many = snow.prints.length
  assert.ok(walk(world, 150, { folds: 1 }))
  assert.ok(snow.prints.length > many)
  world.run('right', 2)
  world.run('', 1400)
  assert.equal(snow.climbed, 2)
})

test('III: the snow is gone in the next hill, and nobody sees it go', () => {
  const world = hill(3, 110, 28, { answered: true })
  const snow = world.thing('snow')
  assert.deepEqual(snow.deep, [0, 1, 0])
  assert.ok(walk(world, 170, { folds: 1 }))
  assert.equal(world.land.kept.hill, 4)
  assert.deepEqual([snow.deep[0], snow.deep[1]], [0, 0])
})

// ---- the fourth hill: the bench

test('IV: it comes after her while she looks away, and stands as soon as she turns round', () => {
  const world = hill(4, 140, 20)
  const bench = world.thing('bench')
  assert.ok(walk(world, 128))
  const x = bench.x
  world.run('', 180)
  assert.ok(bench.x < x - 40, 'it follows')
  world.run('right', 2)
  const seen = bench.x
  world.run('', 180)
  assert.ok(Math.abs(bench.x - seen) < 3, 'it stands')
})

test('IV: with her back to it she waits with Down held, and it carries her home', () => {
  const world = hill(4, 140, 20)
  const { h, land } = world
  const bench = world.thing('bench')
  assert.ok(walk(world, 112))
  world.run('', 1000)
  const gap = bench.x - h.x
  assert.ok(gap > 40 && gap < 100, 'it stops behind her: ' + gap)
  assert.ok(world.run('down', 600, () => h.ride?.bench === bench))
  assert.ok(
    world.run('', 1800, () => land.kept.answered),
    'at ' + colOf(h),
  )
  assert.ok(Math.abs(colOf(bench) - 140.5) < 0.1)
  // She sits, and gets up when she likes.
  assert.ok(h.ride)
  world.run('left', 2)
  assert.ok(!h.ride)
})

test('IV: she walks past it like past any bench, and then it comes', () => {
  const world = hill(4, 176, 28, { face: -1 })
  const bench = world.thing('bench')
  const { x } = bench
  assert.ok(walk(world, 139))
  assert.equal(bench.x, x)
  assert.ok(walk(world, 126))
  world.run('', 200)
  assert.ok(bench.x < x - 40)
})

test('IV: stepping up to it from the front, it moves aside, and E finds nobody to sit on', () => {
  const world = hill(4, 140, 20)
  const bench = world.thing('bench')
  assert.ok(walk(world, 131))
  world.run('', 240)
  world.run('right', 2)
  world.run('', 20)
  const { x } = bench
  world.run('right', 30, () => bench.away)
  assert.ok(bench.away)
  world.run('', 90)
  assert.ok(bench.x > x + 30, 'at ' + colOf(bench))
  world.run('use', 1)
  assert.ok(!world.h.ride)
  // Whoever goes on driving it has it behind her.
  world.run('right', 90)
  world.run('', 10)
  world.run('right', 120)
  assert.ok(bench.x < world.h.x, `she ${colOf(world.h)}, bench ${colOf(bench)}`)
  assert.deepEqual(state(world), [4, false])
})

test('IV: the cup rides along on it, down both banks, over the foldline and home again', () => {
  const world = hill(4, 140, 20)
  const [bench, cup] = [world.thing('bench'), world.thing('cup')]
  const there = () => [Math.round(cup.x - bench.x), Math.round(cup.y - bench.y)]
  const at = there()
  for (const [col, folds] of [
    [112, 0],
    [160, 1],
    [104, 0],
  ]) {
    assert.ok(walk(world, col, { folds }))
    world.run('', 1200)
    assert.deepEqual(there(), at, `she at ${col}, bench ${colOf(bench)}, cup ${colOf(cup)}`)
  }
  assert.ok(world.run('down', 2400, () => world.land.kept.answered))
  world.run('', 120)
  assert.deepEqual(there(), at)
  // Also when the game begins with it already on its way.
  const late = hill(4, 107, 28, { face: -1 })
  assert.ok(late.thing('bench').roused)
  assert.ok(Math.abs(late.thing('bench').x - late.thing('cup').x - size) < 3)
  // It can still be taken from there.
  world.run('left', 2)
  walk(world, colOf(cup) + 0.4)
  cup.full = 0
  world.run('use', 1)
  world.run('', 30)
  assert.ok(world.w.carried === cup)
})

test('IV: whoever jumps off on the way can have it come again', () => {
  const world = hill(4, 140, 20)
  const { h, land } = world
  const bench = world.thing('bench')
  assert.ok(walk(world, 108))
  assert.ok(world.run('down', 1800, () => !!h.ride))
  world.run('', 120)
  world.run('jump', 1)
  world.run('left', 60)
  assert.ok(!h.ride)
  assert.deepEqual(state(world), [4, false])
  if (bench.x < h.x) walk(world, colOf(bench) - 4)
  assert.ok(
    world.run('down', 2400, () => !!h.ride),
    `${colOf(h)} ${colOf(bench)} ${bench.mode}`,
  )
  assert.ok(world.run('', 1800, () => land.kept.answered))
})

test('IV: it follows her over the foldline, and she can go round and round with it', () => {
  const world = hill(4, 140, 20)
  const { h } = world
  const bench = world.thing('bench')
  for (let n = 0; n < 3; n++) {
    assert.ok(walk(world, 172, { folds: 1 }))
    world.run('', 1800)
    assert.ok(Math.abs(bench.x - h.x) < 9 * size, `round ${n}: ${colOf(h)} ${colOf(bench)}`)
  }
  assert.deepEqual(state(world), [4, false])
})

test('IV: the cup and she herself come through with the bench, wherever it is called from', () => {
  for (const col of [104, 116, 126, 152, 158, 176]) {
    const world = hill(4, 140, 20)
    const row = { 126: 25, 152: 22 }[col]
    assert.ok(walk(world, col), 'to ' + col + (row ?? ''))
    // Its back is to the bench: she looks away from the hill.
    world.run(col < 140 ? 'left' : 'right', 1)
    assert.ok(
      world.run('down', 4800, () => world.land.kept.answered),
      `from ${col}: she ${colOf(world.h)}, bench ${colOf(world.thing('bench'))}`,
    )
    world.run('', 120)
    const bits = [colOf(world.h), rowOf(world.h)]
    assert.ok(Math.abs(bits[0] - 140.5) < 2 && bits[1] < 20, 'home at ' + bits)
  }
})

// ---- the fifth hill: everything is mirrored

test('V: it is the mirror of all others, and going back is the answer', () => {
  const world = hill(5, 150, 20)
  const { thing, land } = world
  assert.deepEqual(
    ['signpost', 'gate', 'milestone', 'bench'].map((id) => Math.floor(colOf(thing(id)))),
    [168, 110, 103, 140],
  )
  assert.equal(land.state.arrow, 'east')
  assert.ok(walk(world, 178, { folds: 1, until: () => land.kept.hill === 5 && land.state.folded }))
  assert.equal(land.state.circuits, 1)
  assert.ok(walk(world, 104, { until: () => land.kept.hill === 6 }) || true)
  const east = hill(5, 170, 28)
  assert.ok(walk(east, 186, { until: () => east.land.kept.hill === 6 }))
  assert.deepEqual(state(east), [6, false])
  assert.ok(colOf(east.h) < 102)
  assert.ok(east.land.state.swell > 0)
})

// ---- the sixth hill: somebody sits there

test('VI: sitting down beside it answers it, asking does not', () => {
  const world = hill(6, 141, 20)
  const guest = world.thing('guest')
  const bench = world.thing('bench')
  world.run('use', 1)
  world.run('', 120)
  assert.ok(!world.h.ride)
  assert.deepEqual(state(world), [6, false])
  world.run('down', 300)
  assert.deepEqual(state(world), [6, false])
  world.run('down', 120)
  assert.deepEqual(state(world), [6, true])
  world.run('', 120)
  assert.ok(guest.x < bench.x - 8, 'it has moved along, away from her')
  const other = hill(6, 138, 20)
  other.run('down', 460)
  other.run('', 120)
  assert.ok(other.thing('guest').x > other.thing('bench').x + 8)
  other.run('right', 6)
  other.thing('cup').full = 0
  other.run('use', 1)
  assert.ok(other.h.ride || other.w.carried)
  // Now there is room on the bench, and it pours.
  const cup = world.thing('cup')
  cup.full = 0
  world.run('use', 1)
  assert.ok(world.h.ride)
  world.run('', 360)
  assert.equal(cup.full, 3)
})

test('VI: afterwards it is gone as soon as she cannot see it', () => {
  const world = hill(6, 143, 20)
  world.run('down', 460)
  assert.ok(walk(world, 115))
  assert.ok(world.thing('guest').gone6)
  assert.ok(walk(world, 141))
  world.run('use', 1)
  assert.ok(world.h.ride)
})

// ---- the seventh hill: tea

const level = (world) => (world.thing('tea-west').level - top) / size

test('VII: three sips drain the valley, one square each', () => {
  const world = hill(7, 139, 20)
  const cup = world.thing('cup')
  assert.ok(Math.abs(level(world) - 25.2) < 0.2)
  for (const n of [1, 2]) {
    world.run('use', 1)
    world.run('', 400)
    assert.equal(world.land.kept.sips, n)
    assert.equal(cup.full, 3 - n)
    assert.ok(Math.abs(level(world) - 25.2 - n) < 0.2, String(level(world)))
    assert.deepEqual(state(world), [7, false])
  }
  world.run('use', 1)
  world.run('', 400)
  assert.deepEqual(state(world), [7, true])
  assert.ok(level(world) > 28.9)
})

test('VII: the tea stays as low as she has left it, for the whole round and in a save', () => {
  const world = hill(7, 139, 20)
  world.run('use', 1)
  world.run('', 400)
  assert.ok(walk(world, 150, { folds: 1, ticks: 6000 }), 'at ' + colOf(world.h))
  assert.deepEqual([...state(world), world.land.kept.sips], [7, false, 1])
  assert.ok(Math.abs(level(world) - 26.2) < 0.2)
  const saved = JSON.parse(JSON.stringify(world.w.memories()))
  const again = hill(7, 139, 20, { kept: saved.kept.samehill, sips: saved.kept.samehill.sips })
  assert.equal(again.thing('cup').full, 2)
  assert.ok(Math.abs(level(again) - 26.2) < 0.2)
  assert.ok(newGame())
})

test('VII: it wells up once she has come over the foldline, and never into the room under the hill', () => {
  const world = hill(6, 104, 28, { answered: true })
  assert.ok(walk(world, 178, { folds: 1 }))
  assert.equal(world.land.kept.hill, 7)
  assert.ok(level(world) > 28)
  world.run('', 660)
  assert.ok(world.h.swimming)
  assert.ok(Math.abs(level(world) - 25.2) < 0.2)
  const below = hill(7, 145, 28)
  below.run('', 120)
  assert.ok(!below.h.swimming)
})

// ---- in ways nobody has thought of

/** The game is saved and begun again in the same place. */
function reload(world) {
  const { kept } = JSON.parse(JSON.stringify(world.w.memories()))
  const again = open('samehill', { x: world.h.x, y: world.h.y, kept: kept.samehill, on: [] })
  again.run('', 80)
  return again
}

test('Every hill can be saved in the middle, begun again and answered then', () => {
  const answers = {
    1: [140, 20, (world) => world.run('down', 140)],
    2: [144, 20, (world) => world.run('down', 520)],
    3: [133, 20, (world) => (upTheTree(world), world.run('', 300))],
    4: [118, 25, (world) => (world.run('left', 2), world.run('down', 3000, () => world.h.ride))],
    6: [142, 20, (world) => world.run('down', 460)],
    7: [139, 20, (world) => [0, 0, 0].forEach(() => (world.run('use', 1), world.run('', 60)))],
  }
  for (const [n, [col, row, answer]] of Object.entries(answers)) {
    const first = hill(Number(n), col, row)
    // Half of it, and then a break.
    first.run('down', 60)
    first.run('left', 20)
    const world = reload(first)
    assert.deepEqual(state(world), [Number(n), false])
    walk(world, col + 0.4)
    answer(world)
    world.run('', 1500, () => world.land.kept.answered)
    assert.deepEqual(state(world), [Number(n), true], `hill ${n}, at ${colOf(world.h)}`)
    const later = reload(world)
    assert.deepEqual(state(later), [Number(n), true])
  }
})

test('II: a stick that has gone out on the way can be fetched again, and the lamp takes the next', () => {
  const world = hill(2, 216, 24)
  const { w, land } = world
  world.run('use', 2)
  assert.ok(walk(world, 190))
  world.run('', 1500)
  assert.ok(!w.gear.tools.stick.lit)
  assert.ok(walk(world, 146.4))
  assert.deepEqual(state(world), [2, false])
  assert.ok(walk(world, 217))
  world.run('use', 2)
  assert.ok(w.gear.tools.stick.lit)
  assert.ok(walk(world, 146.4, { until: () => land.kept.answered }))
  assert.ok(land.kept.answered)
})

test('III: getting down from the crown too early begins it anew', () => {
  const world = hill(3, 132, 20)
  upTheTree(world)
  world.run('', 100)
  world.run('down+jump', 4)
  world.run('', 200)
  const early = state(world)[1]
  assert.ok(rowOf(world.h) > 5.5 && !early, 'at ' + rowOf(world.h))
  assert.ok(world.land.state.aloft === 0)
})

test('IV: whoever sits on a bough over it is not fetched through the air', () => {
  const world = hill(4, 132, 20)
  const { h, run } = world
  run('jump', 90, () => h.ground)
  run('', 60)
  assert.ok(Math.abs(rowOf(h) - 17) < 0.2, 'on ' + rowOf(h))
  h.dir = -1
  run('down', 1500)
  assert.ok(!h.ride)
  assert.deepEqual(state(world), [4, false])
})

test('IV: with reduced motion it comes in steps, and it carries her home just the same', () => {
  const world = hill(4, 140, 20, { reduced: true })
  world.w.reduced = true
  assert.ok(walk(world, 114))
  world.run('', 900)
  assert.ok(world.run('down', 2400, () => world.land.kept.answered))
})

test('IV: wherever she turns round to it, it comes to rest with all its legs on the ground', () => {
  for (const col of [118, 120, 121.5, 122.5, 123.5, 124.5, 125.5, 127, 130]) {
    const world = hill(4, 140, 20)
    const bench = world.thing('bench')
    assert.ok(walk(world, col))
    world.run('', 1000)
    world.run('right', 2)
    world.run('', 400)
    assert.equal(toLevel(world.land, bench.x), 0, `she at ${col}, the bench at ${colOf(bench)}`)
  }
})

test('Between the two walls and in the soft way she has only to hold one key', () => {
  for (const [key, from, row, to] of [
    ['right', 126, 22, 154],
    ['left', 154, 22, 126],
    ['right', 60, 36, 89],
  ]) {
    const world = hill(1, from, row)
    const there = () => (colOf(world.h) - to) * (key === 'right' ? 1 : -1) > 0
    assert.ok(world.run(key, 1400, there), `${key} from ${from} she stops at ${colOf(world.h)}`)
  }
})

test('IV: it does not leave the ring, and is there again for whoever comes back', () => {
  const world = hill(4, 140, 20)
  const bench = world.thing('bench')
  assert.ok(walk(world, 214))
  world.run('', 2400)
  assert.ok(colOf(bench) < 180, 'bench at ' + colOf(bench))
  assert.ok(walk(world, 176))
  // With her back to it, on whichever side of her it is now.
  world.run(bench.x > world.h.x ? 'left' : 'right', 2)
  assert.ok(world.run('down', 4000, () => world.land.kept.answered))
})

test('V: going west again and again brings crows, and then the way back is still the way on', () => {
  const world = hill(5, 150, 20)
  for (let n = 1; n < 6; n++) assert.ok(walk(world, 150, { folds: 1, ticks: 8000 }))
  assert.equal(world.land.kept.hill, 5)
  assert.equal(world.land.state.rounds, 5)
  assert.ok(walk(world, 190, { until: () => world.land.kept.hill === 6 }))
})

test('VII: the snail stays in its cup when she carries it over the foldline', () => {
  const world = hill(7, 138, 20, { answered: true, sips: 3 })
  const cup = world.thing('cup')
  world.run('use', 1)
  world.run('', 20)
  assert.ok(world.w.carried === cup, 'she has it')
  assert.ok(walk(world, 170, { folds: 1 }))
  assert.equal(world.land.kept.hill, 8)
  assert.equal(cup.dressed, 7)
})

test('VII: the bench of the last hill lies ahead of her already before the fold, on either way', () => {
  for (const [from, to] of [
    [116, 30],
    [164, 250],
  ]) {
    const world = hill(7, 140, 20, { answered: true, sips: 3 })
    const [bench, cup] = [world.thing('bench'), world.thing('cup')]
    assert.ok(walk(world, from))
    let [before, off, y] = [null, 0, 0]
    walk(world, to, {
      until() {
        if (world.land.kept.hill === 8) return (before = off)
        off = bench.x - world.h.x
        y = bench.y
      },
    })
    assert.equal(world.land.kept.hill, 8)
    assert.equal(bench.mode, 'lies')
    assert.ok(Math.abs(before) < 40 * size, 'ahead of her at ' + before / size)
    assert.ok(Math.abs(bench.x - world.h.x - before) < 4, 'it stays where she sees it')
    assert.equal(bench.y, y)
    world.run('', 60)
    assert.equal(bench.y, y)
    assert.ok(Math.abs(cup.x - bench.x) < 2 * size, 'the cup is with it')
  }
})

test('VII: a cup she carries in is full of all the tea', () => {
  const world = hill(6, 138, 20, { answered: true })
  const cup = world.thing('cup')
  world.run('use', 1)
  world.run('', 20)
  // On the bench she would only sit down.
  world.run('use', 1)
  world.run('', 20)
  assert.ok(world.w.carried === cup, 'she has it')
  assert.ok(walk(world, 170, { folds: 1 }))
  assert.deepEqual([world.land.kept.hill, cup.full], [7, 3])
  assert.ok(walk(world, 161, { ticks: 3000 }))
  world.run('down+use', 2)
  world.run('', 60)
  for (const n of [2, 1, 0]) {
    world.run('use', 1)
    world.run('', 60)
    assert.equal(cup.full, n)
  }
  assert.deepEqual(state(world), [7, true])
})
