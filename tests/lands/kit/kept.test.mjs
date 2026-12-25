import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { advance, newGame } from '../../../src/game/index.js'
import { loadProgress, recordEvent, saveProgress, saveUnseen } from '../../../src/game/progress.js'
import { fires } from '../../../src/lands/fires.js'
import { pack, unpack } from '../../../src/lands/kit/world/kept.js'
import { papers, papersOf } from '../../../src/lands/papers.js'
import { lands as built, landNamed, landsNear, places } from '../../../src/lands/places.js'
import { sceneGate } from '../../../src/stream/gate.js'
import { patience } from '../../../src/stream/patience.js'
import { stops } from '../../../src/lands/stops/index.js'
import { landPack, lands } from '../../../src/stream/rules.js'
import { camps } from '../../../src/trails/atlas.js'
import { open } from '../../helpers/land.mjs'
import bench from '../benches/sky.js'

const second = 120
const key = 'hermretro.world404.camp.v2'
const x = (col) => bench.at[0] + col * 16 + 8
const ground = bench.at[1] + 15 * 16
const at = (col, more = {}) => open(bench, { x: x(col), y: ground - 40, ...more })

function store(values = {}) {
  const all = new Map(Object.entries(values))
  let writes = 0
  return {
    getItem: (name) => all.get(name) ?? null,
    setItem: (name, value) => void (writes++, all.set(name, value)),
    removeItem: (name) => all.delete(name),
    country: () => JSON.parse(all.get(key)).country,
    writes: () => writes,
  }
}

/** A game begun from a save, with the bench raised in it. */
function begin(storage) {
  const g = loadProgress(storage)
  g.started = true
  const w = lands().wake(g, g.country)
  return { g, w, land: w.raise(bench) }
}
const saveWith = (country) =>
  store({
    [key]: JSON.stringify({ coins: [], carts: [], fires: [], seen: [], bells: 0, dials: [], country }),
  })

test('Many small numbers become one short text and come back', () => {
  for (const numbers of [[], [0], [5], [0, 0, 7, 1], [2 ** 30 - 1, 0], [...Array(500).keys()]])
    assert.deepEqual(unpack(pack(numbers)), numbers)
  const drawing = Uint8Array.from({ length: 4200 }, (_, i) => (i * 7) % 8)
  assert.equal(pack(drawing).length, 2102)
  assert.deepEqual(unpack(pack(drawing), 4200), [...drawing])
  assert.deepEqual(unpack(pack([1, 1]), 4), [1, 1, 0, 0])
  for (const broken of ['', 'A', '???', 'zz', null, 12, 'BA!!', { length: 3 }]) {
    assert.deepEqual(unpack(broken), [])
    assert.deepEqual(unpack(broken, 2), [0, 0])
  }
  assert.throws(() => pack([-1]))
  assert.throws(() => pack([0.5]))
})

test('A save from before the lands opens, and so does one full of nonsense', () => {
  for (const country of [
    undefined,
    null,
    7,
    [],
    'x',
    { found: 3, seen: {}, rest: 'here', kept: 'no', visits: [1] },
    { found: [1, null, 'gear:cable'], rest: { land: 'sky' }, kept: { sky: [], burrows: null } },
    { kept: { sky: { flag: 4, beats: { a: 1 } } }, visits: { sky: 'often', burrows: -2 } },
  ]) {
    const storage = saveWith(country)
    const { g, w, land } = begin(storage)
    assert.deepEqual(land.kept, { flag: '', beats: 0 })
    assert.equal(w.rest, null)
    assert.equal(w.visits('sky'), 0)
    for (let i = 0; i < 30; i++) recordEvent(g, advance(g, {}), storage)
    assert.ok(saveProgress(g, storage))
  }
  assert.ok(begin(saveWith({ found: [1, 'gear:cable'] })).w.found.has('gear:cable'))
})

