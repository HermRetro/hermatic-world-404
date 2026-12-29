import assert from 'node:assert/strict'
import { test } from 'node:test'
import { slow } from '../helpers/slow.mjs'
import { districts } from '../../src/explore/routes.js'
import { wander, step, prompt, rate } from '../../src/explore/walk.js'
import { walkInputs } from '../../tools/walk-world.mjs'
import { back, draw } from '../../src/explore/living/migration.js'

function start(id, x, finds = [], floor = districts.get(id).floor) {
  let save = JSON.stringify({ id, x, finds, foot: floor.id, trail: floor.trail })
  return wander({
    getItem: () => save,
    setItem: (_, next) => {
      save = next
    },
  })
}
function approach(g, x, label) {
  walkInputs(g, g.site.left + x)
  if (!label) return
  assert.equal(prompt(g)?.name, label)
  step(g, { use: true })
}
function wait(g, frames = rate) {
  for (let i = 0; i < frames; i++) step(g, {})
}

test('Marsh planting, a quiet approach and a pause away from the nest bring the chicks out', () => {
  const g = start('marsh', 3020)
  approach(g, 3071, 'Plant seeds')
  approach(g, 1328)
  wait(g, rate * 2)
  assert.ok(!g.finds.has('reed-brood'))
  approach(g, 1390)
  wait(g)
  assert.ok(g.reedWatch > 0)
  approach(g, 1240)
  wait(g)
  assert.ok(!g.finds.has('reed-brood'))
  wait(g)
  assert.ok(g.finds.has('reed-brood'))
  assert.ok(wander(g.storage).finds.has('reed-brood'))
})

test('The raised Reed Walk and the unplanted marsh stay quiet', () => {
  const walk = districts.get('marsh').walks.find((w) => w.trail === 'Reed Walk')
  const upper = start('marsh', 1250, ['work-marsh-3071'], walk)
  assert.ok(upper.hero.ground === walk)
  for (const g of [upper, start('marsh', 1250)]) {
    wait(g, rate * 3)
    assert.ok(!g.finds.has('reed-brood'))
  }
})

test('The planted Underroot bed and the watered farm light the comb on arrival', () => {
  for (const key of ['work-root-964', 'open-root-garden']) {
    const g = start('root', 2685, [key])
    wait(g)
    assert.ok(!g.finds.has('lamp-wax'))
  }
  // A player who tended the crops indoors first can still complete
  // the chain, including a return from the opposite direction at night.
  const returner = start('root', 3040, ['open-root-garden', 'work-root-964'])
  returner.reduced = returner.night = true
  wait(returner)
  assert.ok(!returner.finds.has('lamp-wax'))
  approach(returner, 2720)
  step(returner, {})
  assert.ok(returner.finds.has('lamp-wax'))

  const g = start('root', 905)
  approach(g, 964, 'Plant seeds')
  const p = g.site.homes.find((p) => p.plan === 'mycelium')
  approach(g, p.x - g.site.left, p.name)
  wait(g)
  approach(g, p.x + p.station - g.site.left, 'Water the shoots')
  walkInputs(g, p.x)
  step(g, { use: true })
  wait(g)
  assert.ok(!g.room && !g.finds.has('lamp-wax'))
  approach(g, 2630)
  assert.ok(g.finds.has('lamp-wax'))
  assert.ok(wander(g.storage).finds.has('lamp-wax'))
})

test('Amberfield feeding and the ruins mirror change the flock on either journey', (t) => {
  const page = slow()
  t.after(() => page.end())
  const ctx = page.screen.getContext('2d')
  function render(g, paint, time) {
    page.screen.calls.length = 0
    paint(ctx, g, g.site, g.hero.x - 250, -300, 500, time)
    return page.screen.calls.slice()
  }
  const a = start('amber', 2620)
  approach(a, 2674, 'Scatter crumbs')
  wait(a, 4 * rate)
  assert.ok(a.finds.has('work-amber-2674'))
  assert.notDeepEqual(render(a, draw, 4), render(a, draw, 7))
  const g = start('twilight-ruins', 3150)
  assert.deepEqual(render(g, back, 2), [])
  approach(g, 3189, 'Turn mirror')
  const outbound = render(g, back, 2)
  assert.ok(outbound.length)
  g.night = true
  assert.notDeepEqual(render(g, back, 2), outbound)
  const fed = start('twilight-ruins', 3189, [...g.finds, ...a.finds])
  fed.reduced = true
  assert.ok(render(fed, back, 2).length > outbound.length)
})
