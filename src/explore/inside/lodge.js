import { brush } from '../../art/brush.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { woodcut } from '../scenery/woodcut.js'

const { sin, cos, round, sqrt, PI } = Math
const dark = '#100f23',
  edge = '#20172c',
  timber = '#523042',
  oak = '#8d4c4c'
const gilt = '#eb9960',
  gold = '#ffcb78',
  cream = '#fff2b6'

// Cut the panes through the timber. The same light and the same
// moving treeline are visible from the porch and the attic.
function windows(b, night) {
  const { d, ctx } = b
  const glow = night ? '#9ec8f6' : '#ffc66c'
  for (const x of [207, 266, 325]) {
    for (let i = -29; i <= 29; i++) {
      const h = round(sqrt(Math.max(0, 24 ** 2 - i ** 2)))
      d('#402138', x + i, 61, 1, 26 - h)
      if (h) {
        ctx.clearRect(x + i, 86 - h, 1, 65 + h)
        d(glow + '25', x + i, 86 - h, 1, 65 + h)
        d(oak, x + i, 84 - h, 1, 2)
      } else d(edge, x + i, 83, 1, 68)
    }
    d(edge, x - 1, 62, 3, 89)
    d(edge, x - 24, 89, 48, 3)
    d(edge, x - 24, 122, 48, 2)
    d('#ffefbc31', x - 21, 93, 3, 28)
    d('#ffefbc23', x + 16, 125, 2, 26)
    d(edge, x - 29, 151, 59, 6)
    d(oak, x - 28, 151, 56, 2)
    halo(ctx, x, 106, 72, glow)
    hull(b, night ? '#95bffc0d' : '#ffb96714', [
      [x - 23, 145],
      [x + 20, 145],
      [x - 12, 254],
      [x - 76, 254],
    ])
  }
}

function post({ d }, x, top, y) {
  d(dark, x - 6, top, 13, y - top)
  d('#45253a', x - 4, top, 8, y - top)
  d('#78404a', x + 3, top, 1, y - top)
  for (const v of [top + 4, y - 12]) {
    d(edge, x - 7, v, 15, 8)
    d('#66394a', x - 6, v, 13, 2)
    d(oak, x, v + 4, 2, 2)
  }
}

function boards({ d, rnd }, left, right, y) {
  d(dark, left, y, right - left, y === 205 ? 7 : 10)
  d('#864553', left, y + 1, right - left, 5)
  d('#d6734a', left, y + 1, right - left, 2)
  d(gold, left, y, right - left)
  for (let x = left + 5; x < right - 3; x += 17) {
    d(cream, x, y, Math.min(right - x, 5 + rnd() * 5))
    d(timber, x + 2, y + 1, 1, 5)
    d(edge, x, y + 3, 1, 2)
  }
}

function lintel({ d }, x, bottom, y, r, col) {
  for (let i = -r; i <= r; i++) {
    const top = y - round(sqrt(r * r - i * i))
    d(col, x + i, top, 1, bottom - top)
  }
}

// The iron stove pipe rises through the boards at the back of the loft.
function fireplace(b) {
  const { d } = b
  d(edge, 386, 28, 14, 167)
  d('#562d3c', 388, 28, 3, 167)
  for (const y of [58, 138, 167]) d(dark, 384, y, 18, 4)
  for (let j = 0; j < 11; j++) {
    const y = 169 + j * 8
    const a = Math.min(3, j)
    for (let i = -a; i <= a; i++) d((j + i) % 2 ? '#854047' : '#693343', 388 + i * 10, y, 9, 7)
  }
  lintel(b, 393, 254, 230, 29, '#482337')
  lintel(b, 393, 254, 230, 26, '#a74d43')
  lintel(b, 393, 254, 230, 23, '#38192c')
  for (let i = 0; i <= 10; i++) {
    const a = (i * PI) / 10
    d('#f18349', 390 + 26 * cos(a), 228 - 26 * sin(a), 6, 4)
  }
  d(dark, 354, 193, 78, 7)
  d(oak, 356, 194, 74, 3)
  d('#a95747', 359, 249, 68, 5)
}

