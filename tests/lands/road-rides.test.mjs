import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../helpers/land.mjs'
import { action, newGame, respawn } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { byKey, floorAt } from '../../src/trails/atlas.js'
import { fires } from '../../src/lands/fires.js'
import { allOpen } from '../../src/lands/road/blocks/began.js'
import { wandered } from '../../src/page/world-chart.js'
import { rides } from '../../src/lands/road/rides.js'
import { stops } from '../../src/lands/stops/index.js'
import { lands } from '../../src/stream/rules.js'

// The first and the last place of each, and whether she can leave it on the way.
const ways = {
  earth: ['main:-14', 'root-hollow:0'],
  seat: ['main:-8', 'root-hollow:6'],
  tub: ['main:4', 'sunken-wharf:0'],
  chain: ['main:12', 'sunken-wharf:8'],
  lantern: ['main:32', 'mirror-grotto:0'],
  lid: ['main:40', 'mirror-grotto:8'],
  cage: ['main:42', 'crystal-deep:0'],
  disc: ['main:50', 'crystal-deep:8'],
  sled: ['main:-19', 'root-hollow:5'],
  barrel: ['sunken-wharf:7', 'main:14'],
  cart: ['main:57', 'main:35'],
}
const ids = Object.keys(ways)
const left = ids.filter((id) => id !== 'sled')
// As fast as she may go in one step of a hundred and twentieth of a second.
const most = 12

/** She stands at one end of a ride. */
function at(id, which = 0, { reduced = false, found = allOpen, on = [] } = {}) {
  const { trail, x } = byKey.get(ways[id][which])
  const game = open('road', { x, y: floorAt(x, trail) - 6, found: [...found, ...on] })
  const { g, w, h, land, run } = game
  g.world.reduced = reduced
  run('', 20)
  const it = land.things.find((one) => one.name === id)
  const end = (n) => it.ends[n]
  const by = (n) => Math.hypot(h.x - end(n).x, h.y - end(n).y)
  const [dx, dy] = [end(1).x - end(0).x, end(1).y - end(0).y]
  const towards = (n) => {
    const s = n ? 1 : -1
    if (Math.abs(dx) >= Math.abs(dy)) return dx * s > 0 ? 'right' : 'left'
    return dy * s > 0 ? 'down' : 'up'
  }
  // Runs, and looks at every single step of her way.
  const ride = (keys, ticks, until) => {
    let [x, y] = [h.x, h.y]
    return run(keys, ticks, () => {
      const step = Math.hypot(h.x - x, h.y - y)
      assert.ok(
        step <= most,
        id + ': ' + step.toFixed(1) + ' px in one step at ' + [x, y].map(Math.round),
      )
      ;[x, y] = [h.x, h.y]
      return until()
    })
  }
  const out = () => !h.ride
  // Whether it stands ready at an end.
  const waits = (n) => it.art.rooted || (it.bound === null && !it.trip && Math.abs(it.s - end(n).s) < 1)
  /** Gets on at the end `n` where she stands, and rings before if she has to. */
  const board = (n) => {
    run('use', 2)
    if (!h.ride) {
      assert.ok(
        run('', 240, () => waits(n)),
        id + ' comes within two seconds',
      )
      run('use', 2)
    }
    assert.ok(h.ride?.ride === it, id + ' takes her from ' + n)
  }
  const going = () => h.ride?.phase === 'go'
  return { ...game, g, w, h, it, by, towards, ride, out, going, waits, board }
}

test('Every old way through the rock has one ride, and they are the eleven', () => {
  const own = rides.filter(({ id }) => id).map(({ id }) => id)
  assert.deepEqual(own.toSorted(), ids.toSorted())
})

for (const reduced of [false, true])
  test(
    'Each carries her from mouth to mouth and back' + (reduced ? ' when nothing may sway' : ''),
    () => {
      for (const id of ids)
        for (const from of [0, 1]) {
          const { h, by, towards, ride, out, run, board } = at(id, from, { reduced })
          assert.ok(by(from) < 20, id + ' begins ' + by(from))
          board(from)
          let took = 0
          const there = ride(towards(1 - from), 1800, () => ++took && out())
          assert.ok(there, id + ' arrives')
          run('', 40)
          assert.ok(by(1 - from) < 50, id + ' sets her down ' + by(1 - from))
          assert.ok(h.ground, id)
          assert.ok(took < 7 * 120, id + ' takes ' + took / 120)
        }
    },
  )