test('A value of another sort than in a new game is not believed, the ones beside it are', () => {
  const { land } = begin(saveWith({ kept: { sky: { flag: 'rain', beats: 'many', gone: 1 } } }))
  assert.deepEqual(land.kept, { flag: 'rain', beats: 0 })
})

test('What a land nobody raised had kept is written back as it was', () => {
  const kept = { overflow: { grains: [3, 1], odd: { deep: true } }, sky: { flag: 'fog', beats: 2 } }
  const storage = saveWith({ kept, visits: { overflow: 4 } })
  const { g, w } = begin(storage)
  assert.equal(w.keptOf('overflow').grains[0], 3)
  assert.ok(saveProgress(g, storage))
  const { overflow, sky } = storage.country().kept
  assert.deepEqual({ overflow, sky }, kept)
  assert.equal(storage.country().visits.overflow, 4)
})

test('A land that keeps too much or something odd is told so once, and the rest is saved', (t) => {
  const warn = t.mock.method(console, 'warn', () => {})
  const greedy = { ...bench, fresh: { flag: '', beats: 0, walk: '', back: 0 } }
  const { w, land } = open(greedy, { x: x(6), y: ground - 40 })
  land.kept.walk = 'A'.repeat(2500)
  land.kept.back = () => 1
  const [first] = [w.memories(), w.memories()]
  assert.equal(warn.mock.callCount(), 2)
  assert.equal(first.kept.sky.walk.length, 2500)
  assert.ok(!('back' in first.kept.sky))
})

test('Coming back after three minutes is another visit, turning round at the door is not', () => {
  const { w, g, run } = at(3)
  run('', 5)
  assert.equal(w.visits('sky'), 1)
  const away = (seconds) => {
    lands().visit(g, { land: 'sky', x: bench.at[0] - 600, y: ground - 40 })
    for (let i = 0; i < seconds * second; i++) w.elapse(1 / second)
    lands().visit(g, { land: 'sky', x: x(3), y: ground - 40 })
    run('', 5)
  }
  away(170)
  assert.equal(w.visits('sky'), 1)
  away(181)
  assert.equal(w.visits('sky'), 2)
  run('', 200 * second)
  assert.equal(w.visits('sky'), 2, 'staying is not coming')
  assert.equal(w.visits('burrows'), 0)
})

test('Loading the game counts as coming, on the road as well', () => {
  const storage = saveWith({ visits: { sky: 2, road: 5 } })
  const { g, w } = begin(storage)
  lands().visit(g, { land: 'sky', x: x(3), y: ground - 40 })
  advance(g, {})
  assert.equal(w.visits('sky'), 3)
  assert.equal(w.visits('road'), 6)
})

test('What she did is written down when she leaves the land and when something is found', () => {
  const { g, w, land, run } = at(1)
  const storage = store()
  const step = (keys, n) => {
    for (let i = 0; i < n; i++) recordEvent(g, advance(g, keys), storage)
  }
  step({}, second)
  land.kept.flag = 'rain'
  w.found.add('sky/quiet')
  step({}, 2 * second)
  assert.deepEqual(storage.country().kept.sky, { flag: 'rain', beats: 0 })
  const before = storage.writes()
  step({}, 10 * second)
  assert.equal(storage.writes(), before, 'nothing new, nothing written')
  land.kept.flag = 'snow'
  lands().visit(g, { land: 'sky', x: bench.at[0] - 600, y: ground - 40 })
  step({}, 2 * second)
  assert.equal(storage.country().kept.sky.flag, 'snow')
  run()
})

