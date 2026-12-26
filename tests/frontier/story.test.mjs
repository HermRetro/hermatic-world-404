import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createTales } from '../../src/frontier/story.js'
import { flash } from '../../src/frontier/signal.js'
import { journey, journal, journeyComplete, journeyCounts } from '../../src/frontier/journey.js'
import { markers, routes } from '../../src/frontier/routes.js'
import { salvage } from '../../src/frontier/story/salvage.js'
import { brush } from '../../src/art/brush.js'
import { guide, study } from '../../tools/agent/frontier.mjs'
import { newGame } from '../../src/game/index.js'

const ids = routes.map(({ id }) => id)
const fresh = { gathered: false, restored: false }
const packed = { gathered: true, restored: false }
const lit = { gathered: true, restored: true }

function use(tales, id, kind, event = kind) {
  const label = tales.label(id, kind)
  assert.ok(label.trim() && label.length <= 12, `${id} ${kind} label: ${label}`)
  const result = tales.act(id, kind)
  assert.equal(result.event, event, `${id} ${kind}`)
  assert.ok(result.notice.trim() && result.notice.length <= 40, `${id}: ${result.notice}`)
  return result.notice
}

test('Every repair needs its own part and its own star, in either order', () => {
  for (const id of ids) {
    for (const foundFirst of [true, false]) {
      let solved = false
      const hasStar = (zone) => solved || zone !== id
      let tales = createTales(null, hasStar)
      assert.deepEqual(tales.state(id), fresh)
      use(tales, id, 'repair', 'locked')
      solved = foundFirst
      if (solved) use(tales, id, 'repair', 'locked')
      assert.deepEqual(tales.state(id), fresh)
      use(tales, id, 'gather')
      assert.equal(tales.act(id, 'gather'), undefined)
      assert.deepEqual(tales.state(id), packed)
      tales = createTales(JSON.parse(JSON.stringify(tales.save())), hasStar)
      if (!solved) use(tales, id, 'repair', 'locked')
      assert.deepEqual(tales.state(id), packed)
      solved = true
      use(tales, id, 'repair')
      assert.deepEqual(tales.state(id), lit)
      assert.deepEqual(tales.save().items, {})
      assert.equal(tales.act(id, 'repair'), undefined)
      assert.equal(tales.label(id, 'repair'), '')
      for (const other of ids) if (other !== id) assert.deepEqual(tales.state(other), fresh)
    }
  }
})

test('Pip echoes two short flashes and a long one in the gap between calls', () => {
  const samples = [0.15, 0.45, 0.8, 1.1, 1.45, 1.75, 2.1, 2.35]
  const pulses = [true, false, true, false, true, true, true, false]
  for (const start of [0, 5, 15]) {
    assert.deepEqual(
      samples.map((t) => flash(t + start)),
      pulses,
    )
    assert.deepEqual(
      samples.map((t) => flash(t + start + 2.5, true)),
      pulses,
    )
    assert.ok(samples.every((t) => !flash(t + start, true) && !flash(t + start + 2.5)))
  }
})

test('Pip returns on the last repair, including when Starfall Basin was first', () => {
  for (const order of [ids, ids.toReversed()]) {
    let tales = createTales(null, () => true)
    for (const [i, id] of order.entries()) {
      use(tales, id, 'gather')
      const message = use(tales, id, 'repair')
      assert.equal(message.includes('Pip'), i === ids.length - 1)
      tales = createTales(JSON.parse(JSON.stringify(tales.save())), () => true)
      assert.equal(tales.act(id, 'repair'), undefined)
      assert.equal(tales.home(), i === ids.length - 1)
      assert.equal(tales.label(id, 'talk'), '')
      assert.equal(tales.label(id, 'friend'), '')
    }
  }
})