test('Without a key they take her as well, only slower', () => {
  for (const id of ids) {
    const slow = at(id)
    const fast = at(id)
    for (const one of [slow, fast]) one.board(0)
    let [a, b] = [0, 0]
    assert.ok(
      slow.ride('', 2400, () => ++a && slow.out()),
      id,
    )
    assert.ok(
      fast.ride(fast.towards(1), 2400, () => ++b && fast.out()),
      id,
    )
    assert.ok(slow.by(1) < 50 && fast.by(1) < 50, id)
    assert.ok(a > b, id + ': ' + a + ' and ' + b)
  }
})

test('Down gets on at the top and Up at the bottom, and both say so', () => {
  for (const id of ids)
    for (const from of [0, 1]) {
      const { g, h, it, run, waits } = at(id, from)
      const key = it.ends[from].y < it.ends[1 - from].y ? 'down' : 'up'
      assert.ok(action(g), id)
      run(key, 2)
      if (!h.ride) {
        run('', 240, () => waits(from))
        run(key, 2)
      }
      assert.ok(h.ride?.ride === it, id + ' from ' + from + ' with ' + key)
    }
})

test('Whoever thinks better of it turns round on the way', () => {
  for (const id of ids) {
    const { by, it, towards, ride, out, going, board, run } = at(id)
    board(0)
    run('', 120, going)
    ride(towards(1), 600, () => it.s > it.line.length * 0.4)
    run('', 2)
    assert.ok(ride(towards(0), 1800, out), id + ' comes back')
    run('', 40)
    assert.ok(by(0) < 50, id + ' is back ' + by(0))
  }
})

test('A jump leaves it at the hollow beside the way, and from there it goes on', () => {
  for (const id of left) {
    const { h, it, towards, ride, out, going, board, run, by } = at(id, 0, { on: ['on:road/dug'] })
    const [halt] = it.halts
    board(0)
    run('', 120, going)
    assert.ok(
      ride(towards(1), 1200, () => Math.abs(it.s - halt.s) < 30),
      id + ' passes it',
    )
    ride('jump', 90, out)
    run('', 60)
    assert.ok(out() && h.ground, id + ' lets go')
    assert.ok(Math.hypot(h.x - halt.x, h.y - halt.y) < 30, id + ' at ' + [h.x, h.y].map(Math.round))
    run('', 400, () => it.bound === null)
    run('use', 2)
    if (!h.ride) {
      assert.ok(
        run('', 240, () => it.bound === null),
        id + ' comes when she rings',
      )
      run('use', 2)
    }
    assert.ok(h.ride?.ride === it, id + ' fetches her')
    assert.ok(ride(towards(1), 1800, out), id + ' goes on')
    run('', 40)
    assert.ok(by(1) < 50, id + ' ends ' + by(1))
  }
})

test('The sled has no hollow and does not let go', () => {
  const { h, it, towards, ride, going, board, run } = at('sled')
  board(0)
  run('', 120, going)
  ride(towards(1), 600, () => it.s > it.line.length / 2)
  run('jump', 60)
  assert.ok(h.ride?.ride === it)
})

test('Three rings in the cage stop it where people are', () => {
  const { h, it, ride, out, going, board, run } = at('cage')
  board(0)
  run('', 120, going)
  run('use', 1)
  assert.ok(ride('', 1800, out))
  run('', 30)
  assert.ok(Math.hypot(h.x - it.halts[0].x, h.y - it.halts[0].y) < 30)
})

test('Sled and cart stay at their far ends until she has set out from there', () => {
  const shut = allOpen.filter((name) => name !== 'on:road/sled' && name !== 'on:road/cart')
  for (const id of ['sled', 'cart']) {
    const near = at(id, 1, { found: shut })
    near.run('use', 2)
    near.run('', 400)
    near.run('use', 2)
    assert.ok(!near.h.ride && near.waits(0), id + ' does not come')
    const far = at(id, 0, { found: shut })
    far.board(0)
    far.ride(far.towards(1), 1800, far.out)
    assert.ok(far.w.on(null, 'road/' + id), id)
    far.run('', 30)
    assert.ok(far.by(1) < 50)
    // Afterwards it comes when it is called.
    const found = lands().keep(far.w).found
    const later = at(id, 1, { found })
    later.board(1)
  }
})

function storage() {
  const kept = new Map()
  return { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) }
}

