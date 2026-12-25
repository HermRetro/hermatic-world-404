// What she notices, what she can read again and what is told to whoever does not see the picture.
import assert from 'node:assert/strict'
import test from 'node:test'
import { open } from '../../helpers/land.mjs'
import bench, { country } from '../benches/interface.js'
import { lands } from '../../../src/lands/places.js'
import { noticed } from '../../../src/lands/notices.js'
import { charted, namesAt, visited } from '../../../src/lands/charted.js'
import { shelved } from '../../../src/lands/shelf.js'
import { register } from '../../../src/lands/kit/text/pages.js'
import { aloud } from '../../../src/page/aloud.js'
import { spoken } from '../../../src/lands/kit/text/front.js'
import { keep, wake } from '../../../src/lands/index.js'
import { newGame } from '../../../src/game/index.js'

const [left, top] = bench.at
const at = (col) => ({ x: left + col * 16, y: top + 240 })
const marks = (w) => [...noticed(w)].map((one) => one.sort).sort()

test('A fire she lit, a loose square and a shut door are remembered where they are', () => {
  const { w, run } = open(bench, at(8))
  run('', 30)
  assert.deepEqual(marks(w), ['left'])
  run('left', 70)
  assert.deepEqual(marks(w), ['fire', 'left'])
  run('right', 200)
  assert.deepEqual(marks(w), ['fire', 'left', 'left'])
  // It is in the save, without the land having to be there.
  const g = newGame()
  const other = wake(g, JSON.parse(JSON.stringify(keep(w))))
  assert.deepEqual(marks(other), ['fire', 'left', 'left'])
})

test('What she takes along is not left there any more', () => {
  const { w, run, thing } = open(bench, at(8))
  run('', 30)
  assert.deepEqual(marks(w), ['left'])
  thing('square-1').trusts = true
  run('', 30)
  assert.deepEqual(marks(w), [])
})

test('What stands there says itself what it is to her, and is only one thing at a time', (t) => {
  const { w, run, thing } = open(bench, at(8))
  run('', 30)
  t.mock.method(thing('square-1').kind, 'mark', () => 'stop')
  run('', 30)
  assert.deepEqual(marks(w), ['stop'])
})

test('Damaged notes in a save are left aside', () => {
  const { w } = open(bench, at(12))
  for (const key of ['left@', 'left@a,b', 'cat@1,2', '@', 'nowhere:1,1']) w.seen.add(key)
  assert.deepEqual(marks(w), [])
  assert.ok(Array.isArray(charted(w)))
})

test('Only lands she has been in are on the map, and only they have names', () => {
  const { w } = open(bench, at(12))
  const { sight } = country[0]
  lands.push(sight)
  try {
    const place = [sight.left + 20, sight.top + 20]
    assert.deepEqual(namesAt(w, ...place), [])
    assert.deepEqual(visited(w.seen), [])
    w.seen.add(sight.id + ':0,0')
    assert.deepEqual(namesAt(w, ...place), [sight.name])
    assert.deepEqual(
      charted(w).map(({ id, rooms }) => [id, rooms]),
      [[sight.id, [[0, 0]]]],
    )
  } finally {
    lands.splice(lands.indexOf(sight), 1)
  }
})

test('The shelf binds the pages of a book in their order and shows no gaps', () => {
  const { w } = open(bench, at(12))
  for (const n of [10, 2])
    register({ id: 'kit-' + n, title: 'Kit', look: 'torn', leaves: ['Leaf ' + n], of: undefined })
  register({ id: 'loose', leaves: ['Back by four, if the tide lets me.'] })
  for (const name of [
    'page:kit-10',
    'page:loose',
    'page:kit-2',
    'letter:toma',
    'letter:osa',
    'sent:osa',
  ])
    w.found.add(name)
  w.found.add('tape:lullaby')
  const items = shelved(w)
  assert.deepEqual(
    items.map(({ sort, name }) => [sort, name]),
    [
      ['book', 'Kit'],
      ['letter', 'Toma'],
      ['note', 'Back by four, if the'],
      ['tape', 'Lullaby'],
    ],
  )
  assert.deepEqual(items[0].paper.leaves, ['Leaf 2', 'Leaf 10'])
  for (const { paper } of items) {
    w.read(paper)
    assert.ok(spoken(w))
  }
})

test('A line is told once and whole, a murmur never', () => {
  const { w, run } = open(bench, at(30))
  const told = []
  const voice = aloud({
    set textContent(text) {
      if (text) told.push(text)
    },
  })
  const hear = (ticks) => {
    for (let i = 0; i < ticks; i++) {
      run()
      voice.tell(w, spoken)
    }
  }
  w.say(['One thing.', 'And another.'])
  hear(1500)
  assert.deepEqual(told, ['One thing. And another.'])
  w.say('Nobody asked me.', null, { murmur: true })
  hear(60)
  assert.equal(told.length, 1)
  w.line = null
  w.read({ leaves: ['First', 'Second'] })
  hear(5)
  run('right')
  hear(5)
  run('left')
  hear(5)
  assert.deepEqual(told.slice(1), ['Leaf 1.  First', 'Leaf 2.  Second', 'Leaf 1.  First'])
})

test('A sign she passes again and again is told once', () => {
  const { w, run } = open(bench, at(6))
  const told = []
  const voice = aloud({
    set textContent(text) {
      if (text) told.push(text)
    },
  })
  for (const way of ['right', 'left', 'right', 'left'])
    for (let i = 0; i < 90; i++) {
      run(way)
      voice.tell(w, spoken)
    }
  assert.deepEqual(told, ['Mind the step'])
})