test('Legacy unsolved repairs return materials without dropping solved or partially played sites', () => {
  const saved = {
    post: { version: 1, steps: { amber: 'home' } },
    seen: ['coast', 'root', 'shore', 'unknown'],
    last: 'shore',
    tales: {
      ...createTales().save(),
      flags: ['met-basin', 'friend-coast', 'home'],
      restored: ['coast', 'root', 'shore'],
      items: { sail: 1 },
    },
    puzzles: { root: [1, 1, 1], shore: [1, 2, 0] },
    trials: { coast: 7, rail: 3 },
  }
  const before = structuredClone(saved)
  const j = journey(saved)
  assert.deepEqual(saved, before)
  assert.deepEqual([...j.seen], ['coast', 'root', 'shore'])
  assert.equal(j.last, 'shore')
  assert.deepEqual(j.tales.state('coast'), lit)
  assert.deepEqual(j.tales.state('root'), lit)
  assert.deepEqual(j.tales.state('shore'), packed)
  assert.deepEqual(j.tales.state('amber'), packed)
  assert.equal(j.trials.save().rail, 3)
  assert.deepEqual(journeyCounts(saved), { stars: 2, signals: 2 })
  assert.equal(journeyComplete(saved), false)
  assert.deepEqual(j.tales.save().flags, [])
  assert.equal('post' in journal(j), false)
  assert.deepEqual(journal(journey(JSON.parse(JSON.stringify(journal(j))))), journal(j))
})

test('Malformed or foreign progress is rejected without touching the rest of the journey', () => {
  const tales = createTales()
  use(tales, 'amber', 'gather')
  const saved = tales.save()
  for (const broken of [
    null,
    'oops',
    [],
    { ...saved, story: 'elsewhere' },
    { ...saved, revision: 77 },
    { ...saved, restored: ['amber'] },
    { ...saved, items: { sail: 2 } },
    { ...saved, conversation: { id: 'basin', node: 'end' } },
  ]) {
    const incomplete = { tales: broken, trials: { rail: 7 } }
    const before = structuredClone(incomplete)
    const j = journey(incomplete)
    assert.deepEqual(j.tales.save(), createTales().save())
    assert.deepEqual(journeyCounts(j), { stars: 1, signals: 0 })
    assert.equal(journeyComplete(j), false)
    assert.deepEqual(before, incomplete)
  }
})

test('All action footprints are distinct and the route guide has only real destinations and objects', () => {
  const regions = guide().regions

  for (const zone of routes) {
    const sites = markers(zone)
    const row = regions.find((r) => r.id === zone.id)
    assert.deepEqual(row.sites, sites)
    assert.ok(!('resident' in row || 'companion' in row))
    for (const [index, site] of sites.entries()) {
      assert.ok(!['talk', 'post', 'friend'].includes(site.kind))
      assert.ok(Number.isFinite(zone.ground(site.x)))
      for (const other of sites.slice(index + 1))
        assert.ok(Math.abs(site.x - other.x) >= 54, zone.id + ' ' + site.kind)
      if (site.kind === 'gather' || site.kind === 'repair') {
        // Both ends of the component must sit on the same shelf.
        assert.ok(
          Math.abs(zone.ground(site.x - 10) - zone.ground(site.x + 10)) <= 3,
          zone.id + ' ' + site.kind,
        )
      }
    }
    const g = newGame()
    study(g, { id: zone.id, x: 750, restored: true })
    assert.deepEqual(journeyCounts(g.journey), { stars: 0, signals: 0 })
  }
})

test('Every salvaged part is a distinct grounded object and leaves a visible trace after use', () => {
  const images = new Set()
  for (const zone of routes) {
    const spot = markers(zone).find((s) => s.kind === 'gather')
    const y = Math.round(zone.ground(spot.x))
    const draw = (taken) => {
      const rects = []
      const ctx = {
        fillRect(x, y, w, h) {
          rects.push([x, y, w, h, this.fillStyle])
        },
      }
      salvage(brush(ctx), zone.id, spot.x, y, 0, taken)
      assert.ok(
        rects.some(([, v, , h]) => v + h >= y),
        zone.id,
      )
      return rects.map(([x, v, w, h, c]) => [x - spot.x, v - y, w, h, c])
    }
    const before = draw(false),
      after = draw(true)
    assert.notDeepEqual(before, after)
    images.add(JSON.stringify(before))
  }
  assert.equal(images.size, ids.length)
})
