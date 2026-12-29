import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPuzzles } from '../../src/frontier/puzzles.js'
import { markers, routes } from '../../src/frontier/routes.js'

// Zero-based station visits from a fresh game. Each digit is one use.
const solutions = {
  shore: '001112', // Close the inlet, tip the middle tank, drain the outlet.
  drowned: '20102', // Large, medium, small, medium, large.
  amber: '011122', // Work along the belt, following the flags.
  frost: '00011', // Leave two behind in each cradle.
  glass: '221000', // Follow the beam west as each receiver lights.
  root: '011222', // Account for the shared roots between caps.
  silent: '001222', // Set noon, compensating for clocks already moved.
  basin: '000122', // Bring all five stars into the fixed sockets.
}

const reward = 'Constellation found'
const reload = (p) => createPuzzles(JSON.parse(JSON.stringify(p.save())))
const walking = routes.filter((zone) => !zone.ride)
const stations = (zone) => markers(zone).filter((site) => site.kind === 'puzzle')

test('all eight solutions survive a campfire after each move and reward only the last input', () => {
  let p = createPuzzles()
  assert.deepEqual(new Set(walking.map((zone) => zone.id)), new Set(Object.keys(solutions)))
  for (const zone of walking) {
    const { id } = zone,
      path = solutions[id]
    assert.deepEqual(
      stations(zone).map(({ index }) => index),
      [0, 1, 2],
    )
    for (const [step, i] of [...path].entries()) {
      assert.equal(p.solved(id), false, id)
      const final = step === path.length - 1
      assert.equal(p.act(id, +i) === reward, final, id)
      p = reload(p)
      assert.equal(p.solved(id), final, id)
    }
    const earned = p.save()
    for (let i = 0; i < 3; i++) {
      assert.equal(p.label(id, i), '')
      assert.equal(p.act(id, i), '')
    }
    assert.deepEqual(p.save(), earned)
  }
  for (const id of Object.keys(solutions)) assert.ok(p.solved(id))
})

// A held brake can be followed by a normal turn, a spring or a pull.
// Test every direction, including a latch placed before a different
// setting is reached. A played echo behaves like its recorded bell.
function* alternatives(id, i) {
  yield ['bobbin']
  if (id === 'root') {
    for (let j = 0; j < 3; j++) if (i !== j) yield ['cable', j]
  }
  if (id === 'amber') yield ['umbrella']
  if (id === 'drowned') yield ['fork']
  if (['amber', 'silent', 'basin'].includes(id)) yield ['key']
  if (id === 'silent' || id === 'glass') {
    for (let j = 0; j < 3; j++) {
      if (id === 'silent' ? j <= i : j !== i - 1) continue
      yield ['hand', j]
      yield ['bobbin', j]
      if (id === 'silent') yield ['key', j]
    }
  }
}

test('the hand route can recover every legal state and every possible tool move, even after a reload', () => {
  // Enumerate the whole state graph breadth first. A single terminal state
  // must be reachable from every vertex, including every non-optimal branch.
  const expected = {
    shore: 64,
    drowned: 6,
    amber: 64,
    frost: 28,
    glass: 64,
    root: 64,
    silent: 216,
    basin: 343,
  }
  const fresh = createPuzzles().save()
  for (const [id, path] of Object.entries(solutions)) {
    const start = fresh[id].join()
    const edges = new Map([[start, new Set()]])
    const depth = new Map([[start, 0]])
    const solved = new Set()
    for (const key of edges.keys()) {
      for (let i = 0; i < 3; i++) {
        const record = { ...fresh, [id]: key.split(',').map(Number) }
        const p = createPuzzles(record)
        assert.deepEqual(p.save(), record)
        const done = p.solved(id)
        if (done) solved.add(key)
        const label = p.label(id, i),
          notice = p.act(id, i)
        assert.equal(Boolean(label), !done, id)
        assert.equal(Boolean(notice), !done, id)
        assert.ok(label.length <= 12 && notice.length <= 34, label + ' / ' + notice)
        const next = p.save()[id].join()
        if (done) assert.equal(next, key)
        if (id === 'frost')
          assert.equal(
            p.save()[id].reduce((a, b) => a + b),
            6,
          )
        assert.equal(notice === reward, !done && p.solved(id), id)
        if (!edges.has(next)) {
          edges.set(next, new Set())
          depth.set(next, depth.get(key) + 1)
        }
        edges.get(next).add(key)
      }
    }
    assert.equal(edges.size, expected[id], id)
    assert.equal(solved.size, 1, id)
    assert.equal(depth.get([...solved][0]), path.length, id)
    for (const key of solved) for (const previous of edges.get(key)) solved.add(previous)
    assert.deepEqual(solved, new Set(edges.keys()), id)
    // Every alternate move must leave us in the hand-solvable set.
    // A reload must preserve the exact result, never a reset or bonus.
    for (const key of edges.keys()) {
      const record = { ...fresh, [id]: key.split(',').map(Number) }
      for (let i = 0; i < 3; i++)
        for (const [tool, brake] of alternatives(id, i)) {
          const p = createPuzzles(record)
          const done = p.solved(id),
            notice = p.act(id, i, tool, brake)
          assert.equal(notice === reward, !done && p.solved(id), id)
          const next = p.save()[id].join()
          if (done) assert.equal(next, key)
          assert.ok(solved.has(next), [id, key, tool, brake, i, next].join(' / '))
          assert.deepEqual(reload(p).save(), p.save())
          assert.equal(reload(p).solved(id), p.solved(id))
        }
    }
  }
})