test('A game saved in the middle of a ride begins at the shore, with the ride at its place', () => {
  for (const id of ids) {
    const { g, it, towards, ride, going, board, run } = at(id)
    board(0)
    run('', 120, going)
    ride(towards(1), 600, () => it.s > it.line.length * 0.4)
    const place = storage()
    assert.ok(saveProgress(g, place))
    const next = loadProgress(place)
    const w = lands().wake(next, next.country)
    const again = w.lands.get('road').things.find((one) => one.name === id)
    assert.ok(!next.hero.ride && next.hero.x === newGame().hero.x, id)
    assert.ok(again.s === 0 && !again.trip, id)
  }
})

test('Starting over from the last fire takes her out of any of them', () => {
  for (const id of ids) {
    const { g, w, it, towards, ride, going, board, run } = at(id)
    board(0)
    run('', 120, going)
    ride(towards(1), 600, () => it.s > it.line.length * 0.4)
    respawn(g)
    lands().explore(g, {}, 1 / 120)
    assert.ok(!g.hero.ride, id)
    assert.ok(w === g.wild)
  }
})

const shore = fires.find(({ name }) => name === 'fire:road-4')

/** She walks to a fire of the road and lets it be the last one, and goes back to the shore. */
function rested(to, reduced = false) {
  const game = open('road', { x: to + 60, y: floorAt(to + 60) - 6, found: allOpen })
  game.g.world.reduced = reduced
  game.run('left', 120, () => Math.abs(game.h.x - to) < 10)
  game.run('', 10)
  lands().visit(game.g, { land: 'road', x: shore.x, y: shore.y })
  game.run('', 30)
  return game
}

for (const reduced of [false, true])
  test(
    'Sitting at the shore she winds on to the fire she rested at last, and back' +
      (reduced ? ', with a slow fade' : ''),
    () => {
      const to = 3825
      const { g, w, h, run } = rested(to, reduced)
      assert.deepEqual(w.rest, { land: 'road', x: to, y: 236 })
      assert.notEqual(action(g), 'Wind on')
      const hour = w.hour()
      const wind = (word, x) => {
        run('down', 90)
        assert.equal(action(g), word)
        run('down+use', 2)
        assert.ok(h.ride)
        let took = 0
        assert.ok(run('', 600, () => ++took && !h.ride))
        assert.ok(took <= 240, 'it takes ' + took / 120)
        run('', 20)
        assert.ok(Math.abs(h.x - x) < 4 && h.ground, String(h.x))
      }
      wind('Wind on', to)
      wind('Wind back', shore.x)
      assert.ok(Math.abs(w.hour() - hour) < 0.2, 'the hour stays')
      assert.ok(!w.lands.get('road').things.some((it) => it.kind.screen && !it.gone && it.speed > 0))
    },
  )

test('Whoever goes back to her fire while she winds on leaves nothing of the tape over the picture', () => {
  for (const reduced of [false, true])
    for (const ticks of [30, 84, 140]) {
      const { g, w, run } = rested(3825, reduced)
      const films = () => w.lands.get('road').things.filter((it) => it.kind.screen && it.speed > 0)
      run('down', 90)
      run('down+use', 2)
      run('', ticks)
      assert.equal(films().length, 1)
      respawn(g)
      run('right', 60)
      assert.ok(!g.hero.ride && g.hero.ground)
      assert.equal(films().length, 0)
    }
})

test('The last fire is in the save, on the road as well as in a land', () => {
  const { g } = rested(752)
  const place = storage()
  saveProgress(g, place)
  assert.deepEqual(loadProgress(place).country.rest, { land: 'road', x: 752, y: 222 })
  assert.equal(loadProgress(place).hero.x, newGame().hero.x)
})

test('At the shore fire itself there is nothing to wind on to in a new game', () => {
  const { g, run, w } = open('road', { x: shore.x, y: shore.y, found: allOpen })
  run('', 20)
  run('down', 90)
  assert.ok(!w.rest)
  assert.notEqual(action(g), 'Wind on')
})

/** She stands in one of the hollows beside the ways. */
function hollow(x, y, more = {}) {
  const game = open('road', { x, y: y - 2, found: allOpen, ...more })
  game.run('', 20)
  assert.ok(Math.abs(game.h.y - y) < 3 && game.h.ground, 'the floor at ' + [x, y])
  const { g, w, h, land, run } = game
  const it = (id) => land.things.find((one) => !one.gone && one.name === id)
  const to = (goal) => {
    const right = h.x < goal
    run(right ? 'right' : 'left', 240, () => (right ? h.x >= goal : h.x <= goal))
    run('', 12)
  }
  const word = () => action(g)
  const use = () => {
    run('use', 2)
    run('', 20)
  }
  const found = (id) => w.found.has('road/' + id)
  return { ...game, w, h, it, to, word, use, found }
}