test('A page hidden in the middle of a jump loses nothing and changes nothing', () => {
  const { g, w, land, h, run } = at(6)
  const storage = store()
  run('', second)
  run('right+jump', 12)
  assert.ok(!h.ground)
  land.kept.flag = 'wind'
  const then = [h.x, h.y, h.vx, h.vy]
  saveUnseen(g, storage)
  assert.deepEqual([h.x, h.y, h.vx, h.vy], then)
  assert.equal(storage.country().kept.sky.flag, 'wind')
  run('', second)
  assert.ok(h.ground)
  // The next visit starts at the shore, with what she knew.
  const next = begin(storage)
  assert.equal(next.land.kept.flag, 'wind')
  assert.equal(next.g.land ?? null, null)
  assert.equal(next.w.visits('sky'), w.visits('sky'))
  const untouched = store()
  saveUnseen(newGame(), untouched)
  assert.equal(untouched.writes(), 0, 'a title nobody left is no game')
})

test('Fires get their names when she rests, those of old saves at once', () => {
  const it = at(3)
  it.run('', second)
  it.run('use')
  it.run('', second)
  assert.ok(it.w.found.has('fire:sky-1'))
  const g = newGame()
  g.fires.add(camps[4].id)
  const w = lands().wake(g, {})
  const names = [...w.found].filter((name) => name.startsWith('fire:road-'))
  assert.ok(names.includes('fire:road-5') && !names.includes('fire:road-7'), names.join())
  assert.equal(fires.filter((one) => one.land === 'road').length, 14)
  for (const [i, camp] of camps.entries())
    assert.ok(Math.abs(fires.find((one) => one.name === 'fire:road-' + (i + 1)).x - camp.fire.x) < 24)
})

test('Every fire of the table stands in its land', () => {
  assert.equal(new Set(fires.map((one) => one.name)).size, fires.length)
  for (const { name, land, x, y } of fires.filter((one) => one.land !== 'road')) {
    const { left, right, top, bottom } = landNamed(land)
    assert.ok(x > left && x < right && y > top && y <= bottom, name)
  }
})

test('Every stop of the long rides lies in its land, with a name and a picture', () => {
  assert.equal(new Set(stops.map((one) => one.kept)).size, stops.length)
  for (const { net, id, land, x, y, picture } of stops) {
    assert.ok(picture, net + ' ' + id)
    if (land === 'road') continue
    const { left, right, top, bottom } = landNamed(land)
    assert.ok(x > left && x < right && y > top && y <= bottom, net + ' ' + id)
  }
})

