import { halo } from '../scenery/light.js'
import { bag, flame, lamp } from './craft.js'

const { sin, cos, round, abs } = Math
const shadow = '#201828',
  mortar = '#382032',
  toast = '#9f5140',
  cedar = '#693641',
  honey = '#db8550',
  cream = '#ffcd83'

export function loaf(b, x, y, r = 12) {
  const { disk, d, line } = b
  disk(shadow, x, y - 4, r + 1, 7)
  disk(toast, x, y - 5, r, 6)
  disk(honey, x - 1, y - 6, r - 2, 5)
  d(cream, x - r + 4, y - 9, r + 1, 2)
  for (let i = -5; i <= 6; i += 5) {
    line(cedar, x + i + 2, y - 10, x + i - 1, y - 6)
    line(cream, x + i + 3, y - 9, x + i, y - 5)
  }
}

function rack(b, x, y, w) {
  const { line, d } = b
  d(shadow, x, y, w, 7)
  d(cedar, x + 1, y, w - 2, 4)
  d(honey, x + 1, y, w - 1)
  for (const u of [x + 5, x + w - 20]) line(cedar, u, y + 16, u + 14, y + 3, 3)
}

function breadOven(b, c, x) {
  const { d, disk, line } = b
  // The chimney continues through the storeroom above the oven.
  d(shadow, x - 32, -412, 64, 358)
  for (let j = 0; j < 34; j++) {
    const y = -106 - j * 9
    d(j % 3 ? cedar : mortar, x - 29, y, 58, 8)
    d(shadow, x - 12 + (j % 2) * 20, y, 1, 8)
    d(toast, x - 29, y, 4, 8)
  }
  for (let i = -64; i <= 64; i++) {
    const y = round(-47 - Math.sqrt(4096 - i * i))
    d(shadow, x + i, y - 3, 1, 3 - y)
    d(cedar, x + i, y, 1, -y)
    if (abs(i) < 46) {
      const top = round(-29 - Math.sqrt(46 * 46 - i * i))
      d(toast, x + i, top - 9, 1, -top)
      d(shadow, x + i, top - 1, 1, -top)
      d(mortar, x + i, top + 6, 1, -top - 5)
    }
  }
  for (let j = 0; j <= 14; j++) {
    const a = (Math.PI * j) / 14
    line(mortar, x - 47 * cos(a), -30 - 47 * sin(a), x - 58 * cos(a), -30 - 58 * sin(a), 3)
    line(honey, x - 46 * cos(a), -30 - 46 * sin(a), x - 51 * cos(a), -30 - 51 * sin(a))
  }
  d(cedar, x - 40, -29, 80, 20)
  d(shadow, x - 42, -25, 84, 25)
  rack(b, x - 70, -28, 140)
  rack(b, x - 75, -9, 150)
  for (const side of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      disk(shadow, x + 52 * side, -16 - j * 10, 5)
      disk(toast, x + 52 * side, -17 - j * 10, 4)
    }
  }
  d(shadow, x - 21, -102, 42, 12)
  d(cedar, x - 19, -101, 38, 9)
  line(honey, x - 12, -96, x + 12, -96, 2)
  for (let i = 0; i < 3; i++) d(cream, x - 7 + i * 6, -98, 2, 4)
  d(shadow, x - 13, -83, 26, 9)
  d(honey, x - 10, -81, 20, 6)
  disk(c.ink, x, -78, 2)
}

