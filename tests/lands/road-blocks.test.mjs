import assert from 'node:assert/strict'
import test from 'node:test'
import { playtest } from '../helpers/playtest.mjs'
import { open } from '../helpers/land.mjs'
import { action, newGame } from '../../src/game/index.js'
import { loadProgress, saveProgress } from '../../src/game/progress.js'
import { byKey, floorAt, mainTrail } from '../../src/trails/atlas.js'
import { fires } from '../../src/lands/fires.js'
import { noticed } from '../../src/lands/notices.js'
import { allOpen, begin } from '../../src/lands/road/blocks/began.js'
import { places, rides } from '../../src/lands/road/blocks/places.js'
import { thread } from '../../src/lands/road/blocks/thread.js'
import { entrances } from '../../src/interiors/places.js'
import { lands } from '../../src/stream/rules.js'

const ids = Object.keys(places)
const fireAt = (x) => fires.find((one) => one.land === 'road' && one.x === x).name

function road(x, more = {}) {
  const game = open('road', { x, y: floorAt(x) - 6, ...more })
  const { h, w, run } = game
  w.reduced = !!more.reduced
  game.g.world.reduced = !!more.reduced
  run('', 10)
  const it = (id) => w.lands.get('road').things.find((one) => one.name === id)
  /** Walks there with real keys, and says whether she got there. */
  const to = (goal, ticks = 900) => {
    const way = h.x < goal ? 'right' : 'left'
    const there = run(way, ticks, () => (way === 'right' ? h.x >= goal : h.x <= goal))
    run('', 12)
    return there
  }
  const use = (ticks = 1) => {
    run('use', 2)
    run('', ticks)
  }
  return { ...game, it, to, use }
}

test('The thread continues along the ground at every doorway on a detour', () => {
  const crossed = []
  for (const id of ids) {
    const [a, b] = places[id].round
    for (const { outside: x, trail } of entrances) {
      if (trail || x <= Math.min(a, b) || x >= Math.max(a, b)) continue
      const cord = thread(id)
      const sill = new Set()
      cord.kind.atop(
        { ...cord, wound: 0 },
        {
          d(_, u, v) {
            if (Math.abs(u - x) > 14) return
            assert.ok(v >= Math.round(floorAt(u)), id + ' blocks the door at ' + x)
            sill.add(u)
          },
        },
      )
      assert.equal(sill.size, 29)
      crossed.push(x)
    }
  }
  assert.deepEqual(crossed, [-1796, -1100, 5060])
})

test('At night the grove can always be entered and the tether is a separate action',()=>{
  const her=road(-1375)
  her.w.sky.setHour(22)
  her.run('', 12)
  assert.equal(action(her.g),'Enter')
  assert.equal(her.w.target(her.h),null)
  her.to(-1297)
  assert.equal(action(her.g),'Untie')
  her.to(-1258)
  assert.equal(action(her.g),'Untie')
  her.to(-1375)
  her.use()
  assert.equal(her.g.room?.place.id,'nature:glade')
})

test('There are two separate weights before the icefall and neither returns after the crash',()=>{
  for (const [at,name] of [[8392,'ice-sack-1'],[8416,'ice-sack-2']]){
    const her=road(at)
    assert.equal(her.w.target(her.h)?.it.name,name)
    her.use()
    assert.equal(her.w.carried?.name,name)
    const later=road(at,{found:['road/ice']})
    assert.ok(!later.w.here(later.it(name)))
    assert.notEqual(action(later.g),'Lift')
  }
})

// Which side one can open it from: east of the lake it is the east, west of it the west.
const farSide = ({ far }) => (far > 0 ? 1 : -1)
const beside = ({ left, right }, side, away = 30) => (side > 0 ? right + away : left - away)

/** What opens each of them, as whoever stands on its far side does it. */
const acts = {
  rocks({ to, run }) {
    to(places.rocks.right + 8)
    run('left', 150)
  },
  toll({ to, use }) {
    to(2428)
    use()
  },
  curtain({ it, to, run, use }) {
    const whole = it('curtain')
    run('', 400, () => whole.count > 0)
    run('', 700, () => whole.hummed > 0 && whole.asks === 1)
    to(it('curtain-middle').x)
    run(
      '',
      1600,
      () => whole.asks === 1 && it('curtain').next - it('curtain').hummed > 0 && whole.count > 1,
    )
    use()
  },
  thorns({ to, use }) {
    to(5489)
    use()
  },
  snow({ to, use }) {
    to(7095)
    use(20)
    to(6884)
    use()
  },
  ice({ to, use, w }) {
    for (const id of [1, 2]) {
      to(id === 1 ? 8397 : 8416)
      use(20)
      assert.equal(w.carried?.what, 'sandbag')
      to(8340)
      use(20)
      assert.equal(w.carried, null)
    }
    to(8328)
    use(100)
  },
  brambles({ to, use }) {
    to(-1290)
    use()
  },
  sequoia({ to, use }) {
    to(-2024)
    for (let i = 0; i < 5; i++) use(60)
  },
}
const found = [fireAt(7095)]

