import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import burrows from '../../src/lands/burrows/index.js'
import { floorAt } from '../../src/trails/atlas.js'
import { check } from '../../tools/lands/check.mjs'
import { explore } from '../../tools/lands/explore.mjs'
import { open } from '../helpers/land.mjs'

const x = (col) => burrows.at[0] + 16 * col + 8
const y = (floor) => burrows.at[1] + 16 * floor
const at = (col, floor, more = {}) => open('burrows', { x: x(col), y: y(floor) - 2, ...more })
const col = (h) => (h.x - burrows.at[0]) / 16
const row = (h) => (h.y - burrows.at[1]) / 16

// Every place that somebody has to open first, as the squares she would stand in: left, top, right, bottom.
const shut = {
  "Hare's Door, behind the stout rabbit or up the chute": [1, 10, 39, 14],
  'the shaft and the gallery under Mole End, behind the bar of the hatch or up with the foreman': [
    135, 16, 152, 27,
  ],
  'the deep store, behind the drawers': [1, 30, 4, 31],
  'the museum, behind the bar': [1, 43, 35, 53],
  'the back rooms and the archive': [2, 65, 37, 69],
  'the larder, behind the root gate': [42, 66, 54, 67],
  'the shelf over the basin, until there is water': [64, 67, 69, 67],
  'the room behind the moths': [116, 48, 121, 48],
  'the ledge to the flap, up the shy caps': [151, 37, 158, 44],
  'the pantry, behind a wall today': [121, 63, 130, 64],
  'the chair over the shaft, for the umbrella': [151, 69, 157, 69],
  'the squashed root': [4, 74, 9, 75],
  'the laundry crack': [159, 91, 159, 91],
}
// The ends of his chest lie on the rock there, and she stands on him.
const under = ['35,89', '43,89']
const within = ([l, t, r, b], c, line) => c >= l && c <= r && line >= t && line <= b
/** Which of the shut places nobody got to, and what else was not reached. */
function unreached({ goal, reached, brushed }) {
  const names = new Set()
  const others = []
  for (let i = 0; i < goal.length; i++) {
    const [c, r] = [i % 160, Math.floor(i / 160)]
    // The last row is the fall under the boards: there the land below has her already.
    if (!goal[i] || reached[i] || brushed[i] || r === 99) continue
    const name = Object.keys(shut).find((one) => within(shut[one], c, r))
    if (name) names.add(name)
    else if (!under.includes(c + ',' + r)) others.push(c + ',' + r)
  }
  return { names: [...names], others }
}
// Under the boards of the drop begins the land below. Where the tub hangs once it is up there is nothing without
// it, and she stands on the floor of the works again.
const tub = 27 * 160 + 135
const fallen = (lost) => lost.map(({ i }) => i).filter((i) => Math.floor(i / 160) < 92 && i !== tub)

// She has a good deal to try here. If the time ran out, a room that was not reached would mean nothing.
const seconds = 900

playtest(
  'With nothing in her hands she gets everywhere that is not shut on purpose, and out again',
  () => {
    const result = explore(burrows, { seconds })
    const { names, others } = unreached(result)
    assert.deepEqual(others, [])
    assert.deepEqual(names.sort(), Object.keys(shut).sort())
    assert.deepEqual(fallen(result.lost), [])
  },
)

playtest('Whichever way she comes in, she is never caught', () => {
  // The other doors lie on her ways from the fire: the test before this one began or passed there.
  const doors = { crack: [158, 92], hare: [16, 14] }
  for (const [name, [c, floor]] of Object.entries(doors)) {
    const { lost } = explore(burrows, { from: [x(c), y(floor) - 8], seconds })
    assert.deepEqual(fallen(lost), [], name)
  }
})

// Everything but the water and the two things that need a tool or a hand from the old page.
const solved = [
  'stout', 'fogdoor', 'sock', 'bar', 'six', 'twelve', 'archive', 'kitchen', 'moths', 'giant', 'earth',
  'sneeze', 'rope', 'whitedoor', 'pantry',
] // prettier-ignore

playtest('With every puzzle solved only what needs water, a tool, the glass or the caps is left', () => {
  const result = explore(burrows, { on: solved, seconds })
  const { names, others } = unreached(result)
  assert.deepEqual(others, [])
  assert.deepEqual(names.sort(), [
    'the back rooms and the archive',
    'the chair over the shaft, for the umbrella',
    'the ledge to the flap, up the shy caps',
    'the shaft and the gallery under Mole End, behind the bar of the hatch or up with the foreman',
    'the shelf over the basin, until there is water',
  ])
  // Out of these it is one jump of two squares or one step over the edge of the tub, which the explorer does not
  // try again: see the tests with keys.
  // The last is a place on the belt which the explorer takes for a trap because it has looked at the belt twice.
  const hollows = [[1, 31, 17, 31], [5, 53, 6, 53], [148, 26, 148, 26]] // prettier-ignore
  const caught = fallen(result.lost).filter(
    (i) => !hollows.some((one) => within(one, i % 160, Math.floor(i / 160))),
  )
  assert.deepEqual(caught, [])
})

