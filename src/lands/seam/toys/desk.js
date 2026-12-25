import { write } from '../../kit/text/write.js'
import { ink, paper, wood } from '../look/tones.js'
import { puff, R, S, says, shake, swell } from './draw.js'

// What answers in the library: what one writes, sends and keeps with.

/** Whatever she presses, it types the same letter, and minds. */
export const typewriter = {
  w: 28,
  h: 18,
  lasts: 1,
  voice: 'typewriter',
  word: says('Press'),
  touch(it, w) {
    it.typed = ((it.typed ?? 0) % 7) + 1
    if (it.typed === 7) w.noise('triangle', it.x, it.y - 12)
  },
  paint(b, x, y, { u, it }) {
    const { d } = b
    const at = (it.typed ?? 0) % 7
    d(paper.light, x - 6 - at, y - 20, 12, 9)
    for (let n = 0; n < at; n++) d(ink, x - 4 - at + n + 1, y - 14, 1, 1)
    d(ink, x - 14, y - 12, 28, 5)
    d('#694459', x - 13 - at + 3, y - 12, 25, 3)
    d(ink, x - 12, y - 9, 24, 9)
    d('#4a5068', x - 11, y - 8, 22, 7)
    d('#7c86a0', x - 11, y - 8, 22)
    for (let v = 0; v < 2; v++)
      for (let n = 0; n < 7; n++)
        d(
          u !== null && u < 0.3 && n === 3 && v ? '#c57351' : paper.face,
          x - 9 + n * 3 - v,
          y - 6 + v * 3,
          2,
          1,
        )
  },
}

/** The same on a small table of its own. */
export const typewriterOnTable = {
  ...typewriter,
  h: 36,
  paint(b, x, y, s) {
    const { d } = b
    d(ink, x - 17, y - 18, 34, 5)
    d(wood.light, x - 16, y - 17, 32, 2)
    for (const n of [-15, 11]) {
      d(ink, x + n, y - 14, 4, 14)
      d(wood.face, x + n + 1, y - 14, 2, 13)
    }
    typewriter.paint(b, x, y - 17, s)
  },
}

/** A map on a roller, which would rather be rolled up. */
export const rollmap = {
  w: 44,
  h: 46,
  lasts: 2.6,
  voice: 'flap',
  word: says('Pull'),
  paint(b, x, y, { u }) {
    const { d } = b
    const top = y - 64
    const long =
      u === null
        ? 34
        : u < 0.15
          ? R(34 * (1 - u / 0.15)) + 3
          : u < 0.6
            ? 3
            : R(3 + 31 * ((u - 0.6) / 0.4))
    d(ink, x - 23, top - 2, 46, 6)
    d(wood.light, x - 22, top - 1, 44, 3)
    d(wood.rim, x - 22, top - 1, 44)
    d(ink, x - 20, top + 4, 40, long + 1)
    d(paper.face, x - 19, top + 4, 38, long)
    // It is a map of this land, which has only one line on it, and that one is wrong by now.
    for (const [n, v, wide, high] of [
      [-15, 5, 12, 9],
      [2, 8, 13, 6],
      [-12, 19, 9, 8],
      [0, 20, 16, 7],
    ])
      if (v + high < long) d(paper.shade, x + n, top + 4 + v, wide, high)
    d('#9f514b', x - 1, top + 4, 1, long)
    d(ink, x - 21, top + 4 + long, 42, 3)
    d(wood.gold, x - 20, top + 5 + long, 40, 1)
    d(paper.light, x, top + 8 + long, 1, 5)
    d(wood.rim, x - 1, top + 12 + long, 3, 3)
  },
}

/** One of the chairs of the attic under its sheet. */
export const sheeted = {
  w: 36,
  h: 34,
  lasts: 2.6,
  voice: 'cloth',
  word: says('Lift'),
  touch: (it, w) => puff(w, it.x, it.y - 26, { count: 14, spread: 50 }),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    const up = R(12 * Math.min(1, swell(u) * 1.6))
    // Wicker below, never sat upon.
    d(ink, x - 12, y - 14, 24, 14)
    for (let v = 0; v < 6; v++)
      for (let n = 0; n < 11; n++)
        d((n + v) % 2 ? wood.gold : wood.light, x - 11 + n * 2, y - 13 + v * 2, 2, 2)
    d('#1a1530', x - 8, y - 5, 16, 5)
    disk(ink, x - 2, y - 24 - up, 12, 10)
    d(ink, x - 15, y - 22 - up, 30, 19)
    disk(paper.face, x - 2, y - 24 - up, 11, 9)
    d(paper.face, x - 14, y - 21 - up, 28, 17)
    d(paper.light, x - 11, y - 30 - up, 12, 2)
    for (const n of [-9, -3, 4, 10]) d(paper.shade, x + n, y - 19 - up, 1, 14)
    for (let n = -14; n < 14; n += 4) d(ink, x + n, y - 5 - up, 2, 2)
    if (u === null) return
    // Somebody had been asleep in there.
    const [mx, my] = [x + R(26 * u) + R(4 * S(t * 7)), y - 34 - R(40 * u) + R(4 * S(t * 5))]
    d(paper.light, mx - 2, my, 2, Math.floor(t * 8) % 2 ? 1 : 3)
    d(paper.light, mx + 1, my, 2, Math.floor(t * 8) % 2 ? 1 : 3)
    d(ink, mx, my, 1, 3)
  },
}