function fire({ d, disk, ctx }, t) {
  halo(ctx, 393, 235, 75 + round(4 * sin(t * 4)), '#ff6722')
  for (let i = -4; i <= 4; i++) {
    const x = 393 + i * 4
    const h = 20 - Math.abs(i * 3) + round(4 * sin(6 * t + i * 4) + 3 * cos(9 * t - i * 2))
    for (let j = 1; j <= h; j++) {
      const w = round((1 - j / h) * 4)
      const color = j < h * 0.42 ? cream : j < h * 0.73 ? '#ffb533' : '#f86324'
      d(color, x - w + 2 * sin(t * 5 + j * 0.38), 246 - j, w * 2 + 1)
    }
  }
  for (let i = 0; i < 5; i++) {
    const a = (t * 0.64 + i * 0.31) % 1
    d(gold, 393 + 10 * cos(i + a * 2), 237 - a * 22, 1, 2)
    disk('#602033', 377 + i * 8, 246, 5, 3)
    d(gilt, 375 + i * 8, 243, 5)
  }
}

function basement(b) {
  const { d, rnd, line } = b
  for (let j = 0; j < 11; j++) {
    for (let x = 3 + (j % 2) * 16; x < 577; x += 32) {
      const y = 267 + j * 11
      d(rnd() < 0.52 ? '#29243b' : '#24223b', x, y, 31, 10)
      d('#38304a', x + 1, y, 16 + rnd() * 14)
    }
  }
  for (const x of [38, 155, 317, 448, 561]) {
    for (const side of [-1, 1]) line(edge, x - 3, 308, x + side * 31 - 3, 271, 7)
    post(b, x, 264, 385)
  }
  for (let i = 0; i < 8; i++) {
    const x = 185 + rnd() * 226
    let v = x
    for (let j = 0; j < 4; j++) {
      const u = v + rnd() * 12 - 6
      line('#181730', v, 270 + j * 7, u, 277 + j * 7, 4 - j)
      v = u
    }
  }
  d(dark, 19, 265, 561, 11)
  d('#462a3c', 20, 266, 559, 5)
  for (const x of [183, 208]) {
    for (let j = 0; j < 29; j++) {
      const w = round(9 + 3 * sin((j * PI) / 28))
      d(timber, x - w, 356 + j, w * 2)
      d(oak, x + w - 4, 356 + j, 2)
      d('#3e2739', x - 4, 356 + j, 2)
    }
    for (const y of [360, 377]) d(edge, x - 12, y, 24, 4)
  }
  // The chain that shifts the bookcase runs through the beam.
  d(dark, 485, 264, 11, 17)
  d(oak, 487, 273, 7, 3)
  d('#2a172b', 371, 272, 2, 35)
  d(dark, 365, 301, 14, 19)
}

// The front eaves change pitch at the attic. Leave sky visible
// behind the porch instead of ending the wall at a rectangular edge.
function roof(b, night) {
  const { ctx, d, line } = b
  const tile = night ? '#49304a' : '#8a4043'
  const lip = night ? '#7d505d' : '#ce6b4d'
  for (let x = 0; x < 600; x++) {
    const rise = Math.max(0, (177 - x) * 0.49, (x - 393) * 0.19)
    const y = round(7 + rise + 5 * cos(x / 165))
    ctx.clearRect(x, 0, 1, y)
    d(dark, x, y, 1, 23)
    d(tile, x, y + 3, 1, 12)
    d(lip, x, y + 3, 1, 2)
    d(timber, x, y + 10, 1, 2)
    d(oak, x, y + 17, 1, 2)
    if (x % 9 === 0) d(edge, x, y + 6, 1, 5)
    if (x < 162 || x > 560) ctx.clearRect(x, y + 23, 1, 254 - y - 23)
  }
  // The flue continues up through the roof.
  d(dark, 384, -10, 18, 28)
  d(timber, 386, -8, 14, 23)
  d(dark, 381, -16, 24, 8)
  d(oak, 382, -15, 22, 3)
  line(dark, 35, 156, 83, 78, 6)
  line(timber, 36, 156, 84, 78, 3)
  post(b, 37, 94, 254)
  post(b, 162, 36, 254)
  post(b, 560, 52, 254)
}

