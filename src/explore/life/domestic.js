import { crate, note, wheel, bookcase, lineOf, lamp } from './craft.js'
import { folded, furnishing, jar, tuft } from './fittings.js'
import { curtain, hangingLight } from './hearths.js'
import { halo } from '../scenery/light.js'
import { hull } from '../../lands/kit/behind/marks.js'

const { sin, cos, round } = Math

// Only the structural floor has a bright rim. Furniture sits behind the
// visitor, with feet, joints and a contact shadow at the floor it belongs to.
function table(b, c, x, y, w, h, paint = c.wood) {
  const { d, line } = b
  d(c.ink + '8f', x - 3, y - 3, w + 6, 3)
  for (const s of [-1, 1]) {
    const u = s === -1 ? x + 6 : x + w - 10
    d(c.ink, u - 2, y - h, 9, h)
    d(paint, u, y - h, 4, h - 1)
    line(c.shade, u + 2, y - h + 16, u - s * 10, y - h + 3, 3)
    d(c.grain, u, y - h + 5, 1, h - 13)
  }
  d(c.ink, x - 1, y - h, w + 2, 9)
  d(paint, x, y - h + 1, w, 5)
  d(c.grain, x + 2, y - h + 1, w - 5, 1)
  for (let j = 7; j < w - 2; j += 17) d(c.shade, x + j, y - h + 3, 2, 2)
}

function bed(b, c, x, y, w, col) {
  const { d, disk, line } = b
  table(b, c, x, y, w, 14, c.shade)
  d(c.ink, x, y - 26, w, 13)
  d(c.rope, x + 4, y - 24, w - 7, 10)
  disk(c.ink, x + 19, y - 27, 16, 6)
  disk(c.cloth, x + 19, y - 27, 15, 5)
  disk(c.rope, x + 10, y - 26, 6, 3)
  d(col, x + 30, y - 27, w - 34, 19)
  for (let u = x + 37; u < x + w - 8; u += 11) {
    d(c.ink + '4b', u, y - 26, 3, 18)
    line(c.rope, u - 4, y - 16, u, y - 12)
    line(c.rope, u, y - 12, u + 4, y - 16)
  }
  d(c.cloth, x + 28, y - 27, 8, 19)
  d(c.rope, x + 29, y - 27, 2, 19)
  for (const [u, h] of [
    [x, 42],
    [x + w - 5, 28],
  ]) {
    d(c.ink, u - 2, y - h, 9, h)
    d(c.wood, u, y - h, 4, h - 3)
    disk(c.grain, u + 2, y - h, 4)
  }
}
function tea(b, c, x, y) {
  const { disk, d } = b
  disk(c.ink, x, y - 1, 12, 2)
  disk(c.cloth, x, y - 2, 11, 2)
  disk(c.rope, x + 7, y - 8, 4)
  disk(c.shade, x + 7, y - 8, 2)
  d(c.rope, x - 5, y - 12, 11, 10)
  d(c.cloth, x - 4, y - 12, 7, 9)
  d(c.shade, x - 4, y - 12, 9, 2)
  d(c.red, x - 5, y - 8, 11, 2)
}
function suitcase(b, c, x, y, w, h, col) {
  const { d } = b
  const u = x + round(w / 2)
  d(c.ink, u - 7, y - h - 6, 14, 7)
  d(c.grain, u - 5, y - h - 5, 10, 2)
  d(c.ink, x, y - h, w, h)
  d(col, x + 2, y - h + 2, w - 4, h - 4)
  d(c.shade, x + 2, y - h + 8, w - 4, 3)
  for (const a of [x + 7, x + w - 9]) {
    d(c.rope, a, y - h + 2, 3, h - 3)
    d(c.grain, a - 1, y - h + 8, 5, 4)
  }
  d(c.cloth, u - 4, y - h + 5, 9, 6)
  d(c.red, u - 2, y - h + 7, 5, 2)
}
function trough(b, c, x, y, w, h, n) {
  const { d, disk } = b
  table(b, c, x, y, w, h, c.iron)
  for (let i = 0; i < n; i++) {
    const u = x + ((i + 0.5) * w) / n
    const v = y - h - 16 - round(20 * (1 + cos(i * 7 + x)))
    tuft(b, c, u, y - h, 16 + 8 * sin(i * 8))
    b.line(c.sage, u, y - h, u + 4, v, 2)
    for (let j = 0; j < 5; j++)
      disk(i % 2 ? c.ice : c.rope, u + 4 + 4 * sin(j * 1.26), v + 4 * cos(j * 1.26), 3)
    disk(c.grain, u + 4, v, 3)
  }
  d(c.ink, x - 1, y - h - 5, w + 2, 17)
  for (let i = 1; i < w - 3; i += 12) d(c.pine, x + i, y - h - 4, 11, 13)
  d(c.sage, x, y - h - 5, w, 2)
}

