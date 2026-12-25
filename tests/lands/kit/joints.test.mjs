import assert from 'node:assert/strict'
import test from 'node:test'
import { loadProgress, saveProgress } from '../../../src/game/progress.js'
import { at } from '../../../src/lands/kit/place.js'
import { basin } from '../../../src/lands/kit/parts/currents/basin.js'
import { brazier } from '../../../src/lands/kit/parts/fire/brazier.js'
import { campfire } from '../../../src/lands/kit/parts/fire/campfire.js'
import { crate } from '../../../src/lands/kit/parts/loads/crate.js'
import { jar } from '../../../src/lands/kit/parts/loads/jar.js'
import { rest } from '../../../src/lands/kit/parts/loads/rest.js'
import { person } from '../../../src/lands/kit/parts/folk/person.js'
import { piece } from '../../../src/lands/kit/parts/pieces/index.js'
import { square } from '../../../src/lands/kit/parts/squares/square.js'
import { lands } from '../../../src/stream/rules.js'
import { open } from '../../helpers/land.mjs'
import { look } from '../../helpers/look.js'

// Where two parts of the kit meet: people and pages, gifts and saves, water, pieces and fires.
const [left, top] = [48000, 9604]
const second = 120
const floor = 17
const X = (col) => left + col * 16 + 8
const Y = (row) => top + row * 16
let made = 0

/** A hall 40 squares wide. Its page is `now` or, after `turn('b')`, the other one. */
function hall(things) {
  const map = Array.from({ length: 20 }, (_, r) =>
    Array.from({ length: 40 }, (_, c) => (!r || !c || c === 39 || r >= floor ? '=' : '.')).join(''),
  ).join('\n')
  return {
    id: 'joints-' + made++,
    at: [left, top],
    look,
    things,
    rooms: [{ at: [0, 0], map, pages: { b: [{ at: [1, 1], map: '.' }] } }],
    ground: (land) => (land.state.shows = 'now'),
    page: (x, y, w, land) => land.state.shows,
  }
}

function enter(def, col, more = {}) {
  const game = open(def, { x: X(col), y: Y(floor) - 4, ...more })
  game.run('', 30)
  const turn = (shows) => game.w.change(game.land, { shows })
  /** Goes to a column with the keys. */
  const go = (to) => {
    const way = X(to) > game.h.x ? 'right' : 'left'
    assert.ok(game.run(way, 6 * second, () => Math.abs(game.h.x - X(to)) < 5))
    game.run('', 20)
  }
  return { ...game, turn, go }
}

/** A page of the browser with the same game, and her in the hall. */
function tab(storage, def, col) {
  const g = loadProgress(storage)
  const w = lands().wake(g, g.country)
  const game = enter(def, col, { found: [...w.found] })
  const save = () => {
    // The hall was opened beside the save, so the save is told what is so in it.
    for (const name of game.w.found) w.found.add(name)
    for (const name of w.found) if (!game.w.found.has(name)) w.found.delete(name)
    assert.ok(saveProgress(g, storage))
  }
  return { ...game, save }
}

function store() {
  const all = new Map()
  return {
    getItem: (name) => all.get(name) ?? null,
    setItem: (name, value) => all.set(name, value),
    removeItem: (name) => all.delete(name),
  }
}

test('The page of somebody goes while he thanks her: he stops, still owes it, and begins again', () => {
  const words = ['For me? It is what I have been looking for all these many years.', 'Here is the key.']
  const mott = person({
    id: 'mott',
    look: 'mott',
    page: 'now',
    wants: { crate: { say: words, sets: 'thanked', gives: 'item:key' } },
  })
  const { w, land, run, turn, go, thing } = enter(
    hall([at(16, 16, mott), at(9, 16, crate({ id: 'crate' }))]),
    8,
  )
  run('use', 2)
  go(15)
  run('use', 2)
  run('', 20)
  assert.equal(w.carried, null)
  assert.equal(w.line?.it === thing('mott'), true)
  turn('b')
  run('', 2)
  assert.equal(w.line, null)
  run('', 20 * second)
  turn('now')
  run('', 5)
  assert.equal(w.found.has('item:key'), false)
  // She has not moved, and he takes it up again by himself.
  assert.equal(w.line?.it === thing('mott'), true)
  run('', 20 * second)
  assert.equal(w.found.has('item:key') && w.on(land, 'thanked'), true)
})

const things = () => [
  at(8, 16, person({ id: 'giver', look: 'mott', says: [{ say: 'Take it.', gives: jar() }] })),
  at(14, 16, rest({ id: 'one', takes: 'jar', sets: 'first', keep: true, back: true, page: 'now' })),
  at(20, 16, rest({ id: 'two', takes: 'jar', sets: 'second', keep: true, back: true })),
]

