import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action } from '../../src/game/index.js'
import { embark, exploreFrontier, journey } from '../../src/frontier/journey.js'
import { floorAt } from '../../src/trails/atlas.js'
import { setTime } from '../../src/nature/simulation.js'
import { left, paintLeft } from '../../src/lands/road/keepsakes.js'
import { brush } from '../../src/art/brush.js'
import { asleep } from '../../src/lands/road/oddities.js'
import { people } from '../../src/lands/road/texts.js'

const road = (x, { hour = 17.5, weather = 'clear', ...more } = {}) => {
  const world = open('road', { x, y: floorAt(x) - 6, ...more })
  const on = (at) => {
    setTime(world.g.world, { hour: at, weather })
    world.run('', 3)
  }
  on(hour)
  return { ...world, on }
}

test('Nell goes round the road once a day, on the ground, whatever is shut', () => {
  const { thing, on } = road(6000)
  const nell = thing('nell')
  for (const [hour, x] of [
    [17.6, null],
    [18.15, 186],
    [19.9, 627],
    [20.3, null],
    [21, -62],
    [22, -62],
    [23, null],
    [4, null],
    [10, -1300],
    [12.9, 1880],
    [14.5, 3460],
    [17.4, null],
  ]) {
    on(hour)
    assert.equal(nell.away, x === null, 'at ' + hour)
    if (x === null) continue
    assert.ok(Math.abs(nell.x - x) < 6, 'at ' + hour + ' she is at ' + nell.x)
    assert.ok(Math.abs(nell.y - floorAt(x)) < 4)
  }
})

test('Nell says one thing when she is spoken to, and it is about where she is', () => {
  const { thing, on, w, run, h } = road(6000, { hour: 17.6 })
  const nell = thing('nell')
  on(21)
  h.x = nell.x + 14
  h.y = floorAt(h.x) - 1
  run('', 60)
  run('use', 2)
  assert.equal(w.line?.text, people.nell.first)
  run('', 900)
  assert.ok(w.found.has('road/nell/met'))
  run('use', 2)
  run('', 4)
  assert.equal(w.line?.text, people.nell.evening)
})

test('The letter of Cal and Wyn ends beside two mugs', () => {
  const { thing, on, w, run, h } = road(6000, { found: ['letter:nell', 'road/nell/met'] })
  on(21)
  h.x = thing('nell').x + 14
  h.y = floorAt(h.x) - 1
  run('', 60)
  run('use', 2)
  run('', 900)
  assert.ok(w.found.has('sent:nell'))
})

test('For every eight squares that are home there is one fewer asleep on the heap', () => {
  const all = (n) => new Set(Array.from({ length: n }, (_, i) => 'home:some-' + i))
  assert.deepEqual(
    [0, 7, 8, 40, 63, 64].map((n) => asleep({ found: all(n) })),
    [8, 8, 7, 3, 1, 0],
  )
})

test('Six keepsakes come away from their perches when she walks by', () => {
  for (const [zone, { item, x }] of Object.entries(left)) {
    const { g, w } = road(500)
    g.journey = journey({ seen: [zone], last: zone })
    embark(g)
    assert.equal(g.away.zone.id, zone)
    const {
      hero,
      sites,
      zone: { ground },
    } = g.away
    const view = { id: zone, ground, ox: x - 32, W: 64, t: 1 }
    const picture = () => {
      const spans = []
      paintLeft(
        brush({
          fillRect(u, v, w, h) {
            spans.push([u, v, w, h, this.fillStyle])
          },
        }),
        g,
        view,
      )
      return spans
    }
    const before = picture()
    assert.ok(
      sites.every((site) => Math.abs(site.x - x) > 27),
      item + ' has room of its own',
    )
    hero.x = x + 40
    hero.y = g.away.zone.ground(hero.x)
    for (let n = 0; n < 200 && !w.found.has(item); n++) exploreFrontier(g, { left: true })
    assert.ok(w.found.has(item), item)
    const after = picture()
    assert.ok(after.length && after.length < before.length, item)
    const top = Math.min(...after.map(([, y]) => y))
    assert.ok(top <= ground(x) - 10 && top >= ground(x) - 18, item + ' above grass and within reach')
    assert.deepEqual(before.slice(0, after.length), after, 'the perch stays where it was')
    const bottom = Math.max(...before.slice(after.length).map(([, y, , h]) => y + h))
    assert.ok(bottom >= top && bottom <= top + 2, item + ' rests on it')
  }
})