for (const id of ids)
  test(`${id}: shut from both sides, opened from the far one, and open for good`, () => {
    const place = places[id]
    const side = farSide(place)
    // From the side of the lake nothing she can do gets her through, jumping included.
    const near = road(beside(place, -side, 60), { found })
    assert.ok(!near.to(beside(place, side), 300), 'walked through')
    for (let i = 0; i < 6; i++) near.run(side > 0 ? 'right+jump' : 'left+jump', 80)
    near.run(side > 0 ? 'right+down' : 'left+down', 200)
    assert.ok(side > 0 ? near.h.x < place.left - 4 : near.h.x > place.right + 4, 'got in at ' + near.h.x)
    near.run('use', 2)
    near.run('', 120)
    assert.equal(near.it(id).since, null)
    assert.ok(!near.w.found.has('road/' + id))

    const far = road(beside(place, side, 40), { found })
    assert.ok(!far.to(beside(place, -side), 300))
    far.to(beside(place, side, 60))
    acts[id](far)
    assert.ok(far.it(id).since !== null, 'nothing happened')
    far.run('', 1500, () => far.it(id).since === Infinity)
    assert.ok(far.w.found.has('road/' + id))
    assert.ok(far.to(beside(place, -side, 60)), 'still in the way at ' + far.h.x)
    assert.ok(far.to(beside(place, side, 60)), 'no way back at ' + far.h.x)

    // Loaded again it is open from the first step.
    const again = road(beside(place, -side, 60), { found: [...far.w.found] })
    assert.ok(again.to(beside(place, side, 60)))
  })

test('Every one of them opens as well when nothing may move', () => {
  for (const id of ids) {
    const game = road(beside(places[id], farSide(places[id]), 60), { found, reduced: true })
    acts[id](game)
    game.run('', 1500, () => game.it(id).since === Infinity)
    assert.ok(game.w.found.has('road/' + id), id)
  }
})

test('Through the gap at its foot a loose square gets from side to side, and nothing gets over it', () => {
  for (const id of ids) {
    const { left, right } = places[id]
    const { w, it } = road(beside(places[id], farSide(places[id])))
    const list = w.boxesOf(it(id))
    const under = (from, to) => list.filter((box) => box.left < to && box.right > from)
    for (let x = left - 8; x <= right + 8; x++) {
      let lies = Infinity
      for (let u = x - 8; u <= x + 8; u++) lies = Math.min(lies, Math.round(floorAt(u)))
      for (const { bottom, top } of under(x - 8, x + 8)) {
        assert.ok(lies - bottom >= 16, id + ' leaves too little at ' + x)
        assert.ok(Math.round(floorAt(x)) - top >= 100, id + ' is too low at ' + x)
      }
      if (x > left && x < right) assert.ok(under(x, x + 1).length, id + ' has a hole at ' + x)
    }
  }
})

test('A wrong answer costs nothing', () => {
  // The curtain only rings, the sledge only knocks, the handle only twangs, and all are still there.
  const curtain = road(4062)
  curtain.run('', 700, () => curtain.it('curtain').count > 0 && curtain.it('curtain').asks !== 2)
  curtain.use(30)
  assert.ok(curtain.it('curtain-short').struck > 0)
  assert.equal(curtain.it('curtain').since, null)

  const ice = road(8328)
  const sledge = ice.it('ice-sledge')
  ice.use()
  let lowest = Infinity
  ice.run('', 600, () => ((lowest = Math.min(lowest, sledge.x)), sledge.run === null))
  assert.ok(lowest < 8275 && lowest > places.ice.right + 20)
  assert.equal(sledge.x, 8330)
  assert.equal(ice.it('ice').since, null)
  // One sack is not enough, and stays on it.
  ice.to(8397)
  ice.use(20)
  ice.to(8340)
  ice.use(20)
  ice.to(8328)
  ice.use(400)
  assert.equal(sledge.sacks, 1)
  assert.equal(ice.it('ice').cracked, 1)
  assert.equal(ice.it('ice').since, null)

  const saw = road(places.sequoia.right + 16)
  assert.equal(action(saw.g), 'Pull')
  saw.use(5)
  assert.ok(saw.it('sequoia').rings > 0)
  assert.equal(saw.land.state.startled.dir,1)
  assert.equal(saw.it('sequoia').since, null)
  saw.to(-1796)
  assert.equal(action(saw.g), 'Enter')
  saw.use()
  assert.equal(saw.g.room.place.id, 'pines')

  const rocks = road(places.rocks.right + 40)
  rocks.to(places.rocks.right + 8)
  rocks.run('left', 60)
  rocks.run('', 200)
  assert.equal(rocks.it('rocks').since, null)
})

