// What she notices, what she can read again and what is told to whoever does not see the picture.
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import test from 'node:test'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { lineOf, treeOf } from '../../../tools/lands/faults/code.mjs'
import { open } from '../../helpers/land.mjs'
import bench, { country } from '../benches/interface.js'
import { lands } from '../../../src/lands/places.js'
import { noticed } from '../../../src/lands/notices.js'
import { charted, namesAt, visited } from '../../../src/lands/charted.js'
import { reads, shelved } from '../../../src/lands/shelf.js'
import * as texts from '../../../src/lands/books/texts.js'
import { journal, paperOf, register } from '../../../src/lands/kit/text/pages.js'
import '../../../src/lands/books/index.js'
import { aloud } from '../../../src/page/aloud.js'
import { spoken } from '../../../src/lands/kit/text/front.js'
import { keep, wake } from '../../../src/lands/index.js'
import { keyhole, lensRing, rings } from '../../../src/lands/kit/parts/instruments/index.js'
import { flagpole, moleStop, platform } from '../../../src/lands/kit/parts/travel/index.js'
import { hole } from '../../../src/lands/kit/parts/squares/hole.js'
import { newGame } from '../../../src/game/index.js'
import { landPack } from '../../../src/stream/rules.js'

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

test('Every stop, keyhole, ring and hole for a square says what it is on the map', () => {
  const { w } = open(bench, at(12))
  const [land] = w.lands.values()
  const said = (thing) => {
    const it = w.add(land, { ...thing, x: left + 200, y: top + 240 })
    return it.kind.mark(it, w)
  }
  for (const stop of [moleStop, flagpole, platform])
    assert.equal(stop({ stop: 'x' }).kind.mark(), 'stop')
  assert.equal(said(keyhole({ id: 'k' })), 'left')
  assert.equal(said(keyhole({ id: 'k2', keep: true })), 'left')
  assert.equal(said(lensRing({ id: 'l' })), 'left')
  assert.equal(said(rings({ id: 'r' })), 'left')
  assert.equal(said(hole({ id: 'h' })), 'left')
  w.found.add('item:key')
  assert.equal(said(keyhole({ id: 'k3' })), null, 'one that runs down is only a device to her now')
  assert.equal(said(keyhole({ id: 'k4', keep: true })), 'left')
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
    // The room has a name of its own as soon as somebody has built it.
    const { rooms } = landPack(sight.id).default
    const name = rooms.find(({ at: [i, j] }) => !i && !j)?.name
    assert.deepEqual(namesAt(w, ...place), [sight.name, name].filter(Boolean))
    assert.deepEqual(
      charted(w).map(({ id, rooms }) => [id, rooms]),
      [[sight.id, [[0, 0]]]],
    )
  } finally {
    lands.splice(lands.indexOf(sight), 1)
  }
})

test('A page of a book that somebody goes on writing on shows what stands there by now', () => {
  const { w } = open(bench, at(12))
  const longer = (world) =>
    world.found.has('came-back') ? ['One name.', 'A second name.'] : ['One name.']
  const log = journal('guests', { title: 'Guests', pages: { a: longer, b: 'Tea at four.' } })
  const read = () => {
    w.read(log.a)
    return w.paper.leaves.map((leaf) => leaf.text)
  }
  w.found.add('page:guests-a').add('page:guests-b')
  const bound = () => shelved(w).find(({ name }) => name === 'Guests').paper
  const texts = () => {
    w.read(bound())
    return w.paper.leaves.map((leaf) => leaf.text)
  }
  assert.deepEqual(read(), ['One name.'])
  assert.deepEqual(texts(), ['One name.', 'Tea at four.'])
  w.found.add('came-back')
  assert.deepEqual(read(), ['One name.', 'A second name.'])
  assert.deepEqual(texts(), ['One name.', 'A second name.', 'Tea at four.'])
})