test('Nineteen lands lie where they were agreed to, and only finished ones are fetched', () => {
  assert.equal(places.length, 19)
  const across = places.flatMap((a, i) =>
    places
      .slice(i + 1)
      .filter((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)
      .map((b) => a.id + ' ' + b.id),
  )
  // Two corners of these share a strip that neither of them fills.
  assert.deepEqual(across, ['clockwork edge'])
  const catalog = readFileSync(new URL('../../../src/stream/browser.js', import.meta.url), 'utf8')
  for (const { id, built: done, left, top, right, bottom } of places) {
    assert.equal(!!landPack(id), done, id + ' in rules.js')
    assert.equal(catalog.includes(`'../lands/${id}/index.js'`), done, id + ' in browser.js')
    const middle = [(left + right) / 2, (top + bottom) / 2]
    assert.equal(
      landsNear(...middle, 10, 10).some((one) => one.id === id),
      done,
    )
    assert.ok(landsNear(...middle, 10, 10, places).some((one) => one.id === id))
  }
  for (const { id } of built) {
    const { at: corner, rooms } = landPack(id).default
    const { left, top, right, bottom } = landNamed(id)
    assert.deepEqual(corner, [left, top])
    assert.ok(rooms.every((one) => left + one.at[0] * 640 < right && top + one.at[1] * 320 < bottom))
  }
})

test('The far end of a ride calls for the land it belongs to', () => {
  const burrows = landNamed('burrows')
  const [far] = burrows.ends.filter(([x]) => x > 5000)
  assert.ok(landsNear(...far, 500, 300).some((one) => one === burrows))
})

test('At the border she waits for a land that has not arrived, and then walks in', () => {
  const g = newGame()
  g.started = true
  const w = lands().wake(g, {})
  const { left, bottom } = landNamed('burrows')
  // A land right beside it, already here, whose floor leads straight on.
  const floor = ':'.repeat(40) + '\n'
  const beside = {
    ...bench,
    id: 'beside',
    at: [left - 640, bottom - 320],
    fresh: undefined,
    sky: undefined,
    beat: undefined,
    rooms: [{ at: [0, 0], map: floor.repeat(15) + ('#'.repeat(40) + '\n').repeat(5) }],
  }
  w.raise(beside)
  let here = false
  const packOf = (id) => (here ? landPack(id) : null)
  lands().visit(g, { land: 'beside', x: left - 60, y: bottom - 120 })
  for (let i = 0; i < 3 * second; i++) {
    lands().near(g, packOf)
    lands().explore(g, { right: true }, 1 / second)
    assert.ok(g.hero.x < left, 'she never stands in what is not there')
  }
  assert.deepEqual(
    w.missing.map((one) => one.id),
    ['burrows'],
  )
  assert.ok(g.hero.ground && left - g.hero.x < 12)
  here = true
  lands().near(g, packOf)
  assert.ok(w.lands.has('burrows') && !w.missing.length)
})

test('What did not arrive is asked for again, later each time', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const asked = patience()
  asked.add('burrows')
  asked.failed('burrows')
  t.mock.timers.tick(3900)
  assert.ok(asked.has('burrows'))
  t.mock.timers.tick(200)
  assert.ok(!asked.has('burrows'))
  asked.add('burrows')
  asked.failed('burrows')
  t.mock.timers.tick(7900)
  assert.ok(asked.has('burrows'))
  t.mock.timers.tick(200)
  assert.ok(!asked.has('burrows'))
})

test('While the picture waits, a failed land is fetched again by itself', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  const settled = () => new Promise((done) => setImmediate(done))
  const scene = { dataset: {} }
  let online = false
  let calls = 0
  let drawn = 0
  const ask = () => (calls++, online ? Promise.resolve() : Promise.reject(Error('offline')))
  const gate = sceneGate(scene, { reset() {} }, () => void drawn++, ask)
  assert.equal(gate.check({}, 640), false)
  assert.equal(scene.dataset.stream, 'loading')
  await settled()
  assert.equal(scene.dataset.stream, 'failed')
  t.mock.timers.tick(4000)
  await settled()
  assert.equal(calls, 2)
  assert.equal(scene.dataset.stream, 'failed', 'the button stays')
  online = true
  t.mock.timers.tick(8000)
  await settled()
  assert.equal(scene.dataset.stream, undefined)
  assert.equal(drawn, 3)
  // Whoever starts over is not caught up by it.
  online = false
  gate.check({}, 640)
  await settled()
  gate.clear()
  t.mock.timers.tick(60000)
  await settled()
  assert.equal(calls, 4)
  assert.equal(scene.dataset.stream, undefined)
})

test('Her book can name papers whose land is not here', () => {
  assert.equal(papers.length, new Set(papers.map((one) => one.id)).size)
  const last = { nell: 10, cal: 8, kit: 8, crayon: 8, visitors: 10 }
  for (const [book, count] of Object.entries(last))
    assert.deepEqual(
      papers
        .filter((one) => one.book === book)
        .map((one) => one.n)
        .sort((a, b) => a - b),
      Array.from({ length: count }, (_, i) => i + 1),
      book,
    )
  for (const { land } of papers) assert.ok(landNamed(land))
  const w = { found: new Set(['gear:cable', 'page:cal-7', 'page:sol-1', 'page:who']) }
  assert.deepEqual(
    papersOf(w).map((one) => [one.id, one.land, one.n]),
    [
      ['cal-7', 'overflow', 7],
      ['sol-1', 'deadair', null],
      ['who', null, null],
    ],
  )
})