function room(night) {
  const { b, finish } = woodcut(600, 438, 401, 0, 18)
  const { d, line, rnd } = b
  d(dark, 0, 0, 600, 386)
  for (let y = 28; y < 254; y += 12) {
    d(y % 24 === 4 ? '#44243b' : '#3f233b', 24, y, 552, 11)
    for (let j = 0; j < 13; j++) d('#50293c', 26 + rnd() * 521, y + rnd() * 9, 2 + rnd() * 19)
  }
  post(b, 366, 27, 254)
  windows(b, night)
  fireplace(b)
  // The east eave is lifted over the full width of the attic floor.
  for (const side of [0, 1]) {
    const x = side ? 576 : 24
    const sign = side ? -1 : 1
    const eave = side ? 59 : 112
    hull(b, dark, [
      [x, 26],
      [x + sign * 172, 26],
      [x, eave],
    ])
    line(timber, x, eave - 6, x + sign * 173, 21, 6)
    line(oak, x, eave, x + sign * 173, 27)
  }
  d(edge, 192, 19, 219, 15)
  d('#683646', 193, 30, 216, 3)
  post(b, 162, 41, 57)
  d(edge, 154, 52, 220, 8)
  d('#70424a', 154, 53, 220)
  // The first shelf's table legs, the sill's diagonal iron brackets
  // and the long cantilever under the loft all sit behind the player.
  for (const x of [207, 255]) {
    post(b, x, 207, 254)
    line(timber, x, 225, x + (x === 207 ? 15 : -15), 210, 4)
  }
  for (const x of [296, 340]) {
    d(edge, x, 165, 5, 20)
    line(edge, x, 181, x + (x === 296 ? 12 : -12), 165, 3)
  }
  for (const x of [405, 526]) {
    post(b, x, 117, 149)
    line(timber, x, 147, x + (x === 405 ? 29 : -29), 117, 5)
  }
  basement(b)
  d(dark, 0, 264, 21, 123)
  d(dark, 579, 264, 21, 123)
  roof(b, night)
  for (const [a, z, y] of [
    [198, 268, 205],
    [287, 350, 159],
    [380, 550, 113],
    [24, 576, 254],
    [24, 576, 385],
  ])
    boards(b, a, z, y)
  // The spill from the hearth stops at the floor, leaving the masonry cool.
  for (let j = 0; j < 35; j++) {
    const r = 110 - j * 3
    for (let y = 235 - r; y < Math.min(254, 235 + r); y++) {
      const w = round(sqrt(r * r - (235 - y) ** 2))
      d('#ff7d3205', 393 - w, y, w * 2)
    }
  }
  for (let j = 0; j < 27; j++) {
    d('#100f230b', 24, 275, 552, 55 - j * 2)
    d('#100f230b', 24, 274, 81 - j * 3, 111)
    d('#100f230b', 576 - (81 - j * 3), 274, 81 - j * 3, 111)
  }
  d(gilt, 367, 304, 10, 13)
  d(cream, 369, 305, 6, 10)
  halo(b.ctx, 372, 311, 56, '#ff9653')
  return finish()
}

function ring({ d, disk }, x, y) {
  d(edge, x - 4, y - 7, 9, 15)
  disk(gold, x, y, 5)
  disk(timber, x, y, 3)
  d(cream, x - 2, y - 5, 4)
}

// A brass pull in the cellar slides the bookcase into its pocket.
// The concealed blue instrument continues to turn after the visit.
function bookcase(b, slide, t) {
  const { d, line, disk, ctx } = b
  const down = round(19 * slide)
  for (let y = 278 + (down % 6); y < 334 + down; y += 6) {
    d(timber, 489, y, 3, 5)
    d(gilt, 490, y + 1, 1, 4)
    d(oak, 490, y + 5)
  }
  ring(b, 490, 334 + down)
  if (!slide) halo(ctx, 490, 334, 28, '#f79b53')
  else {
    disk('#9af6fb', 490, 334 + down, 2)
    halo(ctx, 490, 334 + down, 26, '#61ddfc')
  }
  if (slide) {
    disk(dark, 490, 212, 24)
    disk(gilt, 490, 212, 21)
    disk('#162245', 490, 212, 19)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      d(cream, 490 + cos(a) * 16, 212 + sin(a) * 16)
    }
    const a = 0.6 * t
    line('#447b9a', 490, 212, 490 + 12 * cos(a), 212 + 12 * sin(a))
    disk('#9af6fb', 490 + 12 * cos(a), 212 + 12 * sin(a), 3)
    disk(cream, 490, 212, 5)
    disk('#162245', 492, 210, 4)
    halo(ctx, 490, 212, 48, '#61ddfc')
  }
  const x = 490 + round(53 * slide)
  const spines = ['#a3544a', '#764454', '#588380', '#cea362', '#745564']
  d(dark, x - 25, 174, 51, 80)
  d('#3b243a', x - 22, 175, 45, 78)
  for (let j = 0; j < 4; j++) {
    const y = 191 + 18 * j
    d(oak, x - 24, y, 49, 3)
    for (let i = 0; i < 8; i++) {
      if (i === 6 && j === 0) continue
      const h = 10 + ((i * 7 + j) % 5)
      const u = x - 20 + 5 * i
      d(spines[(i + j * 3) % 5], u, y - h, 4, h)
      d('#ecab7777', u, y - h + 2, 4, 1)
      if (i % 2 === 0) d('#d68c5d', u + 1, y - 3, 2)
    }
  }
  d(oak, x - 26, 172, 53, 4)
  if (!slide) {
    const y = 183 + sin(t * 2.5)
    hull(b, '#eed3a2', [
      [x + 10, 180],
      [x + 19, y],
      [x + 24, y - 3],
      [x + 19, y + 3],
      [x + 10, 184],
    ])
    d('#dca371', x + 24, 215, 1, 36)
  }
}