export const papers = {
  w: 30,
  h: 26,
  lasts: 1.2,
  voice: 'paper',
  word: says('Turn'),
  paint(b, x, y, { u, turns }) {
    const { d } = b
    for (let n = 0; n < 8; n++) {
      const off = (n * 7) % 5
      d(ink, x - 14 + off, y - 3 - n * 3, 25, 4)
      d(n % 3 === 1 ? paper.shade : n % 2 ? paper.face : '#cdb58a', x - 13 + off, y - 2 - n * 3, 23, 2)
    }
    const top = y - 26
    d(ink, x - 13, top - 1, 25, 3)
    d(paper.light, x - 12, top, 23, 1)
    d(ink, x - 9 + (turns % 3) * 4, top, 7)
    if (u === null) return
    // The uppermost goes over like the page of a very long week.
    const a = u * Math.PI
    const [far, high] = [R(12 * Math.cos(a)), R(14 * S(a))]
    b.line(ink, x, top - 1, x + far, top - 1 - high, 3)
    b.line(paper.light, x, top, x + far, top - high, 2)
  },
}

/** Counter, and on it a bell for whoever wants to be served. What answers is the chute. */
export const counter = {
  w: 36,
  h: 32,
  lasts: 1.9,
  voice: 'handbell',
  word: says('Ring'),
  touch: (it, w) => w.call('bell', it.x, it.y - 26, it, 200, { sound: 'handbell' }),
  paint(b, x, y, { u }) {
    const { d, disk } = b
    d(ink, x - 18, y - 24, 36, 24)
    d(wood.face, x - 17, y - 23, 34, 22)
    d(wood.light, x - 17, y - 23, 34, 4)
    d(wood.rim, x - 17, y - 23, 34)
    for (const n of [-14, 2]) {
      d(wood.shade, x + n, y - 16, 12, 12)
      d(wood.light, x + n, y - 4, 12)
    }
    const hop = shake(u, 9, 1)
    disk(ink, x + 4 + hop, y - 26, 6, 4)
    disk(wood.gold, x + 4 + hop, y - 26, 5, 3)
    d(paper.light, x + 1 + hop, y - 28, 3)
    d(ink, x - 3 + hop, y - 25, 14, 2)
    d(ink, x + 3 + hop, y - 32 + (u !== null && u < 0.1 ? 1 : 0), 3, 3)
    // A pen that has run away as far as its chain lets it.
    d('#4d6a5c', x - 14, y - 26, 8, 2)
    d(wood.gold, x - 6, y - 25, 1, 1)
  },
}

/** Knocked at by her, and answered by whoever is near the other one. */
export const tube = {
  w: 16,
  h: 34,
  lasts: 2.4,
  voice: 'whoosh',
  sounds: { soft: true },
  word: says('Blow'),
  step(it, w) {
    const age = w.time - it.since
    if (age < 1.1 || age > 1.4 || it.told === it.turns) return
    it.told = it.turns
    const other = it.land.things.find((one) => one.name === it.to)
    w.call('whistle', it.x, it.y - 28, it, 200, { sound: 'whistle' })
    if (other) other.since = w.time
  },
  paint(b, x, y, { u }) {
    const { d, disk } = b
    d(ink, x - 3, y - 26, 6, 26)
    d(wood.gold, x - 2, y - 26, 4, 26)
    d(wood.rim, x - 2, y - 26, 1, 26)
    for (const v of [-20, -6]) d(ink, x - 5, y + v, 10, 3)
    const wide = u !== null && u > 0.4 ? 1 : 0
    disk(ink, x, y - 29, 7 + wide, 5 + wide)
    disk(wood.gold, x, y - 29, 6 + wide, 4 + wide)
    disk('#1a1530', x, y - 29, 4 + wide, 3 + wide)
  },
}