export function bakehouse(b, c) {
  const { d, line, rnd, disk } = b
  d('#291b30', -398, -412, 796, 412)
  for (let i = -383; i < 382; i += 14) {
    d(rnd() < 0.4 ? '#48273a' : '#502e3e', i, -412, 13, 408)
    for (let j = 0; j < 7; j++) d('#653644', i + 1 + rnd() * 9, -32 - rnd() * 375, 1, 8 + rnd() * 29)
  }
  // Each pair of knee braces carries the next timber beam.
  for (const x of [-382, -173, -39, 48, 220, 378]) {
    d(shadow, x - 7, -406, 15, 406)
    d(cedar, x - 5, -406, 8, 406)
    d('#8e4942', x - 4, -406, 1, 406)
    for (const y of [-143, -291]) {
      for (const q of [-1, 1]) {
        if (abs(x + q * 45) > 382) continue
        line(shadow, x, y + 48, x + q * 43, y, 9)
        line(cedar, x, y + 44, x + q * 43, y, 5)
        line(toast, x, y + 44, x + q * 43, y, 1)
      }
    }
  }
  for (const y of [-153, -301]) {
    d(shadow, -389, y, 778, 15)
    d(cedar, -389, y + 1, 778, 8)
    d(toast, -389, y + 2, 778, 2)
  }
  // Cooling shelves recede into the back wall.
  d(shadow, -171, -102, 52, 54)
  d(mortar, -168, -99, 46, 49)
  for (let j = 0; j < 2; j++) {
    const y = -80 + 22 * j
    for (let i = 0; i < 2; i++) {
      const u = -156 + i * 21
      if (j === 1 && i === 1) {
        disk(honey, u - 3, y - 6, 7, 5)
        disk(cream, u + 4, y - 4, 6, 4)
      } else loaf(b, u, y, 8 + rnd() * 2)
    }
    rack(b, -171, y, 55)
  }
  for (const side of [-1, 1]) {
    const x = side < 0 ? -165 : 129
    for (let i = 0; i < 4; i++) {
      const u = x + 16 * i
      const v = -109 - 9 * cos(i)
      line(c.wood, u, -140, u, v)
      for (let j = -1; j <= 1; j++) line(i % 2 ? c.pine : c.sage, u, -126, u + j * 4, v, 2)
    }
  }
  breadOven(b, c, -256)
  // A woodbin keeps the hearth fed.
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 4 - j; i++) {
      const x = -374 + i * 13 + j * 7,
        y = -7 - 11 * j
      disk(shadow, x, y, 7)
      disk(toast, x, y, 6)
      disk(cedar, x, y, 3)
    }
  for (let j = 0; j < 3; j++) {
    const x = -78 + j * 37
    const y = -187 - 9 * sin(j)
    line(shadow, x, -241, x, y, 3)
    line(toast, x, -241, x, y)
    d(shadow, x - 9, y, 20, 16)
    disk(c.wood, x + 1, y + 12, 9, 6)
    d(c.grain, x - 9, y + 4, 20, 3)
  }
  // Bins flanking the trapdoor. The window seat beyond is set for one.
  for (const x of [184, 214, 244]) bag(b, c, x, -76, 14)
  for (const x of [200, 230]) bag(b, c, x, -103, 13)
  rack(b, 173, -75, 86)
  for (const x of [178, 254]) {
    d(shadow, x - 4, -69, 9, 69)
    d(cedar, x - 3, -69, 6, 69)
    line(toast, x, -53, x + (x < 200 ? 16 : -16), -69, 3)
  }
  bag(b, c, 201, 0, 19)
}

export function baking(b, c, t, open) {
  const { ctx, d, disk, line } = b
  halo(ctx, -257, -51, 144, '#ff6222')
  for (let i = -2; i <= 2; i++) flame(b, c, -256 + i * 13, -36, t + i, 1.4 - 0.16 * abs(i))
  for (let j = 0; j < 7; j++) {
    const x = -286 + 10 * j
    d('#8a3e2f', x, -36, 9, 5)
    d('#ffd682', x, -36, 6, 1)
  }
  if (open) for (let i = -1; i <= 1; i++) loaf(b, -256 + i * 31, -11)
  for (const x of [-74, 109]) {
    const v = -119
    line(shadow, x, -148, x, v, 2)
    lamp(b, c, x, v)
    halo(ctx, x, v, 92, '#ff9f45')
  }
  for (let i = 0; i < 42; i++) {
    const v = (i * 173 + t * 8) % 124
    d('#ffda914f', -280 + ((i * 137) % 482) + sin(t + i) * 6, -8 - v, 1 + (i % 7 === 0 ? 1 : 0))
  }
  // The peel and mixing bowl share a broad kneading table.
  for (const u of [70, 144]) {
    d(shadow, u, -30, 8, 30)
    d(cedar, u + 1, -29, 4, 29)
  }
  d(shadow, 60, -27, 98, 18)
  for (let i = 0; i < 3; i++) {
    d(toast, 65 + i * 30, -24, 28, 13)
    d(cedar, 66 + i * 30, -21, 26, 10)
    d(cream, 77 + i * 30, -20, 5, 2)
  }
  rack(b, 59, -31, 100)
  disk(c.iron, 91, -39, 14, 8)
  d(c.ice, 76, -48, 30, 3)
  line(c.rope, 91, -42, 81, -59, 2)
  d('#6191a4', 80, -43, 4, 5)
  d('#b2ced6', 81, -43, 2, 3)
  if (open) {
    loaf(b, 132, -33, 15)
    for (let j = 0; j < 4; j++) {
      const age = (t * 0.71 + j * 0.25) % 1
      disk('#ffddae3a', 132 + sin(t + age * 5 + j) * 5, -48 - age * 27, 2 + age * 3)
    }
  } else {
    disk(c.cloth, 132, -36, 13, 4)
    line(c.wood, 120, -43, 147, -43, 4)
  }
}
