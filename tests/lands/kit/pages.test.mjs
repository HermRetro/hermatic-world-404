import assert from 'node:assert/strict'
import test from 'node:test'
import { newGame } from '../../../src/game/index.js'
import { lands } from '../../../src/stream/rules.js'
import { fits } from '../../../src/lands/kit/body.js'
import { sense } from '../../../src/lands/kit/sense.js'
import { boxFits } from '../../../src/lands/kit/boxes.js'
import { leaves } from '../../../src/lands/kit/paint/leaves.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/pages.js'
import { at as set } from '../../../src/lands/kit/place.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'

const [left, top] = bench.at
const x = (col) => left + col * 16
const y = (row) => top + row * 16
const at = (col, row = 15, more = {}) => open(bench, { x: x(col), y: y(row), ...more })
/** The ground below a place in the crawl door. */
const footing = (w, u) => {
  let v = y(16)
  while (!w.plane.filled(Math.round(u), v, v + 1)) v++
  return v
}
const lift = { if: 'lift' }

/** Whether a body is anywhere inside rock or inside something solid. */
const stuck = (w, it) =>
  it === w.hero
    ? !it.ride && !fits(w, it, Math.round(it.x), Math.round(it.y))
    : !boxFits(w, it, it.x - it.w / 2, it.y - it.h, it.x + it.w / 2, it.y)

test('A test and the tools can begin with what a land remembers', () => {
  assert.equal(at(10).land.kept.open, false)
  const { land } = at(10, 15, { kept: { open: true, line: 'nonsense' } })
  assert.deepEqual([land.kept.open, land.kept.line], [true, bench.fresh.line])
})

test('A room says only what differs, and every page answers for feet and thorns alike', () => {
  const { land, w } = at(10)
  assert.deepEqual([...land.pages.keys()].sort(), [
    'ch2',
    'ch3',
    'ch4',
    'ch5',
    'coarse',
    'now',
    'then',
    'wet',
  ])
  assert.equal(w.plane.pageAt(x(5), y(5)), 'now')
  assert.equal(w.plane.filled(x(12), y(16), y(17)), false)
  assert.equal(w.change(land, { channel: 2 }, lift), true)
  assert.equal(w.plane.pageAt(x(5), y(5)), 'ch2')
  assert.equal(w.plane.filled(x(12), y(16), y(17)), true)
  assert.equal(w.plane.wet(x(115), y(5)), true)
  assert.equal(w.plane.wet(x(82), y(5)), false)
  assert.equal(w.plane.pageAt(x(-500), y(5)), null, 'no land, no page')
  land.state.channel = 7
  assert.throws(() => w.plane.pageAt(x(5), y(5)), /nobody has drawn: ch7/)
})

test('Rock that comes from below lifts her and the crate within a quarter of a second', () => {
  const { h, w, land, run, thing } = at(10.5)
  run('', 40)
  const box = thing('box')
  const from = [h.x, h.y, box.x]
  assert.equal(box.y, y(17))
  assert.equal(w.change(land, { channel: 2 }, lift), true)
  let steps = 0
  let last = h.y
  run('', 60, () => {
    steps++
    assert.ok(Math.abs(h.y - last) < 2, 'she rises, she does not jump')
    last = h.y
    return !h.ride
  })
  assert.ok(steps <= 31, steps + ' steps')
  run('', 2)
  assert.deepEqual([h.x, h.y], [from[0], y(16)])
  assert.deepEqual([box.x, box.y], [from[2], y(16)])
  assert.ok(h.ground && !stuck(w, h) && !stuck(w, box))
  assert.equal(w.change(land, { channel: 1 }, lift), true, 'air comes at once')
  run('', 60)
  assert.deepEqual([h.y, box.y], [y(17), y(17)])
})

test('With reduced motion she is simply up there', () => {
  const { h, w, land, run } = at(10.5)
  run('', 40)
  w.reduced = true
  assert.equal(w.change(land, { channel: 2 }, lift), true)
  assert.ok(!h.ride)
  assert.equal(h.y, y(16))
})