/** Prints the date on whoever leans too close. */
export const stampMachine = (word) => ({
  w: 26,
  h: 40,
  lasts: 1,
  voice: 'stamp',
  word: says('Press'),
  touch(it, w, h) {
    it.nose = h
    it.stamped = w.time
    h.dir = Math.sign(it.x - h.x) || 1
  },
  paint(b, x, y, { u, it, w }) {
    const { d } = b
    d(ink, x - 12, y - 12, 24, 12)
    d(wood.face, x - 11, y - 11, 22, 10)
    d(wood.rim, x - 11, y - 11, 22)
    d(ink, x - 3, y - 40, 7, 29)
    d('#4a5068', x - 2, y - 39, 5, 28)
    d('#7c86a0', x - 2, y - 39, 1, 28)
    const low = u === null ? 0 : R(9 * swell(Math.min(1, u * 2)))
    d(ink, x - 11, y - 33 + low, 22, 9)
    d('#9f514b', x - 10, y - 32 + low, 20, 6)
    d('#c57351', x - 10, y - 32 + low, 20)
    d(paper.light, x - 8, y - 26 + low, 16, 1)
    d(ink, x + 4, y - 38 + low, 10, 3)
    d(wood.gold, x + 12, y - 39 + low, 3, 5)
    const age = w.time - (it.stamped ?? -99)
    if (age > 2.6) return
    b.ctx.globalAlpha = Math.min(1, (2.6 - age) * 2)
    write(b, word, x, y - 54 - (w.reduced ? 4 : R(age * 3)), {
      font: 'small',
      color: '#ff9a7a',
      align: 'center',
    })
    b.ctx.globalAlpha = 1
  },
})

/** A ship in a bottle, with weather of its own. */
export const bottle = {
  w: 34,
  h: 38,
  lasts: 2.6,
  voice: 'glass-tap',
  word: says('Tap'),
  touch: (it, w) => w.noise('lapping', it.x, it.y - 26),
  paint(b, x, y, { u, t }) {
    const { d, disk } = b
    d(ink, x - 16, y - 20, 32, 4)
    d(wood.light, x - 15, y - 19, 30, 2)
    d(ink, x - 3, y - 17, 6, 17)
    d(wood.face, x - 2, y - 17, 4, 16)
    d(ink, x - 8, y - 3, 16, 3)
    disk(ink, x - 2, y - 28, 13, 8)
    disk('#2c5068', x - 2, y - 28, 12, 7)
    d(ink, x + 9, y - 31, 7, 7)
    d('#4f8494', x + 9, y - 30, 5, 5)
    d(wood.gold, x + 14, y - 30, 3, 5)
    const roll = u === null ? 0 : R(3 * S(t * 5) * (1 - u))
    d('#5fb3ae', x - 12, y - 25, 21, 4)
    for (let n = 0; n < 21; n += 5) d('#b7e3d0', x - 12 + n, y - 25 + ((n + (roll & 1)) % 2), 3)
    d(wood.face, x - 8, y - 27 + (roll > 0 ? 1 : 0), 11, 3)
    d(wood.light, x - 9, y - 28 + (roll > 0 ? 1 : 0), 13)
    d(wood.gold, x - 3 + (roll >> 1), y - 35, 1, 8)
    d(paper.light, x - 2 + (roll >> 1), y - 34, 4, 5)
    d(paper.face, x - 7 + (roll >> 1), y - 33, 3, 4)
    d('#d5f2dc', x - 9, y - 33, 5)
    // Weather, if one insists.
    if (u !== null && u > 0.3 && u < 0.45) d(paper.light, x + 4, y - 34, 1, 5)
  },
}

export const telescope = {
  w: 34,
  h: 40,
  lasts: 3.4,
  voice: 'lens-click',
  word: says('Look'),
  // It is set to the line, and to nothing else.
  touch: (it, w) => w.glance(it.land.state.line, it.y - 24, 3),
  paint(b, x, y) {
    const { d, line } = b
    line(ink, x, y - 22, x - 10, y - 2, 3)
    line(ink, x, y - 22, x + 9, y - 2, 3)
    line(wood.light, x, y - 21, x - 9, y - 2)
    line(wood.light, x + 1, y - 21, x + 9, y - 2)
    line(ink, x - 13, y - 21, x + 12, y - 34, 8)
    line(wood.gold, x - 12, y - 20, x + 12, y - 33, 6)
    line(wood.rim, x - 12, y - 20, x + 12, y - 33, 2)
    d(ink, x + 11, y - 37, 6, 11)
    d('#5fb3ae', x + 13, y - 35, 2, 7)
    d(ink, x - 16, y - 21, 5, 7)
  },
}