// The top of the specific object carrying the keepsake, above its storey.
// The little back rooms furnish their own resting places.
const rests = {
  kiln: 33,
  lodge: 31,
  pond: 22,
  archive: 39,
  well: 24,
  sorting: 30,
  chimney: 40,
  gantry: 28,
  tower: 35,
  keel: 32,
  garden: 36,
  terrarium: 28,
  organ: 47,
}
export function restHeight(p) {
  return rests[p.plan] ?? 0
}

export function occupy(b, c, p, night) {
  const { d, disk, line } = b
  switch (p.plan) {
    case 'kiln':
      // An old breakfast nook, with a checked cloth beside the flour bins.
      table(b, c, 279, 0, 89, 32)
      table(b, c, 266, 0, 26, 17)
      d(c.red, 305, -33, 43, 18)
      for (let u = 306; u < 348; u += 7) d(c.rope + '78', u, -33, 3, 18)
      for (let v = -32; v < -14; v += 6) d(c.cloth + '60', 305, v, 43, 2)
      tea(b, c, 293, -32)
      jar(b, c, 356, -32, c.red, 14)
      d(c.ink, 275, -131, 92, 67)
      for (let i = 0; i < 3; i++) {
        d(night ? '#23335d' : '#6a4756', 279 + i * 29, -127, 26, 56)
        d(night ? '#323a65' : '#b8654c', 279 + i * 29, -98, 26, 27)
        d(night ? '#576285' : '#e48c55', 279 + i * 29, -83, 26, 12)
      }
      if (night) {
        disk('#fde9af', 318, -116, 7)
        disk('#23335d', 315, -118, 6)
      }
      d(c.shade, 276, -104, 90, 4)
      curtain(b, c, 274, -132, 92, 61, c.red)
      break
    case 'lodge':
      furnishing(b, c, -93, -31, -58, 58, 'logs')
      table(b, c, 44, -144, 43, 31)
      bed(b, c, 89, -144, 122, c.red)
      curtain(b, c, 83, -269, 132, 110, c.pine)
      table(b, c, 259, -144, 68, 31)
      lamp(b, c, 312, -184)
      suitcase(b, c, 324, -144, 45, 27, c.wood)
      break
    case 'chimney':
      furnishing(b, c, -307, -222, -184, 40, 'blankets')
      lineOf(b, c.wood, -199, -261, -74, -245, 15, 2)
      for (let i = 0; i < 4; i++) {
        const f = 0.12 + 0.23 * i,
          u = -199 + 125 * f,
          v = -261 + 16 * f + 60 * f * (1 - f)
        const col = i % 2 ? c.pine : c.red
        d(col, u - 6, v, 14, 24 + 3 * i)
        d(c.ink + '63', u + 3, v, 3, 24 + 3 * i)
        d(c.rope, u - 6, v + 19 + 3 * i, 14, 3)
        d(c.grain, u - 1, v - 4, 3, 8)
      }
      d(c.ink, -199, -270, 2, 12)
      d(c.ink, -75, -253, 2, 11)
      bed(b, c, 24, -144, 72, c.pine)
      break
    case 'garden':
      furnishing(b, c, -238, -164, -65, 65, 'hive')
      table(b, c, 76, 0, 89, 31)
      tea(b, c, 92, -31)
      for (let i = 0; i < 3; i++) jar(b, c, 119 + 16 * i, -31, [c.red, c.wood, c.grain][i], 14 + i * 2)
      table(b, c, 211, 0, 72, 36)
      d(c.wood, 218, -29, 57, 24)
      for (let i = 0; i < 5; i++) d(c.shade, 221 + 11 * i, -26, 7, 20)
      tuft(b, c, 193, 0, 24)
      break
    case 'pond':
      crate(b, c, 252, 0, 38, 22)
      // The parents' oilskins hang over the dripping net.
      d(c.wood, -55, -106, 74, 5)
      for (const x of [-45, -24]) {
        d(c.grain, x, -101, 2, 9)
        d(x === -45 ? c.wood : c.pine, x - 7, -92, 17, 33)
        line(c.rope, x, -93, x + 4, -78, 2)
      }

      break
    case 'keel':
      suitcase(b, c, -252, -144, 64, 32, c.red)
      table(b, c, -148, -144, 86, 35)
      note(b, c, -92, -186)
      tea(b, c, -127, -179)
      crate(b, c, -243, 0, 41, 29)
      break
    case 'fishtrap':
      folded(b, c, -315, 0, 37, c.pine)
      for (let j = 0; j < 3; j++) {
        const u = 176 + j * 19
        d(c.wood, u - 8, -5, 17, 5)
        d(j === 1 ? c.red : c.rope, u - 6, -27, 13, 22)
        for (let i = 0; i < 4; i++) line(c.shade, u - 5, -24 + 5 * i, u + 6, -20 + 5 * i)
        d(c.wood, u - 8, -29, 17, 4)
      }
      break
    case 'steam':
      table(b, c, -249, 0, 79, 39, c.iron)
      for (let x = -244; x < -178; x += 13) {
        d(c.pine, x, -28, 12, 24)
        d(c.steel, x, -27, 12, 4)
      }
      for (let x = -355; x < -267; x += 28) {
        d(c.ink, x, -86, 28, 86)
        d(c.iron, x + 2, -83, 24, 81)
        for (let i = 0; i < 3; i++) d(c.dark, x + 6, -75 + i * 4, 16, 2)
        disk(c.grain, x + 7, -41, 2)
      }
      break
    case 'well':
      d(c.ink, 251, -168, 83, 24)
      d(c.iron, 255, -163, 75, 18)
      for (let i = 0; i < 6; i++) d(c.steel, 260 + 12 * i, -159, 4, 9)
      for (const x of [-153, 123]) {
        line(c.ink, x, -128, x, 0, 16)
        line(c.iron, x, -128, x, 0, 11)
        line(c.steel, x - 3, -128, x - 3, 0, 2)
        wheel(b, c, x, -55, 14)
      }
      break
    case 'archive':
      furnishing(b, c, 153, 272, -183, 39, 'drawers')
      note(b, c, 178, -191)
      lamp(b, c, 254, -192)
      table(b, c, -213, 0, 73, 30)
      for (let i = 0; i < 4; i++) d(i % 2 ? c.wood : c.rope, -194 + i, -34 - i * 4, 36, 4)
      break
    case 'stacks':
      bookcase(b, c, -345, 0, 137, 82)
      table(b, c, -165, -144, 98, 32)
      tea(b, c, -83, -176)
      for (const s of [-1, 1]) {
        line(c.wood, -120, -177, -120 + 22 * s, -184, 5)
        line(c.cloth, -120, -180, -120 + 21 * s, -187, 4)
      }
      hangingLight(b, c, -121, -391, -222)
      break
    case 'gantry':
      suitcase(b, c, 297, 0, 44, 28, c.pine)
      suitcase(b, c, 340, 0, 34, 20, c.wood)
      // Interlocking levers facing the signal glass.
      d(c.ink, 99, -179, 141, 35)
      for (let i = 0; i < 7; i++) {
        const x = 110 + 18 * i,
          u = x + (i % 3 === 0 ? -9 : 8)
        d(c.iron, x - 7, -175, 15, 31)
        line(c.steel, x, -166, u, -206, 3)
        disk(i % 3 ? c.red : c.rope, u, -204, 5)
      }
      d(c.wood, 96, -161, 147, 4)
      break
    case 'sorting':
      furnishing(b, c, -227, -66, -236, 92, 'mail')
      table(b, c, 93, -144, 107, 32)
      note(b, c, 119, -184)
      note(b, c, 142, -182)
      bagOfPost(b, c, 174, -176)
      crate(b, c, 271, 0, 65, 30)
      break
    case 'loft':
      furnishing(b, c, -302, -225, -52, 52, 'drawers')
      jar(b, c, -249, -52, c.steel)
      for (let i = 0; i < 3; i++) line(c.wood, -249, -60, -263 + 12 * i, -81 + 3 * i, 3)
      break
    case 'rubber':
      furnishing(b, c, -155, -54, -51, 51, 'paper')
      jar(b, c, -137, -51, c.iron)
      break
    case 'negative':
      // Upholstery and brass aisle lights lead to the curtains.
      for (let x = -178; x < -64; x += 58) {
        d(c.ink, x - 5, -22, 10, 22)
        d(c.red, x - 18, -39, 36, 26)
        disk(c.red, x, -39, 18, 8)
        d(c.wood, x - 18, -20, 36, 4)
        disk(c.rope, x, -7, 2)
      }
      break
    case 'tower':
      bed(b, c, 55, -144, 99, c.iron)
      table(b, c, 166, -144, 35, 26)
      tea(b, c, 183, -170)
      table(b, c, -171, -279, 91, 35, c.iron)
      line(c.wood, -67, -279, -67, -332, 6)
      line(c.grain, -67, -332, -57, -372, 2)
      wheel(b, c, -67, -332, 21)
      lamp(b, c, -156, -323)
      break
    case 'organ':
      // A choir book for each voice. The long rank of pipes remains clear.
      for (let x = 81; x < 335; x += 70) {
        d(c.iron, x - 4, -174, 8, 30)
        d(c.wood, x - 1, -174, 2, 30)
        line(c.wood, x - 21, -176, x + 21, -176, 4)
        for (const s of [-1, 1]) line(c.rope, x, -178, x + s * 16, -183, 3)
        disk(c.grain, x, -166, 3)
      }
      table(b, c, 244, 0, 67, 47)
      for (let i = 0; i < 5; i++) d(c.cloth, 250 + 9 * i, -33, 6, 23 - i * 3)
      break
    case 'terrarium':
      trough(b, c, -316, 0, 102, 52, 4)
      trough(b, c, -210, 0, 68, 29, 3)
      furnishing(b, c, -186, -78, -246, 102, 'trellis')
      table(b, c, -303, -144, 96, 28, c.pine)
      for (const x of [-289, -223]) {
        jar(b, c, x, -172, c.wood, 14)
        tuft(b, c, x, -184, 14)
      }
      break
    case 'mycelium':
      furnishing(b, c, 206, 310, -77, 77, 'spores')
      break
  }
}

function bagOfPost(b, c, x, y) {
  hull(b, c.shade, [
    [x - 12, y],
    [x - 16, y - 26],
    [x + 11, y - 26],
    [x + 14, y],
  ])
  for (let i = 0; i < 3; i++) note(b, c, x - 4 + i * 4, y - 24 - i * 3)
  b.d(c.red, x - 12, y - 23, 24, 22)
  b.d(c.grain, x - 12, y - 19, 24, 3)
}

export function comforts(b, c, p, t) {
  const drink = { kiln: [293, -44], garden: [92, -43], stacks: [-83, -188], tower: [183, -182] }[p.plan]
  if (drink) {
    const [x, y] = drink
    for (let i = 0; i < 3; i++) {
      const f = (t * 0.57 + i / 3) % 1
      b.disk('#ffe1b552', x + sin(6 * f + t) * 3, y - 20 * f, 1 + f * 2, 2)
    }
  }
  if (p.plan === 'lodge') halo(b.ctx, 312, -191, 86, '#ff9f45')
  if (p.plan === 'archive') halo(b.ctx, 254, -197, 80, '#ffd06b')
  if (p.plan === 'tower') halo(b.ctx, -156, -329, 73, '#82c3ed')
}
