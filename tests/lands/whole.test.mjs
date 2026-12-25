// The world as one: what the lands promised each other (tools/lands/agreed.mjs) and what of it is there.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import test from 'node:test'
import { at } from '../../src/lands/kit/place.js'
import { hole } from '../../src/lands/kit/parts/squares/hole.js'
import { square } from '../../src/lands/kit/parts/squares/square.js'
import { big } from '../../src/lands/kit/parts/squares/big.js'
import { stops } from '../../src/lands/stops/index.js'
import { squares } from '../../src/lands/squares/list.js'
import { note } from '../../src/lands/kit/parts/notes/note.js'
import { places } from '../../src/lands/places.js'
import { blank, load } from '../../tools/lands/read.mjs'
import { signals } from '../../tools/lands/agreed.mjs'
import { faults, promisesOf } from '../../tools/lands/whole.mjs'
import { lands } from '../../src/lands/places.js'
import { landPack } from '../../src/stream/rules.js'
import { open } from '../helpers/land.mjs'

test('All lands have everything they promised, where they promised it', async () => {
  assert.deepEqual(faults(await Promise.all(lands.map(({ id }) => load(id)))), [])
})

test('Whatever travels finds its pole, molehill or platform at every stop of the list', () => {
  const { w } = open('road', { x: 78 })
  for (const stop of stops) {
    const land = w.lands.get(stop.land) ?? w.raise(landPack(stop.land).default)
    const place = land.things.find((it) => it.stop === stop.id && it.kind.net === stop.net)
    assert.ok(place, `${stop.land} has nothing for the ${stop.net} at ${stop.id}`)
    assert.ok(Math.hypot(place.x - stop.x, place.y - stop.y) < 160, stop.net + ' ' + stop.id)
  }
})

// What is solved is kept as `on:name`. Who asks for the bare name waits for ever.
test('Nobody looks for something solved among the things found', () => {
  const solved = Object.entries(signals).flatMap(([id, names]) => names.map((name) => id + '/' + name))
  const wrong = RegExp(`found(\\.has\\(|: \\[?)[^\\])\\n]*'(${solved.join('|')}|road/home-\\w+)'`)
  for (const path of globSync('src/lands/**/*.js'))
    assert.equal(readFileSync(path, 'utf8').match(wrong)?.[0], undefined, path)
})

const everybody = [...places.map(({ id }) => id), 'road']

test('Everything in the world is promised by one land', () => {
  const names = everybody.flatMap((id) => promisesOf(id).map(({ name }) => name))
  const twice = names.filter((name, n) => names.indexOf(name) !== n)
  // Ren lives in two lands, one after the other.
  assert.deepEqual(twice, ['sent:ren'])
  for (const art of Object.keys(squares))
    for (const kind of ['square:', 'hole:']) assert.ok(names.includes(kind + art), kind + art)
})

test('What is promised lies in the land that promised it', () => {
  const inside = ({ left, right, top, bottom }, { x, y }) =>
    x > left && x < right && y > top && y <= bottom
  for (const land of places)
    for (const promise of promisesOf(land.id))
      if (promise.x !== undefined) assert.ok(inside(land, promise), land.id + ' ' + promise.name)
})

// ---- what the tool sees

// Empty rooms where the still lies. It has one loose square and few promises.
const { left, top } = places.find((one) => one.id === 'still')
const room = blank().join('\n')
const rooms = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => ({ at: [i, j], map: room })))
const still = (things, source = '') => ({
  def: { id: 'still', at: [left, top], rooms, look: {}, things },
  source,
})
const said = (things, source) =>
  faults([still(things, source)]).filter((line) => /square:still-1|cal-8|key/.test(line))
const cell = ([, x, y]) => [Math.floor((x - left) / 16), Math.floor((y - top) / 16) - 1]
const bed = cell(squares['still-1'].lies)

test('A land hears what it has forgotten, moved or taken from another', () => {
  assert.deepEqual(said([]), ['still has no square:still-1', 'still has no page:cal-8'])
  const own = [at(...bed, square({ art: 'still-1' })), at(3, 17, note({ id: 'page:cal-8' }))]
  assert.deepEqual(said(own), [])
  const away = said([at(3, 17, square({ art: 'still-1' })), own[1]])
  assert.equal(away.length, 1)
  assert.match(away[0], /^still has square:still-1 at -?\d+,-?\d+, but the list says /)
  assert.deepEqual(said([...own, at(5, 17, note({ id: 'page:cal-8' }))]), [
    'still has page:cal-8 2 times',
  ])
  const stray = faults([still([at(9, 17, hole({ art: 'marsh-1' }))])])
  assert.ok(stray.includes('still has hole:marsh-1, which belongs to marsh'))
})

test('What lies in one of two homes, and never in both, is there once', () => {
  const lies = ([col, row], when) => at(col, row, note({ id: 'page:cal-8', when }))
  const twice = (...things) => said(things).filter((line) => /times/.test(line))
  assert.deepEqual(twice(lies([3, 17], '!moved'), lies([5, 17], 'moved')), [])
  assert.equal(twice(lies([3, 17], 'here'), lies([5, 17], 'moved')).length, 1)
  assert.equal(twice(lies([3, 17], '!moved'), lies([5, 17], 'moved'), lies([7, 17], 'moved')).length, 1)
})

test('A lantern that can be looked at from two places is one lantern, and counts where the first look is from', () => {
  const [{ x, y }] = promisesOf('still').filter(({ name }) => name === 'lantern:still')
  const seenFrom = (...places) => {
    const start = (it) => {
      it.land.state.behind = { far: places.map((from) => ({ name: 'lantern:still', from })) }
    }
    const told = faults([still([at(3, 17, { id: 'far', kind: { start }, w: 8, h: 8 })])])
    return told.filter((line) => /lantern/.test(line))
  }
  assert.deepEqual(seenFrom({ x, y }, { x: x + 900, y }), [])
  assert.match(seenFrom({ x: x + 900, y }, { x, y })[0], /^still has lantern:still at /)
})

test('A great square that a land has given ways of its own is still that one', () => {
  const ride = big({ art: 'still' })
  const missing = (things) =>
    faults([still([at(3, 17, ...things)])]).filter((line) => /road.home/.test(line))
  assert.deepEqual(missing([]), ['still has no road/home-still'])
  assert.deepEqual(missing([ride]), [])
  assert.deepEqual(
    missing([{ ...ride, kind: Object.assign(Object.create(ride.kind), { box: () => null }) }]),
    [],
  )
})

test('What is only given later counts where it is made, and names nobody has are told', () => {
  const later = "then: (w, it) => w.add(it.land, square({ art: 'still-1' })), gives: 'page:cal-8'"
  assert.deepEqual(said([], later), [])
  assert.deepEqual(said([], later + ", when: 'item:key'"), [])
  assert.deepEqual(said([], later + ", when: 'item:keys'"), [
    'still waits for item:keys, which nobody has',
  ])
})