test('A gift goes from one niche to the next, and an older tab does not bring it back to the first', () => {
  const def = hall(things())
  const storage = store()
  const jars = ({ land }) => land.things.filter((it) => !it.gone && it.name === 'giver-jar')
  const a = tab(storage, def, 7)
  a.run('use', 2)
  a.run('', 3 * second)
  const [gift] = jars(a)
  a.go(Math.round((gift.x - left - 8) / 16))
  a.run('use', 2)
  assert.equal(a.w.carried === gift, true)
  a.go(14)
  a.run('use', 2)
  a.run('', 10)
  assert.equal(a.thing('one').has === gift, true)
  a.save()
  const b = tab(storage, def, 5)
  assert.equal(b.thing('one').has === jars(b)[0], true)
  a.run('use', 2)
  a.go(20)
  a.run('use', 2)
  a.run('', 10)
  assert.equal(a.thing('two').has === gift, true)
  a.save()
  b.w.found.add('item:key')
  b.save()
  const later = tab(storage, def, 5)
  assert.equal(jars(later).length, 1)
  assert.equal(later.thing('two').has === jars(later)[0], true)
  assert.equal(later.thing('one').has ?? null, null)
  assert.equal(later.w.found.has('item:key'), true)
})

test('Saved while the page of a niche is away, the gift lies in it when the page is back', () => {
  const def = hall(things())
  const storage = store()
  const a = tab(storage, def, 7)
  a.run('use', 2)
  a.run('', 3 * second)
  const gift = a.land.things.find((it) => it.name === 'giver-jar')
  a.go(Math.round((gift.x - left - 8) / 16))
  a.run('use', 2)
  a.go(14)
  a.run('use', 2)
  a.run('', 10)
  assert.equal(a.w.on(a.land, 'first'), true)
  a.turn('b')
  a.run('', 10)
  assert.equal(a.w.here(gift), false)
  a.save()
  const later = tab(storage, def, 5)
  later.run('', 10)
  const [jar, ...more] = later.land.things.filter((it) => !it.gone && it.name === 'giver-jar')
  assert.equal(more.length, 0)
  assert.equal(later.thing('one').has === jar, true)
  assert.equal(!!later.w.on(later.land, 'first'), true)
})

test('Water that is only on another page drowns a fire there, and the fire burns when it has gone', () => {
  const { w, h, run, turn, go, thing } = enter(
    hall([
      at(20, 16, basin({ id: 'tub', w: 8, h: 3, page: 'b' })),
      at(20, 16, campfire({ n: 4 })),
      at(22, 16, brazier({ id: 'good', keep: true, sets: 'good' })),
    ]),
    10,
  )
  const [camp, good] = [thing('fire-4'), thing('good')]
  for (const it of [camp, good]) it.kind.kindle(it, w, it.x, it.y)
  const burning = () => [camp, good].map((it) => !!it.kind.light(it, w)).join()
  go(19)
  run('down', second)
  // Here she is shown that the hours go by, but not under water.
  assert.equal(w.sky.untold(h), true)
  assert.equal(burning(), 'true,true')
  turn('b')
  run('', 20)
  assert.equal(burning(), 'false,false')
  assert.equal(w.sky.untold(h), false)
  assert.equal(h.swimming, true)
  turn('now')
  run('', 20)
  assert.equal(burning(), 'true,true')
  assert.equal(h.swimming, false)
})

test('Water in a piece comes along without a sound, and she in it as well', () => {
  const map = ['=......=', '=......=', '=..b...=', '========']
  const inside = { b: basin({ id: 'water', w: 6, h: 3 }) }
  const { w, h, run, thing } = enter(
    hall(piece({ id: 'tray', corner: [10, 8], map, things: inside })),
    5,
  )
  const tray = thing('tray')
  Object.assign(h, { x: tray.x, y: tray.y - 30, vx: 0, vy: 0, ground: null })
  run('', second)
  assert.equal(h.swimming, true)
  const before = w.levelAt(tray.x, tray.y - 20) - tray.y
  const heard = new Set()
  for (let n = 0; n < 200; n++) {
    tray.go(tray.x + 0.3, tray.y + 0.13)
    run('')
    for (const { name } of w.noises) heard.add(name)
  }
  assert.equal(heard.has('level'), false)
  assert.ok(Math.abs(w.levelAt(tray.x, tray.y - 20) - tray.y - before) < 1.01)
  assert.equal(h.swimming, true)
  assert.ok(Math.abs(h.x - tray.x) < 48)
})

test('A loose square that waits on a slab goes with it, and comes down when the page of the slab goes', () => {
  const { run, thing, turn } = enter(
    hall([
      piece({ id: 'slab', corner: [18, 11], map: ['======'], page: 'now' }),
      at(20, 10, square({ id: 'lost', face: 'window' })),
    ]),
    5,
  )
  const [slab, lost] = [thing('slab'), thing('lost')]
  run('', second)
  assert.ok(Math.abs(lost.y - (slab.y - slab.h)) < 3, lost.y + ' on ' + (slab.y - slab.h))
  // Farther than the slab is wide. It potters about on it meanwhile.
  for (let n = 0; n < 120; n++) {
    slab.go(slab.x + 1, slab.y)
    run('')
  }
  assert.ok(Math.abs(lost.x - slab.x) < 56, 'left behind at ' + (lost.x - slab.x))
  assert.ok(Math.abs(lost.y - (slab.y - slab.h)) < 3)
  turn('b')
  run('', 2 * second)
  assert.ok(Math.abs(lost.y - Y(floor)) < 4, 'lies at ' + lost.y)
})