test('holding one station or sweeping the whole line repeatedly cannot solve a puzzle', () => {
  for (const id of Object.keys(solutions)) {
    for (const sweep of [
      '0',
      '1',
      '2',
      '012',
      '021',
      '102',
      '120',
      '201',
      '210',
      '0121',
      '1210',
      '2101',
      '1012',
    ]) {
      const p = createPuzzles(),
        visited = new Set()
      for (;;) {
        const key = p.save()[id].join()
        if (visited.has(key)) break
        visited.add(key)
        for (const i of sweep) p.act(id, +i)
        assert.equal(p.solved(id), false, id + ' ' + sweep)
      }
    }
  }
})

test('a missed note breaks the peal even at the final bell, but a new low note can restart it', () => {
  const p = createPuzzles()
  for (const i of [2, 0, 1, 0]) p.act('drowned', i)
  assert.match(p.act('drowned', 1), /Echo fades/)
  assert.equal(p.save().drowned[0], 0)
  for (const i of [2, 0, 2]) p.act('drowned', i)
  assert.equal(p.save().drowned[0], 1)
  for (const i of [0, 1, 0, 2]) p.act('drowned', i)
  assert.ok(p.solved('drowned'))
})

test('the mechanisms react to their neighbors and can recover from mistakes', () => {
  const p = createPuzzles()
  assert.match(p.act('shore', 1), /Tide/)
  for (const i of [0, 0, 1, 1]) p.act('shore', i)
  assert.deepEqual(p.save().shore, [3, 0, 3])
  p.act('amber', 0)
  assert.deepEqual(p.save().amber, [1, 0, 2])
  p.act('amber', 0)
  assert.deepEqual(p.save().amber, [2, 2, 2])
  assert.match(p.act('frost', 2), /Empty/)
  for (const i of [1, 2]) p.act('frost', i)
  assert.deepEqual(p.save().frost, [6, 0, 0])
  p.act('glass', 1)
  assert.equal(p.save().glass[1], 3)
  for (const i of [2, 2]) p.act('glass', i)
  assert.deepEqual(p.save().glass, [1, 2, 1])
  p.act('root', 1)
  assert.deepEqual(p.save().root, [1, 2, 3])
  p.act('silent', 1)
  assert.deepEqual(p.save().silent, [4, 4, 1])
})

test('all 228 legal old campfire states retain exactly the stars they earned', () => {
  // Legacy record ranges and objectives are independent of the new mechanics.
  const old = {
    shore: [3, [2, 1, 0]],
    drowned: [4, [3]],
    amber: [4, [1, 3, 1]],
    frost: [7, [2, 2, 2]],
    glass: [3, [0, 2, 1]],
    root: [2, [1, 1, 1]],
    silent: [4, [0, 0, 0]],
    basin: [6, [5]],
  }
  let count = 0
  for (const [id, [limit, goal]] of Object.entries(old)) {
    for (let n = 0; n < limit ** goal.length; n++) {
      const state = goal.map((_, i) => Math.floor(n / limit ** i) % limit)
      if (id === 'frost' && state.reduce((a, b) => a + b) !== 6) continue
      count++
      const p = createPuzzles({ [id]: state })
      assert.equal(p.solved(id), state.join() === goal.join(), id + ' ' + state)
      assert.deepEqual(reload(p).save(), p.save())
      if (id === 'basin' && state[0] > 0) {
        for (const i of [1, 0, 1, 2, 1].slice(state[0])) p.act(id, i)
        assert.ok(p.solved(id))
      }
    }
  }
  assert.equal(count, 228)
})