playtest('No tool gets her past anything that is shut, or into a trap', () => {
  for (const gear of [['umbrella'], ['cable']]) {
    const result = explore(burrows, { gear, seconds })
    assert.deepEqual(unreached(result).others, [])
    assert.deepEqual(fallen(result.lost), [])
    const { names } = unreached(result)
    assert.ok(names.includes('the museum, behind the bar'))
    assert.ok(names.includes('the deep store, behind the drawers'))
  }
})

test('Where the tub hangs when it is up she falls back to the floor of the works, and walks away', () => {
  const { h, run } = at(135, 28)
  run('', 120)
  assert.ok(Math.abs(row(h) - 36) < 0.2, String(row(h)))
  run('left', 60)
  assert.ok(col(h) < 131)
})

test('Whichever way the belt runs she walks off it at either end, and down to the floor of the works', () => {
  for (const round of [[], ['on:burrows/round']]) {
    const found = ['on:burrows/earth', ...round]
    const { h, run } = at(148, 27, { found })
    run('right', 120)
    assert.ok(h.ground && row(h) === 28 && col(h) > 150, 'right: ' + col(h) + ',' + row(h))
    run('left+jump', 60)
    run('left', 300)
    assert.ok(h.ground && row(h) > 35.8 && col(h) < 134, 'left: ' + col(h) + ',' + row(h))
  }
})

test('A shut way is shut on the old page as well', () => {
  // Beside the cabinet, whose drawers would answer first.
  const { h, run } = at(16, 32, { gear: ['handheld'] })
  run('', 20)
  run('use', 60)
  assert.ok(h.old)
  run('use+left', 400)
  assert.ok(col(h) > 5, String(col(h)))
})

test('He breathes once in eight seconds, and his belly carries her up to the bell rope', () => {
  const { h, w, land, run } = at(62, 91)
  run('', 30)
  const seen = []
  for (let n = 0; n < 960; n++) {
    run('')
    assert.ok(h.ground, 'thrown off after ' + n)
    seen.push(row(h))
  }
  assert.equal(Math.max(...seen), 91)
  assert.equal(Math.min(...seen), 88)
  run('', 960, () => land.state.breath.level === 1)
  run('left', 20)
  run('left+jump', 70)
  run('', 20)
  assert.ok(Math.abs(row(h) - 86) < 0.3, 'on the ledge: ' + row(h))
  assert.ok(run('left', 120, () => col(h) < 52.7))
  assert.ok(run('up', 700, () => w.on(land, 'bell')))
  run('up', 200)
  run('left+jump', 90)
  run('', 30)
  assert.ok(row(h) < 76.1 && row(h) > 73, 'up in the kitchen: ' + row(h))
})

test('Something loud near him and he holds his breath', () => {
  const { h, w, land, run } = at(62, 91)
  run('', 200)
  w.call('bell', h.x, h.y - 20, h, 300)
  run('', 2)
  const { level } = land.state.breath
  run('', 550)
  assert.equal(land.state.breath.level, level)
  run('', 200)
  assert.notEqual(land.state.breath.level, level)
})

test('She climbs out of the low water in the basin', () => {
  const { h, run } = at(66, 74)
  run('', 240)
  assert.ok(h.swimming)
  run('left', 60)
  for (let n = 0; n < 5; n++) {
    run('left+jump', 60)
    run('', 10)
  }
  run('left', 60)
  assert.ok(h.ground && col(h) < 58, col(h) + ',' + row(h))
})

test('The lift brings her down from Root Hollow and up again', () => {
  const trail = 'Root Hollow'
  const lift = x(127)
  const { g, h, run } = open('burrows', { x: lift, y: floorAt(lift, trail) - 2 })
  const ride = () => {
    run('use')
    assert.ok(h.ride)
    assert.ok(run('', 1080, () => !h.ride))
    run('', 60)
  }
  run('', 30)
  assert.equal(g.trail, trail)
  ride()
  assert.ok(h.ground && Math.abs(row(h) - 15) < 0.1, 'down in Mole End: ' + row(h))
  assert.ok(run('left', 60, () => Math.abs(h.x - lift) < 4))
  ride()
  assert.equal(g.trail, trail)
  assert.ok(h.ground && Math.abs(h.y - floorAt(h.x, trail)) < 2, 'up in Root Hollow: ' + h.y)
})

