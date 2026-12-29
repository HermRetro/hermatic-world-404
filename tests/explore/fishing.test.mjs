import assert from 'node:assert/strict'
import { test } from 'node:test'
import { districts } from '../../src/explore/routes.js'
import { wander, step, prompt, rate } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'
import { slow } from '../helpers/slow.mjs'
import { palette } from '../../src/explore/scenery/palettes.js'
import { exchange, passage, flotilla } from '../../src/explore/living/fishing.js'

const coast = districts.get('coast')
const lake = districts.get('sunset-lake')
const builder = lake.homes.find((p) => p.plan === 'pond')
const keeper = coast.homes.find((p) => p.plan === 'tower')
function start(site, x, finds = []) {
  let save = JSON.stringify({
    id: site.id,
    x: x - site.left,
    foot: site.floor.id,
    trail: site.floor.trail,
    finds: [...finds],
  })
  return wander({
    getItem: () => save,
    setItem: (_, value) => {
      save = value
    },
  })
}
function ticks(g, n) {
  for (let i = 0; i < n; i++) step(g, {})
}
const use = (g) => step(g, { use: true })
function help(p, finds = []) {
  const g = start(p.site, p.x, finds)
  assert.equal(prompt(g)?.name, p.name)
  assert.equal(use(g), 'enter')
  ticks(g, rate)
  walkInputs(g, p.x + p.station)
  assert.equal(use(g), 'model')
  ticks(g, 1)
  return wander(g.storage)
}

test('The two shores work in either order. Only a successful cast brings the boats back laden', () => {
  const a = help(builder)
  assert.match(exchange(a, builder), /coast light/i)
  const b = help(keeper, a.finds)
  assert.match(exchange(b, keeper), /cast/i)
  const g = start(coast, coast.left + 206, b.finds)
  assert.equal(use(g), 'splash')
  assert.equal(use(g), 'splash')
  ticks(g, 1)
  assert.equal(g.finds.has('silver-run'), false)
  assert.equal(use(g), 'splash')
  ticks(g, Math.ceil((g.activity.bite - g.time) * rate))
  assert.equal(use(g), 'chime')
  ticks(g, 1)
  assert.ok(wander(g.storage).finds.has('silver-run'))

  const c = help(keeper, ['catch'])
  assert.match(exchange(c, keeper), /Minnow/)
  assert.equal(c.finds.has('silver-run'), false)
  const d = help(builder, c.finds)
  assert.ok(d.finds.has('silver-run'))
  assert.match(exchange(d, builder), /full net/)
  assert.match(exchange(d, keeper), /home safe/)
})

test('The fishing run reaches open water, hauls a net, then carries the catch back to the pier', () => {
  const at = (t) => passage(t, true)
  assert.equal(at(0).travel, 0)
  assert.ok(at(8).wake > 0)
  assert.equal(at(8).load, 0)
  assert.equal(at(15).travel, 1)
  assert.equal(at(15).net, 1)
  assert.equal(at(20).net, 0)
  assert.equal(at(25).load, 1)
  assert.ok(at(25).wake < 0)
  assert.equal(at(31.5).travel, 0)
  assert.equal(at(31.5).offload, 1)
  assert.deepEqual(at(33), at(0))
  for (let t = 0; t < 33; t += 0.25) {
    const quiet = passage(t, false)
    assert.equal(quiet.load + quiet.net + quiet.offload, 0)
  }
})

test('Each boat stays in its own inlet, casts off after repair and stays visible with reduced motion', (t) => {
  const clock = slow()
  t.after(clock.end)
  const { screen } = clock
  screen.width = 864
  screen.height = 480
  const ctx = screen.getContext('2d')
  for (const [site, index, key] of [
    [lake, 4, 'open-sunset-lake-nets'],
    [coast, 1, 'open-coast-lens'],
  ]) {
    const frame = { t: 0, foundAt: { [key]: 0 }, finds: new Set() }
    const position = (panel = index) => {
      screen.calls.length = 0
      flotilla(ctx, site, palette(site, false), 0, 192, frame, panel)
      return screen.calls.filter((c) => c.startsWith('translate,')).at(-1)
    }
    assert.equal(position(index - 1), undefined)
    const moored = position()
    assert.ok(moored)
    frame.t = 10
    assert.equal(position(), moored)
    frame.finds.add(key)
    assert.notEqual(position(), moored)
    frame.t = 31
    assert.equal(position(), moored)
    frame.t = 0
    frame.foundAt = null
    frame.finds.add('silver-run')
    assert.notEqual(position(), moored)
  }
})
