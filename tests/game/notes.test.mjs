import assert from 'node:assert/strict'
import test from 'node:test'
import { loadProgress, saveProgress, saveNotes, startOver } from '../../src/game/progress.js'
import { length, notesOf, pages, tall, wide } from '../../src/game/notes.js'
import { clockOf, fieldBook } from '../../src/lands/fieldbook.js'
import { sketchbook } from '../../src/lands/sketchbook.js'
import { take } from '../../src/lands/shelf.js'
import { unpack } from '../../src/lands/kit/world/pack.js'
import { lands } from '../../src/stream/rules.js'
import { jetty, routes } from '../../src/frontier/routes.js'
import { open } from '../helpers/land.mjs'

const key = 'hermretro.world404.camp.v2'
const store = () => {
  const all = new Map()
  return {
    getItem: (k) => all.get(k) ?? null,
    setItem: (k, value) => all.set(k, value),
    removeItem: (k) => all.delete(k),
    data: () => JSON.parse(all.get(key)),
  }
}
const next = (storage) => {
  const g = loadProgress(storage)
  lands().wake(g, g.country)
  return { g, book: fieldBook(g, () => saveNotes(g, storage)) }
}

test('Fast strokes stay together, the nib stops at the paper edge and an erasure is reversible', () => {
  const pen = sketchbook()
  pen.start(-10, -1)
  pen.move(1000, 0)
  pen.stop()
  const line = pen.drawing
  assert.deepEqual(unpack(line).slice(0, wide), Array(wide).fill(1))
  pen.color = 2
  pen.start(0, 0)
  pen.move(wide, tall)
  pen.stop()
  const crossed = pen.drawing
  const image = unpack(crossed)
  assert.equal(image.length, wide * tall)
  assert.equal(image.at(-1), 2)
  assert.equal(image.filter((n) => n === 2).length, wide)
  pen.color = 0
  pen.start(0, 0)
  pen.stop()
  assert.equal(unpack(pen.drawing)[0], 0)
  pen.undo()
  assert.equal(pen.drawing, crossed)
  pen.undo()
  assert.equal(pen.drawing, line)
  pen.undo()
  assert.equal(pen.drawing, '')
  assert.equal(pen.canUndo, false)
})

test('A rainy observation keeps the time it was made, its picture and an actual collected page', () => {
  const storage = store()
  const { g, w, h } = open('road', { x: 112, y: 0, found: ['page:nell-2', 'page:lower-ebb'] })
  w.sky.setWeather('rain')
  w.sky.setHour(6.25)
  w.sky.settle()
  assert.ok(saveProgress(g, storage))
  const book = fieldBook(g, () => saveNotes(g, storage))
  assert.equal(clockOf(book.page), '06:15')
  assert.equal(book.page.sky, 'rain')
  assert.equal(book.page.x, Math.round(h.x))
  assert.deepEqual(
    book
      .papers()
      .map((item) => item.id)
      .sort(),
    ['page:lower-ebb', 'page:nell-2'],
  )
  book.draft.paper = 'page:nell-2'
  book.draft.words = '   Behind the rain   '
  book.pen.start(4, 5)
  book.pen.stop()
  book.pin()
  w.sky.setHour(14)
  w.sky.settle()
  book.edit()
  book.draft.words = 'Only at low tide'
  book.pin()
  const again = next(storage)
  assert.equal(again.book.page.words, 'Only at low tide')
  assert.equal(clockOf(again.book.page), '06:15')
  assert.equal(again.book.pen.drawing, book.pen.drawing)
  assert.match(again.book.attached.name, /Travelling drip/)
  const openLeaf = take(again.g.wild, again.book.attached)
  assert.equal(openLeaf.paper.leaves[0].title, 'Travelling drip')
  again.g.wild.found.delete('page:nell-2')
  assert.ok(!again.book.attached, 'a pin cannot open an uncollected leaf')
})