test('Five channels in every moment of a jump beside a thin wall: nobody ends inside rock', () => {
  for (const channel of [2, 3, 4, 5])
    for (let moment = 0; moment < 88; moment += 6) {
      const { h, w, land, run, thing } = at(19.4)
      const box = thing('box')
      run('', 30)
      run('jump+right', moment)
      const { vx } = h
      w.change(land, { channel }, { if: 'lift', room: [4, 5] })
      const seen = [h.x, h.y]
      for (let i = 0; i < 80; i++) {
        run('right')
        assert.ok(!stuck(w, h), 'channel ' + channel + ', moment ' + moment + ', step ' + i)
        assert.ok(!stuck(w, box), 'the crate, channel ' + channel)
        assert.ok(Math.hypot(h.x - seen[0], h.y - seen[1]) < 8, 'she is never thrown about')
        seen[0] = h.x
        seen[1] = h.y
      }
      assert.ok(channel === 5 || h.x < x(21) || vx === 0 || h.y <= y(6), 'never through the wall')
    }
})

test('Where lifting is not enough the place stays open until she is out of it', () => {
  const { h, w, land, run } = at(8)
  run('', 40)
  assert.equal(w.change(land, { channel: 3 }, { if: 'lift', room: [4, 5] }), false)
  assert.ok(land.caught.includes(h))
  assert.ok(land.held.size > 0 && land.held.size <= 50, 'only around her and the crate')
  assert.equal(w.plane.pageAt(h.x, h.y - 8), 'now')
  assert.equal(w.plane.pageAt(x(4), y(8)), 'ch3', 'everywhere else it has changed')
  run('', 200)
  assert.equal(w.plane.pageAt(h.x, h.y - 8), 'now', 'it waits as long as she does')
  const { y: before } = h
  run('left', 60)
  assert.ok(h.x < x(6) && h.y === before)
  assert.ok(w.plane.filled(x(8), y(14), y(15)), 'and closes behind her')
  assert.equal(land.places.length, 1, 'the crate still has its own')
})

test('A roof that comes down puts her on her knees', () => {
  const { h, w, land, run } = at(17)
  run('', 40)
  assert.equal(w.change(land, { channel: 4 }, lift), true)
  run('', 2)
  assert.ok(h.low && h.ground && !stuck(w, h))
  run('left', 40)
  assert.ok(h.low)
  run('right', 200)
  assert.equal(w.change(land, { channel: 1 }, lift), true)
  run('', 2)
  assert.ok(!h.low)
})

test('A land may ask first, and a refusal changes nothing', () => {
  const { h, w, land, run, thing } = at(8)
  run('', 40)
  assert.equal(w.change(land, { channel: 3 }, { if: 'refuse', check: true }), false)
  assert.deepEqual([land.caught.length, land.caught.includes(thing('box'))], [2, true])
  assert.equal(land.state.channel, 1)
  assert.equal(w.change(land, { channel: 2 }, { if: 'lift', check: true }), true)
  assert.equal(land.state.channel, 1)
  assert.equal(w.change(land, { channel: 3 }, { if: 'refuse' }), false)
  assert.equal(land.state.channel, 1)
  assert.equal(land.held.size, 0)
  assert.deepEqual([h.y, thing('box').y], [y(17), y(17)])
})

test('A thing with a page is only there while its place shows it', () => {
  const { h, w, land, run, thing } = at(24)
  const box = thing('second')
  run('right', 30)
  assert.equal(w.sideOf(box), null)
  assert.ok(!w.boxes.some((one) => one.thing === box))
  assert.ok(h.x > x(25))
  const glow = thing('glow')
  assert.ok(!w.lights.some((one) => one.x === glow.x))
  w.change(land, { channel: 2 }, lift)
  run('', 60)
  assert.equal(w.sideOf(box), 'both')
  assert.ok(w.boxes.some((one) => one.thing === box))
  assert.ok(w.lights.some((one) => Math.abs(one.x - glow.x) < 9))
  h.x = x(27.5)
  run('', 20)
  assert.ok(w.target(h)?.it === box)
  w.change(land, { channel: 1 }, lift)
  assert.equal(w.target(h), null)
  // What is not there does not fall either.
  const { y: rest } = box
  run('', 100)
  assert.equal(box.y, rest)
})

test('Coarse blocks follow the lamp she carries, for feet and eyes', () => {
  const { h, w, land, run, thing } = at(46)
  run('', 10)
  const wall = [x(56) + 4, y(10), y(11)]
  assert.equal(w.plane.filled(...wall), false, 'in the dark the thin wall is not there')
  h.x = thing('lantern').x
  run('use', 2)
  assert.ok(w.carried)
  run('right', 80, () => h.against > 0)
  assert.ok(h.x < x(56), 'with light it stops her')
  assert.equal(w.plane.pageAt(x(56), y(15)), 'now')
  run('use+right', 1)
  run('left', 200)
  assert.equal(w.carried, null)
})

