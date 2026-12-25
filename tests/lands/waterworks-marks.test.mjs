import assert from 'node:assert/strict'
import test from 'node:test'
import { explore } from '../../tools/lands/explore.mjs'
import {
  always,
  been,
  caught,
  from,
  guarded,
  left,
  low,
  missing,
  start,
} from '../helpers/waterworks.mjs'

// The house is large. On a slow day the usual time is over before every way back has been found.
const seconds = 400

test('A dry Nave and a dry Well both open the low road, and the chute leads up again', () => {
  // She may also have come through the crack or with the moles, or stand behind a puzzle already.
  const inside = [low['the crack'], low["the moles' stop"], [97, 16], [198, 36]]
  const behind = ["the toad's shelf", 'the niche of the gallery', 'the Swallow Shelf'].map(
    (one) => guarded[one],
  )
  const floor = explore(left(2, 0, 1), {
    from: from(start),
    also: [...inside, ...behind].map(from),
    seconds,
  })
  assert.deepEqual(missing(floor, { ...always, ...low }), [])
  assert.deepEqual(caught(floor), [])
  const door = explore(left(0, 3, 0), { from: from(start), seconds })
  assert.deepEqual(missing(door, { ...always, ...low }), [])
  assert.deepEqual(caught(door), [])
})

test('The Tank opens through the Throat at two marks each, and from below when it is dry', () => {
  const swum = explore(left(0, 2, 2, 2), { from: from(start), seconds })
  assert.ok(been(swum, [30, 46]))
  assert.deepEqual(caught(swum), [])
  const dry = explore(left(1, 3, 2, 0, 'n'), { from: from(low['the Tap']), seconds })
  assert.ok(been(dry, [30, 60]) && been(dry, [16, 56]))
  assert.deepEqual(caught(dry), [])
})