test('The toll gate believes the sign again and again, and never keeps her', () => {
  const { h, it, to, use, run } = road(2428, { found: ['road/toll'] })
  to(2470)
  to(2428)
  use()
  assert.ok(to(2470))
  run('', 100)
  assert.equal(it('toll').lowered, 1)
  assert.ok(to(2330, 1200), 'stands before it at ' + h.x)
  // On its western side it stays as it is, whatever the sign says.
  run('', 300)
  assert.ok(to(2480))
})

test('Before the mouth of the sled E is for the saw, until the tree is open', () => {
  for (const x of [-2048, -2035, -2020]) {
    const { g, run } = road(x)
    assert.equal(action(g), 'Pull', String(x))
    // Down still means the way down.
    run('down', 2)
    assert.equal(g.wild.awake.find((it) => it.name === 'sequoia').loose, false)
  }
  assert.notEqual(action(road(-2035, { found: allOpen }).g), 'Pull')
})

test('Fire makes the thorns draw back, and lets nobody through', () => {
  const { h, w, it, run } = road(5370, { found })
  w.gear.tools.stick.take(12)
  run('right', 200)
  assert.equal(it('thorns').shy, 1)
  assert.ok(h.x < places.thorns.left)
})

test('The goat eats the thorns, then the note, and later the next note', () => {
  const { g, w, it, use, run } = road(-1290)
  assert.equal(action(g), 'Untie')
  use()
  run('', 3000, () => it('brambles-goat').does === 'nothing')
  const land = w.lands.get('road')
  assert.equal(land.state.note, false)
  assert.equal(land.kept.goat, 1)
  const later = road(-1290, { found: [...w.found], kept: { goat: 1 } })
  assert.equal(later.it('brambles-goat').land.state.note, true)
  later.run('', 6000, () => later.w.lands.get('road').kept.goat === 2)
  assert.equal(later.w.lands.get('road').kept.goat, 2)
})

test('A block she has seen is a bar on her map until it is open', () => {
  const { w, to, run } = road(5489)
  run('', 60)
  const bars = () => [...noticed(w)].filter(({ sort }) => sort === 'bar').map(({ x }) => x)
  assert.deepEqual(bars(), [5430])
  run('use', 2)
  run('', 400)
  assert.deepEqual(bars(), [])
  assert.ok(to(5350))
})

test('What an old game had come past is open for it, and nothing else', () => {
  const past = (key) => {
    const names = new Set()
    begin(names, [key])
    return names
  }
  const column = (n) => 'main:' + n
  for (const [id, { far }] of Object.entries(places)) {
    assert.ok(byKey.has(column(far)), id)
    const before = far > 0 ? far - 1 : far + 1
    assert.ok(past(column(far)).has('road/' + id), id)
    assert.ok(!past(column(before)).has('road/' + id), id)
    // What she had seen there was behind it.
    const { x } = byKey.get(column(far))
    assert.ok(far > 0 ? x > places[id].right - 40 : x < places[id].left + 40, id + ' ' + x)
  }
  for (const [name, far] of Object.entries(rides)) {
    assert.ok(past(column(far)).has('on:road/' + name))
    assert.ok(!past(column(far > 0 ? far - 1 : far + 1)).has('on:road/' + name))
  }
  const all = new Set()
  begin(all, [mainTrail[0].key, mainTrail.at(-1).key])
  assert.deepEqual([...all].sort(), [...allOpen].sort())
  // Side trails prove nothing, for they go round.
  assert.deepEqual([...past('root-hollow:3')], ['road/began'])
})