test('The hollows are on no map and count as no land', () => {
  const { g, w } = hollow(-1430, 340)
  assert.equal(g.land, 'between')
  assert.equal(w.seen.size, 0)
  assert.ok(!wandered(g))
})

test('In the Larder the ham swings, and whoever sits down at the crumbs hears the lullaby', () => {
  const { it, to, use, run, found, w } = hollow(-1430, 340)
  to(-1403)
  use()
  assert.ok(w.time - it('ham').pushed < 1)
  to(-1424)
  assert.ok(!found('larder'))
  run('down', 260)
  assert.ok(found('larder'))
})

test('The hole of the mole is rock until he has met the shaft, and the sandwich stays his', () => {
  const game = open('road', { x: -784, y: 370, found: allOpen })
  assert.ok(game.w.plane.filled(-764, 360, 361))
  const { it, to, use, found, w } = hollow(-784, 372, { found: [...allOpen, 'on:road/dug'] })
  to(-767)
  use()
  assert.ok(w.time - it('shovel').rung < 1)
  to(-751)
  use()
  assert.ok(found('halfway') && it('halfway') && !w.carried)
})

test('The third journey on the seat has met the hole of the mole', () => {
  const { w, board, ride, towards, out, run } = at('seat')
  for (const from of [0, 1, 0]) {
    assert.ok(!w.on(null, 'road/dug'))
    board(from)
    ride(towards(1 - from), 1800, out)
    run('', 60)
  }
  assert.ok(w.on(null, 'road/dug'))
})

test('A larger house lets every crab move up, and it stays so', () => {
  const { it, to, use, run, found, w } = hollow(1430, 516)
  to(1456)
  use()
  assert.ok(w.carried === it('emptyjar'))
  to(1408)
  run('down+use', 2)
  run('', 60)
  assert.ok(!w.carried)
  assert.ok(found('crabs') && !it('emptyjar'))
  const later = hollow(1430, 516, { found: lands().keep(w).found })
  assert.ok(!later.it('emptyjar'))
})

test("Touched, the mason's wall keeps the light, and the herons of the shaft look round", () => {
  const { to, use, found, w, it } = hollow(3630, 436)
  to(3670)
  use()
  assert.ok(w.time - it('bench').hit < 1)
  to(3650)
  use()
  assert.ok(found('mason') && w.on(null, 'road/mason'))
})

test('Salt from the balcony brings two goats, and they go ahead up the pass', () => {
  const { g, to, use, run, found, w, it, h } = hollow(4406, 500)
  to(4422)
  use()
  to(4380)
  use()
  assert.ok(w.carried === it('lump'))
  lands().visit(g, { land: 'road', x: 5860, y: floorAt(5860) - 4 })
  run('', 20)
  assert.ok(w.carried === it('lump'), 'she still has it')
  assert.ok(run('right', 1200, () => found('salt')))
  assert.ok(h.x < 6480 && it('salt').x > h.x)
})

test('The single lamp can be lit again, and the eighth knows the tune of the watch', () => {
  const { to, use, found, w, it } = hollow(4732, 644)
  to(4735)
  use()
  assert.equal(it('lamps').out.filter(Boolean).length, 1)
  use()
  assert.equal(it('lamps').out.filter(Boolean).length, 0)
  w.call('tune:nightwatch', 4760, 620, null)
  assert.ok(found('lamproom'))
})

test('The geode sings the second voice of the disc once it has heard its own tune', () => {
  const { use, found, w, it } = hollow(5624, 596)
  use()
  assert.ok(w.time - it('geode').rung < 1)
  assert.ok(!found('geode'))
  w.call('tune:amethyst', 5620, 580, null)
  assert.ok(found('geode') && w.on(null, 'road/second'))
})

test('At the geode two voices overlap without the player',()=>{
  const {to,use,found,w} = hollow(5624,596)
  to(5605)
  use()
  use()
  assert.ok(!found('geode'))
  to(5645)
  use()
  assert.ok(found('geode') && w.on(null,'road/second'))
})