test('A pin never moves a campfire. Moving it, editing and taking it out each have a way back', () => {
  const storage = store()
  const { g, book } = next(storage)
  g.carts.add(1)
  book.pin()
  assert.deepEqual(storage.data().carts, [])
  const before = book.page
  book.edit()
  book.move()
  book.pan(42, -53)
  book.back()
  assert.equal(book.draft.x, before.x)
  book.move()
  book.pan(42, 0)
  book.move()
  assert.notEqual(book.draft.x, before.x)
  book.back()
  assert.deepEqual(book.page, before)
  book.edit(true)
  book.pin()
  book.thread()
  book.thread()
  assert.equal(g.notes.threads.length, 1)
  book.remove()
  book.back()
  assert.equal(book.total, 2)
  book.remove()
  book.remove()
  assert.equal(next(storage).book.total, 1)
  assert.equal(next(storage).g.notes.threads.length, 0)
  book.remove()
  book.remove()
  assert.ok(book.editing)
  assert.equal(next(storage).book.total, 0)
})

test('Voyage pins keep their destination as well as the place the journey sets out from', () => {
  const storage = store()
  const { g, book } = next(storage)
  book.pin()
  g.away = { zone: routes[2] }
  book.edit(true)
  book.pin()
  const { page } = next(storage).book
  assert.equal(page.x, jetty)
  assert.equal(page.port, routes[2].id)
  assert.equal(page.place, routes[2].name)
})

test('Two tabs can write in different places, erase a thread and take a pin out without losing other pages', () => {
  const storage = store()
  const a = next(storage)
  const b = next(storage)
  a.book.draft.words = 'Wind'
  b.book.draft.words = 'Fog'
  a.book.pin()
  b.book.pin()
  const c = next(storage)
  c.book.thread()
  c.book.thread()
  const d = next(storage)
  assert.equal(c.book.total, 2)
  assert.equal(d.g.notes.threads.length, 1)
  c.book.thread()
  c.book.thread()
  a.book.edit()
  a.book.draft.words = 'Storm'
  a.book.pin()
  assert.deepEqual(
    next(storage).g.notes.entries.map((entry) => entry.words),
    ['Storm', 'Fog'],
  )
  a.book.remove()
  a.book.remove()
  assert.ok(saveProgress(d.g, storage))
  assert.deepEqual(
    next(storage).g.notes.entries.map((entry) => entry.words),
    ['Fog'],
  )
  assert.deepEqual(next(storage).g.notes.threads, [])
  startOver(c.g, storage)
  assert.equal(saveNotes(b.g, storage), false)
  assert.equal(next(storage).book.total, 0)
})

test('A blocked save keeps the drawing in memory and the next successful write recovers it', () => {
  const storage = store()
  const { g, book } = next(storage)
  const put = storage.setItem
  storage.setItem = () => {
    throw Error('full')
  }
  book.pen.start()
  book.pin()
  assert.ok(g.unsaved && g.warning)
  storage.setItem = put
  assert.ok(saveNotes(g, storage))
  assert.equal(g.warning, 0)
  assert.equal(next(storage).book.page.sketch, book.page.sketch)
})

test('A damaged note is local to its page. A long notebook and its threads stay bounded', () => {
  const page = {
    id: 'abc',
    x: 3,
    y: 2,
    words: 'x'.repeat(500),
    sketch: 'BAcat',
    minute: 1759,
    sky: 'bad',
  }
  const entries = [null, {}, page, page, { ...page, id: 'q', x: Infinity }, { ...page, id: 'd' }]
  const notes = notesOf({ entries, threads: [5, 'abc/d', 'd/abc', 'abc/absent', 'abc/d', 'abc/abc'] })
  assert.equal(notes.entries.length, 2)
  assert.deepEqual(notes.threads, ['abc/d'])
  assert.equal(notes.entries[0].words.length, length)
  assert.equal(notes.entries[0].sketch, '')
  assert.equal(notes.entries[0].minute, 0)
  assert.equal(notes.entries[0].sky, 'clear')
  assert.equal(
    notesOf({ entries: Array.from({ length: pages + 1 }, (_, i) => ({ ...page, id: 'a' + i })) }).entries
      .length,
    pages,
  )
})