const arts = Object.keys(open('road', { x: 700, y: 200 }).w.squares.loose)
const others = arts.filter((art) => art !== 'gold').map((art) => 'home:' + art)

for (const [name, people] of Object.entries({
  nobody: [],
  everybody: [
    'burrows/mott/met',
    'road/nell/met',
    'sent:calwyn',
    'sent:fen',
    'canopy/ash/met',
    'harbour/una/met',
  ],
}))
  test('The last stone goes home on the bridge, for somebody who has met ' + name, () => {
    const { g, w, h, run, thing, land } = road(1200, { found: [...others, ...people] })
    run('', 60)
    const gold = land.things.find(({ art }) => art === 'gold')
    // Along the road to the fire, where it lies and does not roll away.
    h.x = 600
    h.y = floorAt(600) - 1
    run('', 200)
    assert.ok(Math.abs(w.hour() - 17.5) < 0.2, String(w.hour()))
    h.x = 54
    h.y = floorAt(54) - 1
    run('', 60)
    assert.ok(Math.abs(gold.x - 40) < 4, 'gold at ' + gold.x)
    assert.equal(action(g), 'Lift')
    run('use', 2)
    run('', 90)
    assert.equal(w.carried, gold)
    assert.ok(
      run('right', 900, () => h.x > 249),
      'she is at ' + h.x,
    )
    assert.equal(w.carried, gold)
    run('', 30)
    const scene = thing('last')
    assert.ok(
      run('down', 400, () => scene.since !== null),
      'it does not begin',
    )
    assert.ok(run('down', 120 * 30, () => w.found.has('home:gold')))
    assert.equal(w.carried, null)
    assert.equal(scene.guests.length, people.length && people.length + 1)
    run('', 120 * 14)
    assert.ok(scene.guests.every((one) => one.x === one.to))
    // As long as she sits among them, they sit as well.
    assert.ok(run('left', 900, () => h.x < 86))
    run('down', 120 * 40)
    assert.equal(scene.leaving, null)
    run('', 60)
    assert.notEqual(scene.leaving, null)
    run('', 120 * 25)
    assert.equal(scene.since, null)
    assert.equal(land.state.gathering, false)
    assert.ok(w.found.has('home:gold'))
  })

test('A table is laid in the pines on some nights, and the night train comes on even hours', () => {
  const pines = road(-2170, { hour: 1 })
  const table = pines.thing('table')
  pines.run('', 120)
  assert.equal(table.night, null)
  pines.w.sky.day = () => 2
  pines.run('', 1200)
  assert.ok(table.at > 9, 'He has begun')
  pines.w.sky.day = () => 3
  pines.run('', 120)
  assert.equal(table.night, 1, 'and does not come again on the next night')

  const { land, run, on } = road(7790, { hour: 21.1, y: -700 })
  const train = land.state.behind.far.find((one) => one.act.name === 'train')
  run('', 1200)
  assert.ok(!train.here)
  on(22.02)
  assert.ok(run('', 3000, () => train.here))
})

test('Nell has a word for every landmark that is whole again, and for the far lamp', () => {
  const { thing, on, w, run, h, land } = road(6000, { found: ['road/nell/met'] })
  const nell = thing('nell')
  on(21)
  h.x = nell.x + 14
  h.y = floorAt(h.x) - 1
  run('', 60)
  const says = (line) => {
    on(21)
    run('use', 2)
    assert.equal(w.line?.text, people.nell[line])
    run('', 900)
  }
  for (const it of [
    'overflow',
    'samehill',
    'thumbnail',
    'seam',
    'underside',
    'still',
    'unfinished',
    'deadair',
  ]) {
    w.set(land, 'home-' + it, true, true)
    says(it)
  }
  w.found.add('road/farlamp')
  says('farLamp')
})
