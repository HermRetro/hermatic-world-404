import { ink, peach } from '../../../art/brush.js'
import * as art from '../../kit/parts/rides/art.js'
import { surfaceFrom } from '../../kit/parts/rides/path.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { wood } from '../../kit/parts/rides/art.js'

const R = Math.round
const books = ['#5d5680', '#8a5262', '#3f3a5e', '#9f6a45', '#6f6680']
const [w, h] = [48, 62]

// A cupboard without doors. The shelf at her back is full, and nobody has ever put one back crooked.
const box = art.sprite(w + 4, h, (b) => {
  b.d(ink, 1, 0, w + 2, h)
  b.d(wood.deep, 3, 5, w - 2, h - 10)
  for (const [y, tall] of [
    [18, 11],
    [34, 13],
    [56, 14],
  ]) {
    for (let u = 0; u < w - 8; u += 5) {
      const n = (u * 7 + y) % 5
      if ((u * 3 + y) % 11 === 0) continue
      b.d(books[n], 5 + u, y - tall + (n % 3), 4, tall - (n % 3))
      b.d(ink, 9 + u, y - tall, 1, tall)
    }
    b.d(wood.dark, 3, y, w - 2, 2)
    b.d(wood.face, 3, y, w - 2, 1)
  }
  b.d(wood.face, 2, 1, w, 4)
  b.d(peach, 2, 1, w, 1)
  for (const x of [2, w - 1]) {
    b.d(wood.face, x, 1, 3, h - 2)
    b.d(wood.light, x, 1, 1, h - 2)
  }
})
const sill = art.sprite(w + 4, 7, (b) => {
  b.d(ink, 0, 0, w + 4, 7)
  b.d(wood.face, 1, 1, w + 2, 5)
  b.d(peach, 1, 1, w + 2, 1)
})

/**
 * The lift for books, down to where they are given back. It is stuck until its signal is on or she comes from
 * below, where it always runs; the first journey from there sets it.
 */
export const bookLift = ride({
  w,
  h: 40,
  word: 'Get in',
  call: 'Ring',
  ring: 'bell',
  seat: { y: 3 },
  deck: { half: 21, up: 3 },
  pull: 0.1,
  bore: { w: 58, h: 68 },
  run: 'chain',
  stride: 30,
  start(it, world) {
    const { x, y } = it.ends[0]
    it.beam = surfaceFrom(world, x, y - 70, 90, -1) ?? y - 110
  },
  live(it, b) {
    const top = R(it.y) - h
    for (const u of [-14, 14]) art.chain(b, it.x + u, it.beam, top, it.y)
  },
  post(b, end, it, world) {
    art.bellPost(b, end, world, -1, 34)
    if (end.which) return
    b.d(ink, end.x - 26, it.beam - 2, 52, 9)
    b.d(wood.face, end.x - 25, it.beam - 1, 50, 6)
    b.d(peach, end.x - 25, it.beam - 1, 50, 1)
  },
  paint: (it, b) => box(b.ctx, it.x, it.y),
  near: (it, b) => sill(b.ctx, it.x, it.y + 4),
})