test('The shelf binds the pages of a book in their order and shows no gaps', () => {
  const { w } = open(bench, at(12))
  journal('daybook', { title: 'Day Book', look: 'torn', pages: { a: 'Fire: lit.', b: 'Fire: out.' } })
  register({ id: 'loose', leaves: ['Back by four, if the tide lets me.'] })
  const mine = ['page:kit-8', 'page:loose', 'page:daybook-b', 'page:kit-2', 'page:nell-3', 'letter:toma']
  for (const name of [...mine, 'letter:osa', 'sent:osa', 'letter:calwyn', 'tape:lullaby'])
    w.found.add(name)
  const items = shelved(w)
  assert.deepEqual(
    items.map(({ sort, name }) => [sort, name]),
    [
      ['book', "Nell's Mending Ledger"],
      ['book', "Kit's Repairs"],
      ['book', 'Day Book'],
      ['letter', 'Toma'],
      ['letter', 'Cal and Wyn'],
      ['note', 'Back by four, if the'],
      ['tape', 'Lullaby'],
    ],
  )
  const [, kit] = items
  assert.deepEqual(
    kit.paper.leaves.map((leaf) => leaf.text),
    [2, 8].map((n) => texts.kit[n].text),
  )
  for (const { paper } of items) {
    w.read(paper)
    assert.ok(spoken(w))
  }
})

test('A name with nothing after the colon leaves no gap on the shelf and does no harm', () => {
  const { w } = open(bench, at(12))
  for (const name of ['letter:', 'tape:', 'page:', 'letter:toma']) w.found.add(name)
  assert.deepEqual(
    shelved(w).map(({ name }) => name),
    ['Toma'],
  )
})

test('A letter for somebody else stays shut on her shelf, whatever is known of its words', () => {
  const { w } = open(bench, at(12))
  w.found.add('letter:toma')
  const [letter] = shelved(w)
  w.read(letter.paper)
  assert.equal(spoken(w), 'A drawing. A sealed envelope for Toma.')
  w.found.add('sent:toma')
  assert.equal(shelved(w).length, 0)
})

test('With all its pages found every book is whole', () => {
  const { w } = open(bench, at(12))
  const last = { nell: 10, cal: 8, kit: 8, crayon: 8, visitors: 10 }
  for (const [book, count] of Object.entries(last))
    for (let n = 1; n <= count; n++) w.found.add('page:' + book + '-' + n)
  assert.deepEqual(
    shelved(w).map(({ id, paper }) => [id, paper.leaves.length]),
    Object.entries(last),
  )
  assert.deepEqual(reads(w), ['books'])
})

test('The leaf of Same Hill tells of the two round marks as well once somebody has laid them on it', () => {
  const { w } = open(bench, at(12))
  w.found.add('page:visitors-6')
  const told = () => {
    w.read(paperOf('visitors-6'))
    return spoken(w)
  }
  assert.doesNotMatch(told(), /headphones/)
  w.found.add('on:samehill/kept')
  assert.match(told(), /two round marks from headphones/)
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
  assert.deepEqual(told.slice(1), ['Side 1 of 2. First', 'Side 2 of 2. Second', 'Side 1 of 2. First'])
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

test('Every word of the interface stands in words.js, where the writer finds it', () => {
  const root = new URL('../../../src/lands/', import.meta.url)
  const files = readdirSync(new URL('kit/', root), { recursive: true }).map((name) => 'kit/' + name)
  const scattered = []
  for (const name of [...files, 'index.js', 'shelf.js', 'satchel.js']) {
    if (!name.endsWith('.js')) continue
    const tree = treeOf(fileURLToPath(new URL(name, root)))
    const look = (node) => {
      // What only a builder reads, and the names of the old trails.
      if (ts.isThrowStatement(node) || /^(console\.|Error\()/.test(node.getText(tree).slice(0, 8)))
        return
      if (ts.isPropertyAssignment(node) && node.name.getText(tree) === 'trail') return
      if (ts.isStringLiteralLike(node) && /^ ?[A-Z][a-z’']+( [A-Za-z’',.]+)*[.!?]*$/.test(node.text))
        scattered.push(name + ':' + lineOf(tree, node) + ' ' + node.text)
      ts.forEachChild(node, look)
    }
    look(tree)
  }
  assert.equal(scattered.join('\n'), '')
})