test('An old save is opened once, and a new game begins with everything shut', () => {
  const g = newGame()
  const w = lands().wake(g)
  assert.ok(w.found.has('road/began'))
  assert.ok(ids.every((id) => !w.found.has('road/' + id)))
  for (const key of ['main:22', 'main:-12']) g.seen.add(byKey.get(key).id)
  const storage = new Map()
  const local = {
    setItem: (key, value) => storage.set(key, value),
    getItem: (key) => storage.get(key) ?? null,
  }
  const opened = () => {
    const next = loadProgress(local)
    const { found } = lands().wake(next, next.country)
    return ids.filter((id) => found.has('road/' + id))
  }
  assert.ok(saveProgress(g, local))
  // She has been behind them by the side trails, and in a game that knows of the blocks that opens nothing.
  assert.deepEqual(opened(), [])
  for (const [key, text] of storage) storage.set(key, text.replace('"road/began"', '"road/other"'))
  assert.deepEqual(opened().sort(), ['brambles', 'rocks', 'toll'])
})

// ---- round them

// Every way round: up or down at a mouth, along a side trail, and back onto the road beyond. The barrel does
// not lie under its own mouth.
const rounds = {
  rocks: [1375, 1595, 1265],
  toll: [2145, 3025],
  curtain: [3575, 4455],
  thorns: [4675, 5555],
  snow: [6435, 7205],
  ice: [7755, 8635],
  brambles: [-825, -1485],
  sequoia: [-1595, -2365],
}
const ends = [mainTrail[0].x, mainTrail.at(-1).x]

/** Somebody who only walks and rides. She presses E at a mouth and waits until she is set down again. */
function stroller(found) {
  const game = road(78, { found })
  const { g, h, run, to } = game
  let farthest = 0
  const before = { x: h.x, y: h.y }
  const watch = () => {
    farthest = Math.max(farthest, Math.hypot(h.x - before.x, h.y - before.y))
    Object.assign(before, { x: h.x, y: h.y })
    return false
  }
  const walk = (x) => {
    assert.ok(to(x, 600 + Math.abs(x - h.x)), 'stands at ' + h.x + ' on the way to ' + x + ' ' + g.trail)
  }
  const ride = () => {
    const from = g.trail
    const { x } = h
    // What is at its other end has to be called first.
    for (let i = 0; i < 4 && !h.ride && !h.climbing; i++) {
      run('use', 2)
      run('', 1500, () => h.ride || h.climbing)
    }
    Object.assign(before, { x: h.x, y: h.y })
    assert.ok(h.ride || h.climbing, 'nothing takes her at ' + x + ' ' + from)
    run('', 9000, () => (watch(), !h.ride && !h.climbing && h.ground))
    assert.ok(!h.ride && !h.climbing, 'still under way from ' + x)
    run('', 60)
    assert.notEqual(g.trail, from, 'is back where she got on, at ' + x)
  }
  /** Round one of them, from whichever side she is on. */
  const round = (id, way) => {
    const [near, far, inside = far] = rounds[id]
    const there = way > 0 === near < far
    const [a, b] = there ? [near, far] : [far, near]
    walk(a)
    ride()
    walk(there ? inside : near)
    ride()
    assert.equal(g.trail, '')
    assert.ok(Math.abs(h.x - b) < 60, id + ' lets her out at ' + h.x)
  }
  return { ...game, walk, round, farthest: () => farthest }
}

playtest('With everything shut she walks and rides through the whole road, both ways', () => {
  const { g, w, walk, round, farthest } = stroller()
  const east = ids.filter((id) => places[id].far > 0)
  const west = ids.filter((id) => places[id].far < 0)
  for (const id of east) round(id, 1)
  walk(ends[1])
  for (const id of east.toReversed()) round(id, -1)
  for (const id of west.toSorted((a, b) => places[b].left - places[a].left)) round(id, -1)
  walk(ends[0])
  for (const id of west.toSorted((a, b) => places[a].left - places[b].left)) round(id, 1)
  walk(78)
  assert.equal(g.trail, '')
  assert.deepEqual(
    ids.filter((id) => w.found.has('road/' + id)),
    [],
  )
  assert.ok(farthest() < 24, 'put down somewhere else, ' + farthest() + ' px away')
})

playtest(
  'With everything open she walks the whole road both ways, including formerly blocked stretches',
  () => {
    const { g, walk } = stroller(allOpen)
    walk(ends[1])
    walk(ends[0])
    walk(78)
    for (const p of mainTrail) assert.ok(g.seen.has(p.id), p.key)
  },
)