test('She lies in the crawl door while the light goes out, at every pixel of it', () => {
  for (let col = 66.6; col < 75.6; col += 0.4) {
    const { h, w, land, run, thing } = at(70)
    w.set(land, 'inside', true)
    run('', 90)
    assert.equal(w.plane.filled(x(71), y(15), y(17)), false, 'open in the light')
    Object.assign(h, { x: Math.round(x(col)), y: footing(w, x(col)), low: true, vx: 0, vy: 0 })
    run('down', 4)
    const { x: was } = h
    w.set(land, 'inside', false)
    for (let i = 0; i < 120; i++) {
      run('down')
      assert.ok(!stuck(w, h) && Math.abs(h.x - was) < 1, 'column ' + col)
    }
    const within = h.x > x(68) - 8 && h.x < x(74) + 8
    if (within)
      assert.ok(land.places.length && !w.plane.filled(x(70), y(15), y(17)), 'the whole door waits')
    run(within ? 'down+left' : '', 330)
    assert.ok(!within || h.x < x(66), 'she gets out from ' + col + ' and is at ' + (h.x - left) / 16)
    run('', 5)
    assert.equal(land.places.length, 0)
    assert.ok(w.plane.filled(x(71), y(15), y(17)), 'and it is shut')
    assert.ok(thing('inside'))
  }
})

test('A lantern thrown through the wall never ends inside rock, and keeps the gap it lies in', () => {
  for (const start of [50, 52, 53, 54]) {
    const { h, w, land, run, thing } = at(start)
    const lamp = thing('lantern')
    run('', 10)
    Object.assign(lamp, { x: h.x, y: h.y })
    run('', 4)
    run('use', 2)
    assert.ok(w.carried === lamp)
    run('right', 14)
    run('right+use', 1)
    for (let i = 0; i < 300; i++) {
      run(i < 100 ? 'right' : '')
      if (w.carried !== lamp) assert.ok(!stuck(w, lamp), 'from ' + start + ', step ' + i)
      assert.ok(!stuck(w, h))
    }
    assert.ok(land.state.sharp.size > 0)
  }
})

test('The line passes her column at ten squares a second while she carries a crate', () => {
  const { h, w, land, run, thing } = at(100, 15)
  const table = thing('table')
  run('', 20)
  h.x = table.x
  run('', 4)
  run('use', 2)
  assert.ok(w.carried === table)
  run('right', 1, () => false)
  h.x = x(97)
  land.state.wind = -160
  let passed = 0
  for (let i = 0; i < 400; i++) {
    run('')
    assert.ok(!stuck(w, h), 'step ' + i)
    if (Math.abs(land.kept.line - h.x) < 8) passed++
  }
  assert.ok(passed > 8, 'it went right through her')
  assert.equal(land.state.snagged, false)
  assert.ok(land.kept.line < x(82))
})

test('The line snags at her shoulder where a desk would come, and goes on when she has gone', () => {
  const { h, w, land, run } = at(93, 15)
  land.kept.line = x(82)
  Object.assign(h, { x: x(93), y: y(15) })
  run('down', 200)
  assert.equal(h.y, y(17))
  land.state.wind = 160
  run('down', 200)
  assert.equal(land.state.snagged, true)
  assert.ok(land.kept.line > h.x - 10 && land.kept.line < h.x + 1, 'it stops at her shoulder')
  assert.ok(!stuck(w, h))
  const line = land.kept.line
  run('left', 3)
  run('right', 200, () => h.x > x(97))
  run('', 60)
  assert.ok(land.kept.line > line + 32, 'and goes on when she has gone')
})

test('The line lifts a crate in its way onto the shelf, or snags on it', () => {
  const { w, land, run, thing } = at(84)
  const table = thing('table')
  Object.assign(table, { x: x(93), y: y(14) })
  land.kept.line = x(80)
  run('', 200)
  assert.ok(!stuck(w, table))
  land.state.wind = 160
  for (let i = 0; i < 300; i++) {
    run('')
    assert.ok(!stuck(w, table), 'step ' + i)
  }
  assert.ok(land.state.snagged || table.y <= y(8))
})