test('damaged records reset locally, old counters cannot bypass the new puzzles, snapshots are independent', () => {
  const initial = createPuzzles().save()
  const saved = {
    shore: [1, 2, 0],
    drowned: [5],
    amber: [1, , 1],
    frost: [0, 0, 0],
    root: [3, 3, 3],
    silent: [1, 2],
    basin: [0, 0, 0],
    glass: [1, 2, 0.5],
  }
  const p = createPuzzles(saved)
  saved.shore[0] = 2
  p.save().shore[0] = 2
  for (const id of ['coast', 'toString', '__proto__']) {
    assert.equal(p.solved(id), false)
    assert.equal(p.act(id, 0), '')
  }
  for (const i of [-1, 3, 0.5, null, '0', NaN]) assert.equal(p.act('shore', i), '')
  assert.deepEqual(p.save(), { ...initial, shore: [1, 2, 0] })
  for (const invalid of [
    null,
    false,
    { version: 99, basin: [0, 0, 0] },
    {
      version: initial.version,
      drowned: [6],
      basin: [5],
      root: [true, 1, 0],
      silent: [Infinity, 0, 0],
      shore: [-1, 1, 0],
      frost: [6, 0, 1],
      glass: [0, 4, 1],
      amber: { length: 3 },
    },
  ])
    assert.deepEqual(createPuzzles(invalid).save(), initial)
})

test('mechanisms respond in still frames on actual terrain using only integer rectangles', () => {
  for (const zone of walking) {
    const { id, ground } = zone
    const p = createPuzzles(),
      stops = stations(zone).map(({ x }) => x)
    const left = stops[0] - 52,
      width = stops[2] - left + 52
    function draw(ox, t, W = width) {
      const rects = []
      const ctx = {
        fillRect(x, y, w, h) {
          assert.ok([x, y, w, h].every(Number.isInteger) && w > 0 && h > 0, id)
          rects.push([this.fillStyle, x, y, w, h])
        },
      }
      p.paint(ctx, { id, W, H: 320, ox, t, ground, night: t > 0 })
      return rects
    }
    assert.deepEqual(draw(0, 0, left), [])
    let frame = draw(left, 0)
    for (const x of stops)
      assert.ok(
        draw(x - 60, 0, 120).some(([, a]) => Math.abs(a - 60) < 10),
        id,
      )
    for (const i of solutions[id]) {
      p.act(id, +i)
      const next = draw(left, 0)
      assert.notDeepEqual(next, frame, id)
      frame = next
    }
    const saved = p.save()
    draw(left, 21.7)
    assert.deepEqual(draw(left, 0), frame)
    assert.deepEqual(p.save(), saved)
  }
})

test('animation can be interrupted or skipped without dropping an input or changing a save', () => {
  for (const zone of walking) {
    const { id, ground } = zone
    const p = createPuzzles()
    const sites = stations(zone)
    const ox = sites[0].x - 55,
      W = sites[2].x - ox + 55
    function draw(puzzle, t) {
      const rects = []
      puzzle.paint(
        {
          fillRect(x, y, w, h) {
            assert.ok([x, y, w, h].every(Number.isInteger) && w > 0 && h > 0, id)
            rects.push([this.fillStyle, x, y, w, h])
          },
        },
        { id, ground, ox, W, H: 320, t, night: true },
      )
      return rects
    }
    let t = 1
    draw(p, t)
    for (const i of solutions[id]) {
      p.act(id, +i)
      const snapshot = p.save()
      t += 0.11
      const intermediate = draw(p, t)
      const still = reload(p)
      assert.notDeepEqual(intermediate, draw(still, t), id)
      assert.deepEqual(p.save(), snapshot)
    }
    assert.ok(p.solved(id))
    const restored = reload(p)
    assert.deepEqual(draw(p, t + 1), draw(restored, t + 1))
    assert.deepEqual(draw(p, 0), draw(restored, 0))
  }
})
