import { ink, plum, violet, rose, red, peach, cream } from '../../art/brush.js'

// What a place looks like on a card of 24 by 16 pixels. One thing nobody mixes up with another place,
// and never only a colour. `b` is a brush whose (0, 0) is the upper left corner of the card.
const night = '#1b2247'
const dusk = '#5a4468'

/** A round door in the earth, somebody at home. */
export function burrows(b) {
  b.d('#533951', 0, 0, 24, 16)
  b.d(rose, 0, 0, 24, 2)
  b.d(peach, 0, 0, 24, 1)
  for (const x of [3, 7, 18, 21]) b.d('#302743', x, 2, 1, 3 + (x % 4))
  b.disk(ink, 12, 9, 6)
  b.disk(red, 12, 9, 5)
  b.d('#ffb45e', 9, 7, 3, 3)
  b.d(cream, 10, 7, 1, 3)
  b.d(peach, 15, 9, 1, 2)
  b.d(ink, 0, 15, 24, 1)
}

/** A bent pipe with a wheel, dripping. */
export function waterworks(b) {
  b.d('#1f3350', 0, 0, 24, 16)
  b.d('#2f7f97', 0, 13, 24, 3)
  b.d('#94ffe7', 0, 13, 24, 1)
  for (const [x, y, w, h] of [
    [0, 3, 15, 5],
    [10, 3, 5, 7],
  ]) {
    b.d(ink, x, y - 1, w + 1, h + 2)
    b.d('#a85c50', x, y, w, h)
  }
  b.d(peach, 0, 3, 14, 1)
  b.d(ink, 9, 9, 7, 2)
  b.disk(ink, 5, 5, 4)
  b.disk(cream, 5, 5, 3)
  b.disk('#a85c50', 5, 5, 1)
  b.d('#94ffe7', 12, 12, 1, 1)
  b.d('#94ffe7', 19, 6, 1, 2)
}

/** A street of narrow houses under a roof of stone. */
export function undercroft(b) {
  b.d('#2a2243', 0, 0, 24, 16)
  b.d(ink, 0, 0, 24, 2)
  for (const [x, top] of [
    [1, 6],
    [9, 4],
    [17, 7],
  ]) {
    for (let i = 0; i < 4; i++) b.d(ink, x + 3 - i, top - 3 + i, 1 + 2 * i, 1)
    b.d(x === 9 ? plum : '#714052', x, top + 1, 6, 15 - top)
    b.d(rose, x, top + 1, 6, 1)
    b.d(peach, x + 2, top + 4, 2, 3)
  }
  b.d(ink, 0, 15, 24, 1)
}

/** A crystal beside a pick. */
export function mines(b) {
  b.d(night, 0, 0, 24, 16)
  for (const [x, tall, half] of [
    [7, 12, 3],
    [12, 7, 2],
    [3, 6, 2],
  ])
    for (let i = 0; i < tall; i++) {
      const w = Math.min(half, i)
      b.d('#7f6bb5', x - w, 15 - tall + i, 2 * w + 1)
      b.d('#cdb8ff', x - w, 15 - tall + i, w + 1)
    }
  b.line('#c57351', 20, 14, 17, 5)
  b.line('#a9a2c0', 13, 6, 17, 4)
  b.line('#a9a2c0', 17, 4, 21, 6)
  b.d(ink, 0, 15, 24, 1)
}

/** Two wheels with teeth, one behind the other. */
export function clockwork(b) {
  b.d('#30243c', 0, 0, 24, 16)
  for (const [x, y, r] of [
    [17, 5, 4],
    [8, 9, 6],
  ]) {
    const [light, dark] = r > 4 ? [peach, '#a85c50'] : ['#a9a2c0', '#605878']
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4
      b.d(dark, x - 1 + Math.cos(a) * (r + 1), y - 1 + Math.sin(a) * (r + 1), 2, 2)
    }
    b.disk(ink, x, y, r + 0.5)
    b.disk(dark, x, y, r)
    b.disk(light, x - 1, y - 1, r - 2)
    b.disk(ink, x, y, 1)
  }
}

/** Reeds, a wheel of a fair and its image in still water. */
export function marsh(b) {
  b.d(dusk, 0, 0, 24, 16)
  b.d('#84496a', 0, 7, 24, 4)
  b.d('#2f5f73', 0, 11, 24, 5)
  b.disk(ink, 15, 6, 5)
  b.disk('#84496a', 15, 6, 4)
  b.line(ink, 11, 6, 19, 6)
  b.line(ink, 15, 2, 15, 11)
  for (const [u, v] of [
    [15, 1],
    [20, 6],
    [10, 6],
  ])
    b.d(peach, u, v, 1, 1)
  b.d('#94ffe7', 11, 13, 9, 1)
  for (const [x, top] of [
    [2, 5],
    [4, 3],
    [7, 7],
  ]) {
    b.d(ink, x, top, 1, 12)
    b.d(rose, x, top, 1, 3)
  }
}

