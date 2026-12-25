import assert from 'node:assert/strict'
import test from 'node:test'
import { rested, restless, verdict } from '../../tools/lands/flashes.mjs'

const size = { across: 12, down: 9, rate: 60 }
/** Four seconds of a dark picture, in which `light(second)` shines on the fields `where` picks. */
const film = (where, light) =>
  Array.from({ length: 240 }, (_, n) =>
    Array.from({ length: 108 }, (_, i) => (where(i % 12, Math.floor(i / 12)) ? light(n / 60) : 0.1)),
  )
const blink = (times) => (second) => ((second * times) % 1 < 0.5 ? 0.9 : 0.1)
const corner = (c, r) => c < 4 && r < 3
const lamp = (c, r) => c === 6 && r === 4

test('Four flashes a second on a part of the picture are a danger, three are not', () => {
  assert.equal(verdict(film(corner, blink(4)), size)?.danger, true)
  assert.equal(verdict(film(corner, blink(2.9)), size), null)
})

test('What only flickers while the camera glides into a room does not count', () => {
  const blinks = (from, to) =>
    film(corner, (second) => (second >= from && second < to ? blink(8)(second) : 0.1))
  assert.equal(verdict(blinks(0, 1), size)?.danger, true)
  assert.equal(verdict(rested(blinks(0, 1)), size), null)
  assert.equal(verdict(rested(blinks(1, 4)), size)?.danger, true)
})

test('A small lamp may flicker, and a great light may come and go slowly', () => {
  assert.equal(verdict(film(lamp, blink(9)), size), null)
  assert.equal(
    verdict(
      film(() => true, blink(1)),
      size,
    ),
    null,
  )
  assert.equal(
    verdict(
      film(
        () => true,
        (second) => 0.5 + 0.4 * Math.sin(second * 9),
      ),
      size,
    ),
    null,
  )
})

test('A weak flicker over much of the picture is named, but it is no danger', () => {
  const weak = (second) => 0.1 + ((second * 6) % 1 < 0.5 ? 0.08 : 0)
  const found = verdict(
    film(() => true, weak),
    size,
  )
  assert.equal(found?.danger, false)
  assert.equal(found?.share, 1)
})

test('A light that trembles a little on its way up counts as one change', () => {
  const up = film(corner, (second) => Math.min(0.9, second / 4 + 0.02 * Math.sin(second * 200)))
  assert.deepEqual(restless(up, { ...size, least: 0.1 }), { view: 0, all: 0, second: 0 })
})