test('A line that comes along lifts her and a crate onto the higher floor behind it and sweeps nobody away', () => {
  const rows = (n, sign) => Array(n).fill(sign.repeat(40))
  const room = {
    at: [0, 0],
    map: [...rows(16, '.'), ...rows(4, '=')].join('\n'),
    pages: { high: [{ at: [0, 15], map: '='.repeat(40) }] },
  }
  const [x0, y0] = [16000, 6404]
  const swept = {
    id: 'swept',
    at: [x0, y0],
    look: bench.look,
    rooms: [room],
    ground: (land) => (land.state.line = 0),
    page: (u, v, w, land) => (u < land.state.line ? 'high' : 'now'),
    things: set(14, 15, crate({ id: 'box' })),
  }
  for (const pace of [0.5, 4]) {
    const { h, w, land, run, thing } = open(swept, { x: x0 + 200, y: y0 + 256 })
    run('', 20)
    const from = [h.x, thing('box').x]
    for (let line = x0; line < x0 + 400; line += pace) {
      w.change(land, { line }, lift)
      run('')
    }
    run('', 60)
    assert.ok(Math.abs(h.x - from[0]) < 10 && h.y === y0 + 240, pace + ': ' + (h.x - from[0]))
    const box = thing('box')
    assert.ok(Math.abs(box.x - from[1]) < 5 && box.y === y0 + 240, pace + ': ' + (box.x - from[1]))
  }
})

test('Put waits, lifts or refuses, answers when it is only asked and costs nothing the second time', () => {
  const { h, w, land, run } = at(130)
  run('', 40)
  const block = { at: [127, 14], map: ['######', '######', '######'] }
  assert.equal(w.plane.put(land, { ...block, if: 'wait' }), false)
  assert.equal(w.plane.put(land, { ...block, if: 'refuse' }), false)
  assert.equal(w.plane.put(land, { ...block, check: true }), false)
  assert.equal(w.plane.filled(x(127), y(15), y(16)), false)
  assert.equal(land.pages.get('now').changed.length, 0, 'nothing to paint')
  const step = { at: [129, 16], map: '###' }
  assert.equal(w.plane.put(land, { ...step, if: 'lift', check: true }), true)
  assert.equal(h.y, y(17))
  assert.equal(w.plane.put(land, { ...step, if: 'lift' }), true)
  run('', 40)
  assert.ok(Math.abs(h.y - y(16)) < 5, 'a single step of earth is a little mound')
  run('left', 90)
  assert.equal(w.plane.put(land, { ...block, if: 'wait' }), true)
  const { length } = land.pages.get('now').changed
  assert.equal(w.plane.put(land, { ...block, if: 'wait' }), true)
  assert.equal(land.pages.get('now').changed.length, length)
  assert.throws(() => w.plane.put(land, { at: [159, 5], map: '...' }), /reaches out/)
  assert.throws(() => w.plane.put(land, { at: [150, 5], map: 'a' }), /names a thing/)
})

test('The land puts its squares again when it is raised or a game is loaded, before anything stands on them', () => {
  const first = at(130)
  const { land, w } = first
  assert.equal(w.plane.filled(x(151), y(17), y(18)), true)
  land.kept.open = true
  w.plane.put(land, { at: [150, 17], map: ['...', '...'] })
  const saved = JSON.parse(JSON.stringify(lands().keep(w)))
  const again = lands().wake(newGame(), saved)
  again.raise(bench)
  assert.equal(again.plane.filled(x(151), y(17), y(18)), false)
  assert.equal(again.noises.length, 0)
  w.restore([], {})
  assert.equal(w.plane.filled(x(151), y(17), y(18)), true, 'a new game has the first ground')
  w.restore([], saved.kept)
  assert.equal(w.plane.filled(x(151), y(17), y(18)), false)
})

test('The handheld shows the page behind, on both sides of a line, and it is real there', () => {
  const { h, w, land, run } = at(97, 15, { gear: ['handheld'] })
  land.kept.line = x(98)
  run('', 40)
  const view = { ox: Math.round(h.x) - 40, oy: h.y - 58, W: 80, H: 72 }
  const names = (old) => leaves(w, land, view, old).map(({ name }) => name)
  assert.deepEqual(names(false), ['now', 'wet'])
  assert.deepEqual(names(true), ['wet', 'now'])
  run('use', 60)
  assert.ok(h.old && h.swimming, 'over here there is the sea behind it')
  run('', 60)
  assert.ok(!h.old && !h.swimming)
})

test('Under a low roof the handheld closes onto her knees, and refuses only in the middle of rock', () => {
  const { h, w, land, run } = at(17, 15, { gear: ['handheld'] })
  run('', 40)
  w.change(land, { channel: 4 }, lift)
  run('', 2)
  assert.ok(h.low)
  run('use', 60)
  assert.ok(h.old && !h.low, 'behind it there is room to stand')
  run('', 10)
  assert.ok(!h.old && !h.looking && h.low && h.ground)
  assert.ok(!stuck(w, h))
})
