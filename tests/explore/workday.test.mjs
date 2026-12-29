import { test } from 'node:test'
import assert from 'node:assert/strict'
import { districts, lake } from '../../src/explore/routes.js'
import { step, wander, rate, prompt } from '../../src/explore/walk.js'
import { keeperAt } from '../../src/explore/life/household.js'
import { insideTime, jobFor } from '../../src/explore/life/rounds.js'
import { clutch, sack, batch, chuteX } from '../../src/explore/life/grist.js'
import { walkInputs } from '../../tools/walk-world.mjs'
import { route, staged } from '../helpers/halls.mjs'

const bakery = lake.homes.find((p) => p.plan === 'kiln')
const use = (g) => step(g, { use: true })

function wait(g, seconds = 1) {
  for (let i = 0; i < rate * seconds; i++) step(g, {})
}

function oven(g) {
  walkInputs(g, bakery.x)
  assert.equal(use(g), 'enter')
  wait(g)
  walkInputs(g, bakery.x + bakery.station)
}

test('Bring a real sack from the first mill landing to the oven, with a save on the way', () => {
  const r = route('mill')
  r.jump(398, 5, chuteX)
  assert.equal(prompt(r.g)?.name, 'Try the chute')
  assert.equal(use(r.g), 'metal')
  assert.ok(!r.g.finds.has(sack))
  r.drop()
  walkInputs(r.g, 4376)
  assert.equal(prompt(r.g)?.name, 'Engage mill')
  use(r.g)
  assert.ok(r.g.finds.has(clutch))
  wait(r.g, 4)
  r.jump(398, 5, chuteX)
  assert.equal(prompt(r.g)?.name, 'Take flour')
  assert.equal(use(r.g), 'chime')
  r.reload()
  assert.ok(r.g.finds.has(sack))
  assert.equal(prompt(r.g)?.name, undefined)
  r.drop()
  oven(r.g)
  assert.equal(prompt(r.g)?.name, 'Bake for the quay')
  assert.equal(use(r.g), 'model')
  const g = wander(r.g.storage)
  assert.ok(g.finds.has(batch) && g.finds.has('open-' + bakery.id))
  assert.equal(prompt(g)?.name, 'Bake a loaf')
})

test('A millrace delivery counts too, including when the bakery is already open or motion is reduced', () => {
  const g = staged({ id: lake.id, x: bakery.x, finds: ['mill-delivery', 'open-' + bakery.id] })
  g.reduced = true
  oven(g)
  assert.equal(prompt(g)?.name, 'Bake for the quay')
  use(g)
  assert.ok(wander(g.storage).finds.has(batch))
  assert.ok(!g.finds.has(sack))
  assert.ok(!jobFor(g, bakery))
  wait(g, 23)
  assert.equal(keeperAt(g, bakery).x, bakery.keeper)
})

test('Shopkeepers leave by their own door, stop to talk outside and return to their own benches', () => {
  const visited = []
  for (const s of districts.values())
    for (const p of s.homes ?? []) {
      const finds = ['open-' + p.id, batch]
      const g = staged({ id: s.id, x: p.x - s.left, finds })
      const job = jobFor(g, p)
      if (!job) continue
      visited.push(p.plan)
      const hall = insideTime(p) + Math.abs(p.keeper) / 38
      const out = Math.abs(job.to) / 38
      g.time = hall - 0.08
      const door = keeperAt(g, p)
      assert.ok(!door.outside && Math.abs(door.x) <= 4, p.name)
      wait(g, 0.16)
      const street = keeperAt(g, p)
      assert.ok(street.outside && Math.abs(street.x) <= 4, p.name)
      assert.equal(prompt(g)?.name, p.name)
      wait(g, out)
      const end = keeperAt(g, p)
      assert.ok(end.outside && end.away && end.x === job.to, p.name)
      walkInputs(g, p.x + job.to)
      assert.equal(prompt(g)?.name, 'Talk', p.name)
      assert.equal(use(g), 'talk', p.name)
      assert.equal(g.speech.text, job.says, p.name)
      wait(g, 1)
      assert.equal(keeperAt(g, p).x, end.x, p.name)
      walkInputs(g, p.x)
      assert.equal(prompt(g)?.name, p.name)
      wait(g, 5)
      const elapsed = g.time - g.waiting[p.id]
      const home = 2 * (hall + out) - insideTime(p) + job.stop
      wait(g, home - elapsed + 0.2)
      assert.equal(keeperAt(g, p).x, p.keeper, p.name)
    }
  assert.deepEqual(visited.sort(), ['chimney', 'gantry', 'garden', 'kiln', 'loft', 'sorting'])
})
