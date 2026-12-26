import assert from 'node:assert/strict'
import test from 'node:test'
import { advance } from '../../src/game/index.js'
import { journey as voyage } from '../../src/frontier/journey.js'
import {
  loadProgress,
  noticeOf,
  noticeSeen,
  recordEvent,
  saveProgress,
  saveUnseen,
  startOver,
} from '../../src/game/progress.js'
import { camps, start } from '../../src/trails/atlas.js'
import { lands } from '../../src/stream/rules.js'
import bench from '../lands/benches/sky.js'

const key = 'hermretro.world404.camp.v2'
const [west, east] = camps.filter((camp) => camp !== start)
const second = 120
const unsaved = 'Could not save. Keep this tab open.'

function store(first) {
  const all = new Map(first ? [[key, first]] : [])
  const it = {
    full: false,
    tries: 0,
    getItem: (name) => all.get(name) ?? null,
    setItem(name, value) {
      it.tries++
      if (it.full) throw Error('QuotaExceededError')
      all.set(name, value)
    },
    removeItem: (name) => all.delete(name),
    names: () => [...all.keys()],
    text: () => all.get(key),
    data: () => JSON.parse(all.get(key)),
    has: (name) => JSON.parse(all.get(key)).country.found.includes(name),
  }
  return it
}

/** A page that opens the game: the lands are there, and one of them keeps values. */
function page(storage) {
  const g = loadProgress(storage)
  g.started = true
  const w = lands().wake(g, g.country)
  const land = w.raise(bench)
  const play = (seconds) => {
    for (let i = 0; i < seconds * second; i++) recordEvent(g, advance(g, {}), storage)
  }
  return { g, w, land, play }
}

/** The text of a save in which something of everything is kept. */
function rich(change = (data) => data) {
  const storage = store()
  const { g, w, land } = page(storage)
  w.found.add('gear:cable').add('home:marsh-1')
  land.kept.flag = 'rain'
  g.fires.add(west.id)
  g.carts.add(0).add(1).add(2)
  g.discoveries.add('cellar')
  g.restored = true
  assert.ok(saveProgress(g, storage))
  return JSON.stringify(change(storage.data()))
}

test('What was found in one tab stays when another one is put in the background', () => {
  const storage = store()
  const [a, b] = [page(storage), page(storage)]
  a.w.found.add('gear:cable')
  a.land.kept.flag = 'rain'
  a.w.rest = { land: 'sky', x: 1, y: 2 }
  recordEvent(a.g, 'gear', storage)
  b.w.found.add('square:marsh-1')
  b.land.kept.beats = 3
  saveUnseen(b.g, storage)
  assert.ok(storage.has('gear:cable') && storage.has('square:marsh-1'))
  const { kept, rest } = storage.data().country
  assert.deepEqual(kept.sky, { flag: 'rain', beats: 3 })
  assert.equal(rest.land, 'sky')
  // A value that is again what it was in the beginning is news like any other.
  a.land.kept.flag = ''
  saveUnseen(a.g, storage)
  assert.deepEqual(storage.data().country.kept.sky, { flag: '', beats: 3 })
})

test('What she gave away in one tab does not come back out of the other', () => {
  const first = page(store())
  first.w.found.add('with:marsh-1').add('cable:a|b')
  const storage = store()
  saveProgress(first.g, storage)
  const [a, b] = [page(storage), page(storage)]
  a.w.found.delete('with:marsh-1')
  a.w.found.add('home:marsh-1')
  recordEvent(a.g, 'square', storage)
  saveUnseen(b.g, storage)
  assert.equal(storage.has('with:marsh-1'), false)
  assert.ok(storage.has('home:marsh-1') && storage.has('cable:a|b'))
})

test('Campfires of two tabs add up, and visits are counted once', () => {
  const storage = store()
  const [a, b] = [page(storage), page(storage)]
  a.g.fires.add(west.id)
  a.g.bells = 1
  a.w.recount({ sky: 2, road: 1 })
  assert.ok(saveProgress(a.g, storage))
  b.g.fires.add(east.id)
  b.g.bells = 2
  b.w.recount({ sky: 1, road: 1 })
  assert.ok(saveProgress(b.g, storage))
  assert.ok(saveProgress(b.g, storage))
  const g = loadProgress(storage)
  assert.deepEqual([g.fires.size, g.bells], [3, 3])
  assert.equal(storage.data().country.visits.sky, 3)
})

