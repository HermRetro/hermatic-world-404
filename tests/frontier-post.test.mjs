import assert from 'node:assert/strict'
import { test } from 'node:test'
import { action, advance, newGame } from '../src/game.js'
import { recordEvent, loadProgress } from '../src/progress.js'
import { journal, journey, locals, nearestSite } from '../src/frontier/journey.js'
import { neighbor, routes } from '../src/frontier/routes.js'
import { berth, crossing } from '../src/frontier/travel.js'
import { createPost, mailbox } from '../src/frontier/post/round.js'
import { letters } from '../src/frontier/post/letters.js'
import { paintPost } from '../src/frontier/post/art.js'
import { setTime } from '../src/nature/simulation.js'
import { brush } from '../src/brush.js'
import { guide, study } from '../tools/agent/frontier.mjs'
import { replay } from '../tools/agent/replay.mjs'

function walk(g, x) {
  const h = g.away.hero
  for (let i = 0; i < 1800; i++) {
    if (Math.abs(h.x - x) < 1.8) {
      for (let j = 0; j < 12; j++) advance(g, { down: true })
      return
    }
    advance(g, { right: h.x < x, left: h.x > x, down: !g.away.ride })
  }
  assert.fail(`Stopped at ${h.x} in ${g.away.zone.id}, expected ${x}`)
}

function use(g, event) {
  const label = action(g)
  assert.ok(label && label.length <= 12, label)
  assert.equal(advance(g, { use: true }), event, label)
  if (event !== 'leave') assert.ok(g.notice.length <= 30, g.notice)
  if (event === 'gather' || event === 'chime') {
    const data = new Map()
    const storage = { getItem: (k) => data.get(k), setItem: (k, v) => data.set(k, v) }
    recordEvent(g, event, storage)
    const copy = loadProgress(storage)
    assert.deepEqual(journal(copy.journey), journal(g.journey))
    g.journey = copy.journey
  }
  return g.notice
}

function cross(g, dir) {
  const zone = g.away.zone
  walk(g, dir > 0 ? 394 : 1036)
  use(g, 'ride')
  walk(g, berth(zone, dir > 0 ? 1036 : 394))
  use(g, 'leave')
}

test('A two-way postal round by input alone, reloading every pickup and handoff', () => {
  const { game: g } = replay({ route: guide().entrance })
  const original = journal(g.journey)
  walk(g, mailbox.x)
  for (const dir of [1, -1]) {
    for (let i = 0; i < routes.length; i++) {
      const zone = g.away.zone
      const next = neighbor(zone, dir)
      const tale = letters[dir > 0 ? zone.id : next.id]
      const kind = dir > 0 ? 'letter' : 'parcel'
      assert.equal(action(g), letters[zone.id].name + "'s " + kind)
      assert.equal(use(g, 'talk'), tale[kind])
      assert.equal(action(g), 'Take ' + kind)
      const address = use(g, 'gather')
      assert.ok(address.includes(next.name))
      assert.ok(address.endsWith(dir > 0 ? '1 east' : '1 west'))
      assert.equal(g.journey.post.direction(zone), dir)
      assert.equal(action(g), 'Directions')
      assert.equal(use(g, 'talk'), address)
      if (dir > 0 && crossing(zone)) cross(g, dir)
      walk(g, dir > 0 ? 1410 : 32)
      assert.ok(use(g, 'join').includes(letters[next.id].name))
      if (dir < 0 && crossing(next)) cross(g, dir)
      walk(g, mailbox.x)
      assert.equal(action(g), 'Deliver')
      assert.equal(use(g, 'chime'), dir > 0 ? tale.opened : tale.home)
      assert.equal(g.journey.post.cargo(), undefined)
      assert.equal(g.journey.post.received(next.id), dir < 0)
    }
  }
  assert.equal(action(g), 'Postmark')
  assert.match(use(g, 'talk'), /12 parcels/)
  const finished = g.journey.post.save()
  assert.equal(action(g), 'Read letter')
  assert.equal(use(g, 'talk'), letters.coast.letter)
  assert.equal(action(g), 'Read reply')
  assert.equal(use(g, 'talk'), letters.coast.parcel)
  assert.equal(action(g), 'Postmark')
  assert.deepEqual(g.journey.post.save(), finished)
  const after = journal(g.journey)
  for (const key of ['trials', 'puzzles', 'tales']) assert.deepEqual(after[key], original[key])
})

test('Detours, the lake and the two ends of the road keep the same address', () => {
  const g = newGame()
  study(g, { id: 'coast', x: mailbox.x })
  use(g, 'talk')
  use(g, 'gather')
  walk(g, 32)
  use(g, 'join')
  walk(g, mailbox.x)
  assert.match(use(g, 'talk'), /Far Shore, 2 east/)
  walk(g, 103)
  use(g, 'leave')
  assert.equal(g.journey.post.destination().id, 'shore')
  const post = createPost({ version: 1, steps: { coast: 'home' } })
  assert.equal(post.label({ zone: routes[0] }), 'Next mail')
  assert.match(post.act({ zone: routes[0] }).notice, /Far Shore, 1 east/)
})