test('Seven dark hooks put the spare lamp to sleep',()=>{
  const {to,use,found} = hollow(4732,644)
  for(const grip of [4716,4741,4770]) {
    assert.ok(!found('lamproom'))
    to(grip)
    use()
  }
  assert.ok(found('lamproom'))
})

test('The plug of the pool can be pulled again and again', () => {
  const { to, use, run, found, word, it } = hollow(1646, 484)
  to(1638)
  use()
  assert.ok(it('armchair').poked > 0)
  to(1670)
  use()
  assert.ok(found('parlour'))
  assert.notEqual(word(), 'Pull')
  run('', 1250)
  assert.equal(word(), 'Pull')
})

test('Whoever leaves the cart on the peak stands before the hut, and a tap of Down leads to the road', () => {
  const { w, h, it, ride, going, board, run, towards, out } = at('cart')
  board(0)
  run('', 120, going)
  ride(towards(1), 1200, () => Math.abs(it.s - it.halts[0].s) < 30)
  ride('jump', 90, out)
  run('', 60)
  assert.ok(w.found.has('road/hut'))
  assert.equal(Math.round(h.y), 269)
  run('left', 20)
  run('', 20)
  run('down', 2)
  run('', 200)
  assert.ok(h.ground && Math.abs(h.y - floorAt(Math.round(h.x))) < 6, String(h.y))
})

test('In every hollow she can ring for whatever took her there', () => {
  for (const id of left) {
    const { g, h, it, run } = at(id, 0, { on: ['on:road/dug'] })
    const [{ x, y }] = it.halts
    Object.assign(h, { x, y: y - 2, ground: null, trail: [] })
    run('', 30)
    assert.ok(h.ground && Math.abs(h.y - y) < 2, id + ' at ' + h.y)
    // The chain hangs there anyway.
    assert.equal(action(g), it.art.rooted ? 'Climb' : 'Ring', id)
  }
})

test('She rings at the bell of the moles, and their cart takes her away', () => {
  const { h, to, use, run, word } = hollow(-1000, floorAt(-1000), {
    found: [...allOpen, 'burrows/stop-burrows'],
  })
  to(-985)
  assert.equal(word(), 'Ring')
  use()
  assert.ok(run('', 900, () => word() === 'Climb in'))
  use()
  assert.ok(h.ride)
})

for (const reduced of [false, true])
  test(
    'The night train takes her to the Sleeper and back before it has other stops' +
      (reduced ? ', without its long way' : ''),
    () => {
      // She has set the signal of the rail and goes to where it stops.
      const { g, h, w, run, to, use, word } = hollow(8000, floorAt(8000, 'Star Rail'))
      g.world.reduced = reduced
      const board = () => {
        use()
        assert.ok(
          run('', 200, () => h.ride?.stage === 'choose'),
          'she sits in it',
        )
      }
      const goes = (id) => {
        assert.deepEqual(
          h.ride.row.list.map((one) => one.id),
          [id],
        )
        use()
        assert.ok(
          run('', 9000, () => !h.ride),
          'it arrives at ' + id,
        )
        run('', 60)
        const { x, y } = stops.find((one) => one.net === 'coach' && one.id === id)
        assert.ok(h.ground && Math.hypot(h.x - x, h.y - y) < 60, `${id}: ${h.x}, ${h.y}`)
      }
      to(7898)
      assert.equal(word(), 'Raise signal')
      use()
      assert.ok(run('', 1500, () => word() === 'Get in'))
      board()
      goes('veranda')
      assert.equal(w.on(null, 'sleeper/stops'), false)
      assert.equal(word(), 'Get in')
      board()
      goes('rail')
      // The lift beside it is still there for whoever wants to go down.
      to(7755)
      assert.equal(word(), 'Ride')
    },
  )

test('Only a passenger is behind the rim of a lift', async () => {
  const { lift } = await import('../../src/lands/road/vehicles/shaft.js')
  const layers = []
  const ride = lift({
    soil: 'teal',
    paint: () => layers.push('inside'),
    near: () => layers.push('rim'),
  })({})
  for (const phase of [null, 'in', 'go', 'out']) {
    layers.length = 0
    ride.trip = phase && { phase }
    ride.kind.atop(ride, {}, {}, 0)
    layers.push('hero')
    ride.kind.near(ride, {}, {}, 0)
    assert.deepEqual(layers, phase === 'go' ? ['inside', 'hero', 'rim'] : ['inside', 'rim', 'hero'])
  }
})
