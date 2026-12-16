import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createPuzzles } from '../src/frontier/puzzles.js'
import { puzzleStops, routes } from '../src/frontier/routes.js'

// Zero-based station visits from a new game. Each entry is one press of E.
const solutions = {
  shore: [0, 0, 1, 1, 2, 2], // Raise the floats to high, middle and low water.
  drowned: [2, 0, 1], // Ring the bells in descending size.
  amber: [0, 1, 1, 2, 2, 2], // Red sails point east, west, east.
  frost: [0, 0, 1, 1], // Pass two slabs along the line until every pile has two.
  glass: [0, 1, 1, 2], // Aim left, right, straight up.
  root: [0, 2], // Tap both outer caps to flip the middle twice.
  silent: [0, 1, 1, 2], // Set noon from left to right.
  basin: [1, 0, 1, 2, 1], // Read the five stars from the foot of the chart.
}

test('every walking route has a puzzle that survives reload between presses', () => {
  let puzzles = createPuzzles()
  assert.deepEqual(
    new Set(routes.filter((z) => !z.ride).map((z) => z.id)),
    new Set(Object.keys(solutions)),
  )
  for (const [id, path] of Object.entries(solutions)) {
    for (const i of path) {
      assert.equal(puzzles.solved(id), false, id)
      puzzles.act(id, i)
      puzzles = createPuzzles(JSON.parse(JSON.stringify(puzzles.save())))
    }
    assert.equal(puzzles.solved(id), true, id)
    const saved = puzzles.save()
    for (let i = 0; i < 3; i++) puzzles.act(id, i)
    assert.deepEqual(puzzles.save(), saved)
  }
  for (const id of Object.keys(solutions)) assert.ok(puzzles.solved(id))
})

test('all reachable states have a route to completion and fit the native HUD', () => {
  for (const id of Object.keys(solutions)) {
    // Traverse forward once, then walk the edges backwards from solved states.
    const first = createPuzzles().save()[id]
    const edges = new Map([[first.join(), new Set()]])
    const solved = new Set()
    for (const key of edges.keys()) {
      for (let i = 0; i < 3; i++) {
        const p = createPuzzles({ [id]: key.split(',').map(Number) })
        if (p.solved(id)) solved.add(key)
        const label = p.label(id, i),
          notice = p.act(id, i)
        assert.ok(label.length && label.length <= 12, label)
        assert.ok(notice.length && notice.length <= 34, notice)
        const next = p.save()[id].join()
        if (!edges.has(next)) edges.set(next, new Set())
        edges.get(next).add(key)
      }
    }
    for (const key of solved) for (const previous of edges.get(key)) solved.add(previous)
    assert.deepEqual(solved, new Set(edges.keys()), id)
  }
})

test('bad records reset locally and snapshots are independent', () => {
  const initial = createPuzzles().save()
  const saved = {
    shore: [1, 2, 0],
    frost: [0, 0, 0],
    root: [true, 1, 0],
    silent: [1, 2],
    basin: [6],
    glass: [1, 2, 0.5],
  }
  const p = createPuzzles(saved)
  saved.shore[0] = 2
  p.save().shore[0] = 2
  for (const id of ['coast', 'toString', '__proto__']) {
    assert.equal(p.solved(id), false)
    assert.equal(p.act(id, 0), '')
  }
  assert.equal(p.act('shore', 3), '')
  assert.deepEqual(p.save(), { ...initial, shore: [1, 2, 0] })
})

test('each mechanism responds in still frames using only integer rectangles', () => {
  for (const [id, path] of Object.entries(solutions)) {
    const p = createPuzzles()
    function draw(ox, t) {
      const rects = []
      const ctx = {
        fillRect(x, y, w, h) {
          assert.ok([x, y, w, h].every(Number.isInteger) && w > 0 && h > 0, id)
          rects.push([this.fillStyle, x, y, w, h])
        },
      }
      p.paint(ctx, { id, W: 380, H: 320, ox, t, ground: (x) => 239 + (x - 720) / 13, night: t > 0 })
      return rects
    }
    assert.deepEqual(draw(0, 0), [])
    let frame = draw(530, 0)
    for (const x of puzzleStops)
      assert.ok(
        frame.some(([, a]) => Math.abs(a + 530 - x) < 10),
        id,
      )
    for (const i of path) {
      p.act(id, i)
      const next = draw(530, 0)
      assert.notDeepEqual(next, frame, id)
      frame = next
    }
    const saved = p.save()
    draw(530, 21.7)
    assert.deepEqual(draw(530, 0), frame)
    assert.deepEqual(p.save(), saved)
  }
})