test('Through every root and back', () => {
  const roots = [
    [[151, 12], [121, 10], []],
    [[74, 15], [46, 10], []],
    [[125, 92], [123, 56], []],
    [[3, 93], [117, 72], []],
    [[95, 70], [17, 93], ['on:burrows/sneeze']],
    [[74, 70], [4, 76], ['on:burrows/giant']],
  ] // prettier-ignore
  for (const [one, other, found] of roots)
    for (const [from, to] of [
      [one, other],
      [other, one],
    ]) {
      // prettier-ignore
      const { h, run } = at(from[0], from[1], { found })
      run('', 30)
      run('use')
      assert.ok(h.ride, 'into the root at ' + from)
      assert.ok(
        run('', 1080, () => !h.ride),
        'still in the root from ' + from,
      )
      run('', 60)
      assert.ok(
        Math.abs(col(h) - to[0]) < 2.6 && Math.abs(row(h) - to[1]) < 2.6,
        from + ' leads to ' + col(h) + ',' + row(h),
      )
    }
})

test('Once the bar is up she walks into the museum and out again', () => {
  const { h, run } = at(40, 44, { found: ['on:burrows/bar'] })
  run('left', 420)
  assert.ok(row(h) > 53.8 && col(h) < 22, 'in: ' + col(h) + ',' + row(h))
  assert.ok(
    run('right', 420, () => col(h) > 38),
    'out: ' + col(h) + ',' + row(h),
  )
  assert.ok(row(h) < 44.1)
})

test('Out of the deep store and out from under the dais she gets with a jump', () => {
  for (const [c, floor, beyond] of [
    [2, 32, 20],
    [15, 32, 20],
    [5, 54, 11],
  ]) {
    const { h, run } = at(c, floor, { found: solved.map((name) => 'on:burrows/' + name) })
    run('', 20)
    for (let n = 0; n < 12 && col(h) < beyond; n++) {
      run('right', 20)
      run('right+jump', 40, () => col(h) > beyond)
    }
    assert.ok(col(h) > beyond, c + ',' + floor + ': ' + col(h))
  }
})

test('The rope in the shaft falls to its full length once she has come down on it', () => {
  const { h, w, land, run, thing } = at(16, 2)
  const rope = thing('at/16,14')
  assert.equal(rope.end, y(6))
  h.y = h.lastFloor = y(3)
  run('up', 60, () => h.hold)
  run('down', 400, () => rope.end === rope.homeY)
  assert.ok(w.on(land, 'rope') && w.found.has('on:burrows/rope'))
  assert.equal(rope.end, y(15))
})

test('At the top of a rope she stands in the open flap and walks on', () => {
  const on = ['hatch', 'flap', 'bell'].map((name) => 'on:burrows/' + name)
  for (const [c, from, floor] of [[146, 28, 15], [154, 45, 36], [52, 86, 76]]) {
    const { h, run } = at(c, from, { found: on })
    run('up', 900, () => h.ground && row(h) < floor + 0.1)
    assert.ok(h.ground && row(h) === floor, c + ': ' + row(h))
    run('right', 60)
    assert.ok(col(h) > c + 1.5 && row(h) <= floor, c + ': ' + col(h) + ',' + row(h))
  }
}) // prettier-ignore

test('Once he has turned over the way to the drop is free, and it stays so', () => {
  const { w, land, run } = at(141, 15)
  const open = () => !w.plane.filled(x(118), y(88), y(91))
  assert.ok(!open())
  w.set(land, 'giant', true, true)
  run('', 10)
  assert.ok(open())
  const again = at(118, 92, { found: ['on:burrows/giant'] })
  assert.ok(!again.w.plane.filled(x(118), y(88), y(91)))
})

test('He does not turn over while she would be under him', () => {
  const { h, w, land, run } = at(100, 90)
  run('', 10)
  w.set(land, 'giant', true, true)
  run('', 60)
  assert.ok(!land.state.turned && h.ground)
  run('left', 500, () => land.state.turned)
  assert.ok(land.state.turned)
})

test('A bean finds its fourteen squares over every bed it is meant for', () => {
  const { w } = at(141, 15)
  const free = (c, from, to) => !w.plane.filled(x(c), y(from) + 1, y(to) - 1)
  // From the bed to the tip: the lip of the shaft, where the rope is near, the chute, the boards of the hall. In the nook five and a root.
  for (const [c, floor, tip] of [
    [14, 14, 1],
    [31, 30, 16],
    [75, 70, 56],
    [44, 38, 33],
    [111, 26, 17],
  ])
    // prettier-ignore
    assert.ok(free(c, tip, floor), 'over ' + c + ',' + floor)
  for (const [c, floor] of [
    [14, 14],
    [31, 30],
    [75, 70],
    [44, 38],
  ])
    assert.ok(w.plane.filled(x(c), y(floor) + 8, y(floor) + 9), 'the bed at ' + c)
})

test('What the checks of the land still find belongs to somebody else', () => {
  const kinds = new Set(
    check(burrows)
      .filter((one) => one.grave)
      .map((one) => one.kind),
  )
  // Openings to lands nobody has written yet, the fall into the land below, and signals of the puzzles.
  for (const kind of kinds) assert.ok(['signal', 'edge', 'pit'].includes(kind), kind)
})