function cradle(b, running, t) {
  const { d, disk, line, ctx } = b
  const dy = running ? round((1 - cos(t * 1.8)) * 9) : 0
  d(edge, 421, 107, 76, 6)
  d(oak, 422, 107, 74, 2)
  for (const x of [430, 490]) {
    d(edge, x - 2, 69, 6, 39)
    d('#97534d', x, 69, 3, 39)
  }
  d(edge, 426, 66, 69, 5)
  d('#be745b', 427, 66, 67)
  const angle = dy / 6
  for (const x of [439, 482]) {
    disk(dark, x, 67, 7)
    disk(gilt, x, 67, 5)
    disk(timber, x, 67, 4)
    line(gold, x - 4 * cos(angle), 67 - 4 * sin(angle), x + 4 * cos(angle), 67 + 4 * sin(angle))
  }
  d(gold, 439, 61, 44)
  d(gold, 433, 67, 1, 10 + dy)
  d(gold, 488, 67, 1, 28 - dy)
  d('#536171', 485, 95 - dy, 7, 8)
  d('#bdc8c8', 485, 95 - dy, 2, 7)
  const y = 77 + dy
  d('#bd6f4b', 425, y, 18, 10)
  d(gold, 424, y, 20, 2)
  d(timber, 425, y + 7, 18, 2)
  d(cream, 428, y - 2, 8, 2)
  if (running) halo(ctx, 434, y, 21, '#ff9b40')
}

let picture, moonlit
export function lodge(ctx, g) {
  if (!picture || moonlit !== g.night) {
    picture = room(g.night)
    moonlit = g.night
  }
  ctx.drawImage(picture, 0, -18)
  const t = g.reduced ? 1.45 : g.time
  const b = brush(ctx)
  fire(b, t)
  const elapsed = g.reduced ? 2 : g.time - (g.foundAt.shelf ?? -2)
  bookcase(b, g.finds.has('shelf') ? smooth(elapsed / 1.1) : 0, t)
  if (g.finds.has('card')) {
    // Hang the returned postcard just below the window seat.
    b.d(dark, 308, 177, 29, 20)
    b.d('#ffda97', 309, 178, 27, 18)
    b.d('#193945', 311, 180, 23, 14)
    for (let i = 0; i < 28; i++) b.d('#c48852', 321 + 6 * cos(i * 0.225), 187 + 6 * sin(i * 0.225))
    b.d('#ffcc70', 320, 187, 3, 2)
  }
  cradle(b, g.finds.has('model'), t)
  // Keep the glints inside the middle glass so they pass behind the frame.
  for (let i = 0; i < 6; i++)
    b.d(g.night ? '#aad8f9' : '#ffd697', 274 + 4 * sin(i * 1.7 + t), 126 + i * 3, 3 + sin(i + t) * 2)
  for (let i = 0; i < 17; i++) {
    const x = 182 + b.rnd() * 160 + 6 * sin(t * 0.7 + i)
    const y = 139 + ((b.rnd() * 100 + t * 4) % 100)
    if (Math.abs(y - 159) < 6 || Math.abs(y - 205) < 6) continue
    b.d(g.night ? '#b3cbdf99' : '#ffcc8888', x, y)
  }
}
