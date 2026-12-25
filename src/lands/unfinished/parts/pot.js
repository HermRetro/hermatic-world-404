import { cream, ink } from '../../../art/brush.js'
import { load } from '../../kit/parts/loads/load.js'

// A pot of ink. There are four in the land and never a fifth: whatever becomes of one, it is loose, on her head
// or upside down on a ring, and from all three it comes back.
const glass = '#1b3566'
const deep = '#0e1530'
const cork = '#c57351'

// Dark blue before dark blue she would walk past it: its label is what one sees from afar.
const label = '#fff3bb'
function upright({ d }) {
  d(ink, 0, 2, 12, 8)
  d(ink, 3, -1, 6, 4)
  d(glass, 1, 3, 10, 6)
  d('#5b92c4', 1, 3, 10, 1)
  d(deep, 1, 8, 10, 1)
  d(label, 3, 4, 7, 4)
  d('#dcd9cf', 3, 7, 7, 1)
  d(glass, 6, 4, 1, 1)
  d(glass, 5, 5, 3, 2)
  d(cream, 1, 4, 1, 3)
  d(cork, 4, 0, 4, 2)
  d('#ffcc87', 4, 0, 4, 1)
}
// Poured out: the neck is down on the ring, and a rest of blue hangs at its bottom, which is on top now.
function tipped({ d }) {
  d(ink, 0, 0, 12, 8)
  d(ink, 3, 7, 6, 3)
  d(glass, 1, 1, 10, 6)
  d('#5b92c4', 1, 1, 10, 1)
  d('#2f649c', 1, 4, 10, 3)
  d(label, 2, 2, 7, 3)
  d(glass, 4, 3, 3, 1)
  d('#a9cdf0', 4, 8, 4, 1)
}

const made = load({
  name: 'pot',
  w: 12,
  h: 10,
  weight: 0.3,
  stacks: 3,
  nest: 0,
  paint: [upright, tipped],
})

/** One of the four, `n` from 1. Where it stands is where it was first; from then on a shelf is its home. */
export const pot = (n) => ({ ...made, id: 'pot-' + n, n: 1, number: n })

export const isPot = (it) => it?.what === 'pot'
export const potsOf = (land) => land.things.filter((it) => isPot(it) && it.number)