test('Gifts change routines and conversation without taking over signals or the Pip call', () => {
  for (const zone of routes) {
    const g = newGame()
    study(g, { id: zone.id, x: mailbox.x })
    g.world.reduced = true
    const before = locals(g)[0].x
    g.journey.post = createPost({ version: 1, steps: { [zone.id]: 'home' } })
    assert.ok(locals(g)[0].x < before)
    for (const hour of [10, 23]) {
      setTime(g.world, { hour })
      g.away.hero.x = locals(g)[0].x
      assert.equal(action(g), 'Talk')
      assert.equal(advance(g, { use: true }), 'talk')
      assert.equal(action(g), 'Ask ' + letters[zone.id].name)
      assert.equal(use(g, 'talk'), letters[zone.id][hour === 10 ? 'day' : 'night'])
      for (const x of [mailbox.x - 9, mailbox.x + 9, 284, 310]) {
        g.away.hero.x = x
        assert.equal(nearestSite(g).kind, x < 284 ? 'post' : 'gather')
      }
    }
    if (zone.id !== 'basin') continue
    g.away.hero.x = locals(g)[0].x
    advance(g, { use: true })
    for (const { id } of routes) {
      g.journey.tales.act(id, 'gather')
      g.journey.tales.act(id, 'repair')
    }
    assert.equal(action(g), 'Call Pip')
    advance(g, { use: true })
    assert.match(g.notice, /Pip.*home/)
  }
})

test('Old saves, bad addresses and duplicate cargo cannot strand a round', () => {
  const original = journey()
  original.tales.act('rail', 'gather')
  const fresh = journal(original)
  for (const post of [
    null,
    false,
    undefined,
    { version: 9, steps: { rail: 'home' } },
    { version: 1, steps: { lake: 'opened', rail: ['letter'], frost: 'missing' } },
  ]) {
    assert.deepEqual(journal(journey({ ...fresh, post })), fresh)
  }
  const damaged = {
    version: 1,
    steps: { shore: 'home', drowned: 'letter', frost: 'parcel', root: 'letter' },
  }
  const snapshot = structuredClone(damaged)
  const post = createPost(damaged)
  assert.deepEqual(post.save().steps, { shore: 'home', drowned: 'letter', frost: 'opened' })
  assert.deepEqual(damaged, snapshot)
  assert.equal(post.destination().id, 'amber')
  post.save().steps.drowned = 'home'
  assert.equal(post.cargo(), 'letter')
})

test('Each homecoming has its own grounded miniature, culled off camera', () => {
  const gifts = new Set()
  for (const zone of routes) {
    const { id, ground } = zone
    const g = newGame()
    study(g, { id, x: mailbox.x })
    const marks = []
    const b = brush({
      fillRect(...args) {
        marks.push([this.fillStyle, ...args])
      },
    })
    const f = { id, ground, t: 0, night: true, ox: 100, W: 100 }
    paintPost(b, g, f)
    assert.deepEqual(marks, [])
    g.journey.post = createPost({ version: 1, steps: { [id]: 'home' } })
    paintPost(b, g, f)
    assert.ok(marks.some(([, x, y, w, h]) => x <= 48 && x + w > 48 && y + h >= ground(148)))
    assert.ok(marks.every(([color]) => color))
    gifts.add(
      JSON.stringify(marks.map(([color, x, y, w, h]) => [color, x, y - Math.round(ground(148)), w, h])),
    )
  }
  assert.equal(gifts.size, routes.length)
})

test('Stationary frames distinguish pickup, cargo, destination, waiting reply and completion', () => {
  const g = newGame()
  study(g, { id: 'shore', x: 440 })
  const { zone } = g.away
  function frame(steps) {
    g.journey.post = createPost({ version: 1, steps })
    const marks = []
    const b = brush({
      fillRect(x, y, w, h) {
        assert.ok(this.fillStyle && [x, y, w, h].every(Number.isInteger))
        marks.push([this.fillStyle, x, y, w, h])
      },
    })
    paintPost(b, g, { id: zone.id, ground: zone.ground, t: 0, ox: 0, W: 1440 })
    return marks
  }
  const fresh = frame({})
  const east = frame({ shore: 'letter' })
  const west = frame({ coast: 'parcel', shore: 'opened' })
  const incoming = frame({ coast: 'letter' })
  const wrapping = frame({ coast: 'opened' })
  const finished = frame(Object.fromEntries(routes.map(({ id }) => [id, 'home'])))
  assert.ok(
    fresh.some(
      ([, x, y, w, h]) => x <= mailbox.x && x + w > mailbox.x && y + h >= zone.ground(mailbox.x),
    ),
  )
  assert.ok(east.some(([, x]) => x > 1400) && !east.some(([, x]) => x < 40))
  assert.ok(west.some(([, x]) => x < 40) && !west.some(([, x]) => x > 1400))
  assert.ok(incoming.some(([, x]) => Math.abs(x - g.away.hero.x) < 20))
  const boxes = [fresh, east, incoming, wrapping, finished].map((marks) =>
    JSON.stringify(marks.filter(([, x]) => Math.abs(x - mailbox.x) <= 20)),
  )
  assert.equal(new Set(boxes).size, boxes.length)
})