/** Two pines and the hill between them. */
export function road(b) {
  b.d('#c9706c', 0, 0, 24, 16)
  b.d(peach, 0, 7, 24, 3)
  b.disk(cream, 13, 7, 3)
  for (const [x, top] of [
    [5, 1],
    [19, 4],
  ])
    for (let y = top; y < 13; y++) {
      const w = Math.floor(((y - top) % 4) * 0.7 + (y - top) * 0.25)
      b.d(night, x - w, y, 2 * w + 1)
    }
  for (let x = 0; x < 24; x++) b.d(plum, x, 12 - Math.round(1.6 * Math.sin(x * 0.2)), 1, 6)
}

/** A ship in the air, tied to a post. */
export function harbour(b) {
  b.d('#8d6f94', 0, 0, 24, 16)
  b.d('#e0a08c', 0, 11, 24, 5)
  b.d(ink, 12, 1, 1, 9)
  for (let i = 0; i < 6; i++) b.d(i % 2 ? cream : '#ed965b', 6 - (i >> 1), 2 + i, 6 + (i >> 1))
  b.d(cream, 13, 3, 4, 4)
  for (let i = 0; i < 4; i++) b.d(i ? '#714052' : ink, 3 + i, 9 + i, 18 - 2 * i)
  b.d(ink, 5, 13, 14, 1)
  b.d(ink, 22, 8, 2, 8)
  b.line(ink, 18, 10, 22, 9)
}

/** Enormous leaves, and a hut on a bough. */
export function canopy(b) {
  b.d('#294a55', 0, 0, 24, 16)
  for (const [x, y, r] of [
    [3, 3, 5],
    [12, 1, 4],
    [21, 4, 5],
  ]) {
    b.disk('#17303d', x, y + 1, r)
    b.disk('#4a9392', x, y, r - 1)
    b.d('#99e3ca', x - 2, y - r + 2, 4, 1)
  }
  b.d(ink, 0, 13, 24, 3)
  b.d(rose, 0, 13, 24, 1)
  b.d(ink, 8, 7, 9, 6)
  b.d(red, 9, 9, 7, 4)
  for (let i = 0; i < 4; i++) b.d(peach, 12 - i, 5 + i, 1 + 2 * i, 1)
  b.d(cream, 11, 10, 2, 2)
}

/** The last rock, a horn over nothing. */
export function edge(b) {
  b.d('#4a3260', 0, 0, 24, 16)
  b.d('#a85a6b', 0, 9, 24, 7)
  for (const [x, y] of [
    [16, 2],
    [21, 5],
    [18, 11],
    [12, 3],
  ])
    b.d(cream, x, y, 1, 1)
  for (let y = 2; y < 16; y++) {
    const w = y < 6 ? 16 - y * 2 : Math.max(5, 11 - Math.round((y - 6) * 0.4))
    b.d(ink, 0, y, w, 1)
    b.d(y < 4 ? rose : violet, 0, y, Math.max(0, w - 2), 1)
  }
  b.d(peach, 0, 2, 11, 1)
}

/** A platform lamp and rails that end among stars. */
export function rail(b) {
  b.d(night, 0, 0, 24, 16)
  for (const [x, y] of [
    [13, 2],
    [18, 4],
    [22, 1],
    [16, 7],
    [21, 8],
  ])
    b.d(cream, x, y, 1, 1)
  b.d(ink, 5, 3, 1, 9)
  b.d(peach, 3, 2, 5, 3)
  b.d(cream, 5, 3, 1, 1)
  b.d(plum, 0, 12, 12, 4)
  b.d(cream, 0, 12, 12, 1)
  for (let i = 0; i < 6; i++) b.d(i < 3 ? '#a9a2c0' : violet, 12 + i * 2, 12 - i, 2, 1)
}

/** The end of the night train: a red carriage with a balcony. */
export function veranda(b) {
  b.d('#262553', 0, 0, 24, 16)
  b.d(cream, 20, 2, 1, 1)
  b.d(cream, 17, 5, 1, 1)
  b.d(ink, 0, 2, 16, 11)
  b.d(red, 0, 4, 15, 8)
  b.d(peach, 0, 3, 16, 1)
  for (const x of [1, 6, 11]) b.d('#ffb45e', x, 5, 3, 4)
  b.d(ink, 15, 11, 7, 2)
  for (const x of [17, 21]) b.d(ink, x, 7, 1, 5)
  b.d(peach, 16, 7, 6, 1)
  for (const x of [3, 11]) b.disk(ink, x, 13, 2)
  b.d('#a9a2c0', 0, 15, 24, 1)
}