test('Two voyages become one, with every star and every repair of both', () => {
  const storage = store()
  const embark = () => {
    const it = page(storage)
    it.g.journey = voyage()
    return it
  }
  const solve = (g, id, moves) => [...moves].forEach((i) => g.journey.puzzles.act(id, Number(i)))
  const [a, b] = [embark(), embark()]
  a.g.journey.tales.act('shore', 'gather')
  solve(a.g, 'shore', '001112')
  a.g.journey.tales.act('shore', 'repair')
  assert.ok(saveProgress(a.g, storage))
  // The same bell, still in her pocket, and something else.
  b.g.journey.tales.act('shore', 'gather')
  b.g.journey.tales.act('basin', 'gather')
  solve(b.g, 'glass', '221000')
  assert.ok(saveProgress(b.g, storage))
  const { journey } = loadProgress(storage)
  assert.ok(journey.puzzles.solved('shore') && journey.puzzles.solved('glass'))
  assert.ok(journey.tales.state('shore').restored)
  assert.ok(journey.tales.state('basin').gathered)
})

test('One damaged field costs nothing but itself', () => {
  const text = rich()
  const damaged = [undefined, null, 7, 'x', {}, [null, 7, {}]]
  for (const field of Object.keys(JSON.parse(text)))
    for (const bad of damaged) {
      const storage = store(rich((data) => ({ ...data, [field]: bad })))
      const { g, w, land } = page(storage)
      const what = field + ' ' + JSON.stringify(bad)
      if (field !== 'country') {
        assert.ok(w.found.has('gear:cable'), what)
        assert.equal(land.kept.flag, 'rain', what)
      }
      if (field !== 'fires') assert.ok(g.fires.has(west.id), what)
      if (field !== 'carts') assert.equal(g.carts.size, 3, what)
      assert.ok(g.fires.size > 0 && g.seen.size > 0, what)
      saveUnseen(g, storage)
      assert.ok(field === 'country' || storage.has('gear:cable'), what)
      assert.ok(saveProgress(g, storage), what)
    }
})

test('A save nobody can read is put aside before another takes its place', () => {
  const broken = rich().slice(0, -20)
  for (const text of [broken, 'null', '[1]']) {
    const storage = store(text)
    const { g } = page(storage)
    assert.deepEqual(storage.names(), [key], 'reading writes nothing')
    saveUnseen(g, storage)
    assert.equal(storage.getItem(key + '.unreadable'), text)
    assert.ok(storage.data().country)
    assert.ok(saveProgress(g, storage))
    assert.equal(storage.getItem(key + '.unreadable'), text)
  }
  // Where there is no room for it, nothing is written over it either.
  const storage = store(broken)
  storage.full = true
  assert.equal(saveProgress(page(storage).g, storage), false)
  assert.equal(storage.text(), broken)
})

test('A save that is broken while she plays is written anew with all she has', () => {
  for (const spoil of [(storage) => storage.setItem(key, '{'), (storage) => storage.removeItem(key)]) {
    const storage = store(rich())
    const { g, w } = page(storage)
    spoil(storage)
    w.found.add('gear:umbrella')
    recordEvent(g, 'gear', storage)
    assert.ok(storage.has('gear:cable') && storage.has('gear:umbrella'))
    assert.equal(loadProgress(storage).fires.has(west.id), true)
  }
})

test('She is told once when nothing can be saved, and it is saved as soon as there is room', () => {
  const storage = store()
  const { g, w, play } = page(storage)
  play(1)
  storage.full = true
  w.found.add('gear:cable')
  recordEvent(g, 'gear', storage)
  assert.equal(noticeOf(g), unsaved)
  play(5)
  assert.equal(noticeOf(g), unsaved, 'it waits until she has seen it')
  noticeSeen(g, 4)
  storage.tries = 0
  play(25)
  assert.equal(storage.tries, 2, 'at a calm pace')
  assert.notEqual(noticeOf(g), unsaved, 'told once')
  storage.full = false
  play(11)
  assert.ok(storage.has('gear:cable'))
  storage.tries = 0
  play(12)
  assert.equal(storage.tries, 0)
  storage.full = true
  recordEvent(g, 'gear', storage)
  assert.equal(noticeOf(g), unsaved, 'and again the next time')
})

test('On the voyage the warning does not take the place of every answer', () => {
  const storage = store()
  const { g } = page(storage)
  g.away = true
  g.journey = {}
  storage.full = true
  recordEvent(g, 'repair', storage)
  assert.equal(noticeOf(g), unsaved)
  noticeSeen(g, 4)
  recordEvent(g, 'gather', storage)
  assert.notEqual(noticeOf(g), unsaved)
  recordEvent(g, 'camp', storage)
  assert.equal(noticeOf(g), unsaved)
})

test('What a campfire could not save is saved with the next thing that can be', () => {
  const storage = store()
  const { g, w, play } = page(storage)
  play(1)
  storage.full = true
  g.carts.add(1)
  g.notice = 'Checkpoint'
  g.duration = 1.7
  for (const time of ['first', 'second']) {
    recordEvent(g, 'camp', storage)
    assert.equal(noticeOf(g), unsaved, time)
    noticeSeen(g, 4)
  }
  storage.full = false
  w.found.add('gear:cable')
  recordEvent(g, 'gear', storage)
  assert.ok(storage.has('gear:cable') && loadProgress(storage).carts.has(1))
  // Nothing new has to happen for it either.
  storage.full = true
  g.carts.add(2)
  recordEvent(g, 'camp', storage)
  storage.full = false
  play(11)
  assert.ok(loadProgress(storage).carts.has(2))
  recordEvent(g, 'camp', storage)
  assert.notEqual(noticeOf(g), unsaved)
})

test('A name that takes the place of another is news as well', () => {
  const storage = store()
  const { w, play } = page(storage)
  w.found.add('recorded:bell')
  play(3)
  w.found.delete('recorded:bell')
  w.found.add('recorded:howl')
  play(3)
  assert.ok(storage.has('recorded:howl') && !storage.has('recorded:bell'))
})

test('An older page leaves alone what a newer one has written', () => {
  const storage = store(
    rich((data) => {
      const { country } = data
      country.letters = { toma: 1 }
      country.kept = { later: { n: 1 }, sky: { flag: 'rain', beats: [4, 4], floods: 5 } }
      data.discoveries.push('a-new-place')
      return { ...data, coins: ['new:1'], weather: [1] }
    }),
  )
  const { g, land, play } = page(storage)
  assert.deepEqual(land.kept, { flag: 'rain', beats: 0 })
  land.kept.flag = 'fog'
  play(2)
  saveUnseen(g, storage)
  assert.ok(saveProgress(g, storage))
  const { country, coins, discoveries, weather } = storage.data()
  assert.equal(country.letters.toma, 1)
  assert.equal(country.kept.later.n, 1)
  assert.deepEqual(country.kept.sky, { flag: 'fog', beats: [4, 4], floods: 5 })
  assert.ok(coins.includes('new:1') && discoveries.includes('a-new-place') && weather)
  land.kept.beats = 1
  saveUnseen(g, storage)
  assert.equal(storage.data().country.kept.sky.beats, 1)
})

test('A new game stays new, whatever another tab still has of the old one', () => {
  const storage = store(rich())
  const [a, b] = [page(storage), page(storage)]
  const next = startOver(a.g, storage)
  assert.equal(next.carts.size, 0)
  b.w.found.add('gear:umbrella')
  recordEvent(b.g, 'gear', storage)
  assert.equal(noticeOf(b.g), unsaved)
  const { g, w } = page(storage)
  assert.equal(w.found.has('gear:cable') || w.found.has('gear:umbrella'), false)
  assert.equal(g.round, 1)
  w.found.add('gear:handheld')
  assert.ok(saveProgress(g, storage))
  assert.ok(storage.has('gear:handheld'))
})
