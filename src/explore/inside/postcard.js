import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../art/brush.js'
import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { water } from '../scenery/water.js'
import { woodcut } from '../scenery/woodcut.js'

const { cos, sin, PI, round } = Math
const ink = '#111832'
const deep = '#173049'
const light = '#ffefb1'
const gold = '#f8b568'
const paper = '#efd6a4'

function ring({ d }, x, y, radius, color) {
  for (let i = 0; i < 8 * radius; i++) {
    const a = (PI * i) / (4 * radius)
    d(color, x + radius * cos(a), y + radius * sin(a))
  }
}

// Eight little boats. Only one of the windows is still lit.
function wheel(b) {
  const { d, disk, line } = b
  const x = 115,
    y = 68
  for (let i = 0; i < 16; i++) {
    const a = (i * PI) / 8 - 0.14
    line(i % 2 ? '#376369' : deep, x, y, x + 52 * cos(a), y + 52 * sin(a))
  }
  for (const radius of [15, 42, 48, 51, 52]) ring(b, x, y, radius, radius === 52 ? gold : deep)
  for (const side of [-1, 1]) {
    line(ink, x - 2, y, x + 27 * side - 2, 132, 5)
    line('#ac6650', x + side * 2, y, x + 29 * side, 132)
  }
  disk(ink, x, y, 8)
  ring(b, x, y, 6, '#c0895f')
  disk(gold, x, y, 3)
  d(light, x - 1, y - 2, 2, 4)
  d(light, x - 2, y - 1, 4, 2)
  for (let i = 0; i < 8; i++) {
    const a = (i * PI) / 4 - 0.14
    const u = round(x + 52 * cos(a)),
      v = round(y + 52 * sin(a))
    const lit = i === 7
    d(ink, u - 1, v, 3, 6)
    d(light, u, v)
    d(ink, u - 7, v + 4, 15, 2)
    d(ink, u - 5, v + 5, 11, 10)
    d(ink, u - 6, v + 10, 13, 4)
    d(lit ? '#c95840' : '#427278', u - 5, v + 3, 11, 2)
    d(lit ? '#db563b' : '#30606a', u - 5, v + 10, 11, 3)
    d(lit ? gold : '#6fa69c', u - 5, v + 10, 11)
    for (const dx of [-4, 1]) d(lit ? light : '#508082', u + dx, v + 6, 4, 3)
    if (lit) halo(b.ctx, u, v + 7, 18, '#ff983f')
  }
}

function willow(b, x, side) {
  const { d, disk, rnd } = b
  const stem = x + 11 * side
  limb(b, ink, [
    [x, 134, 12],
    [stem, 102, 6],
    [x - side * 5, 44, 9],
    [x, 13, 12],
  ])
  limb(b, ink, [
    [stem, 99, 5],
    [x + side * 31, 66, 4],
    [x + side * 42, 28, 1],
  ])
  for (let i = 0; i < 11; i++) {
    const u = x - side * 15 + side * i * 6
    const v = 12 + 16 * sin(i * 0.38) + rnd() * 10
    for (let j = 0; j < 10; j++) {
      const a = u + 14 * rnd() - 7
      const h = 11 + 31 * rnd()
      d(deep, a, v, 1, h)
      for (let k = v; k < v + h; k += 3 + rnd() * 4) d(rnd() > 0.5 ? '#2f675f' : deep, a - 1, k, 3, 3)
    }
    disk(ink, u, v - 7, 13, 19)
    disk('#16454b', u, v - 14, 14, 15)
  }
}

function fair() {
  const cut = woodcut(304, 174, 4337)
  const { b } = cut
  const { d, line, disk, rnd } = b
  for (let y = 0; y < 132; y++) d(blend('#142646', '#92d7aa', y / 132), 0, y, 304)
  for (let i = 0; i < 95; i++) d('#effecbb0', rnd() * 304, rnd() * 80)
  halo(b.ctx, 208, 56, 53, '#bbffcf')
  disk('#fff6cd', 208, 56, 19)
  for (let i = 0; i < 30; i++) d('#b8ecc44b', rnd() * 304, 60 + rnd() * 40, 5 + rnd() * 31)
  for (let i = 0; i < 3; i++) {
    const color = ['#588b83', '#306775', '#21495d'][i]
    for (let x = 0; x < 304; x++) {
      const y = 87 + i * 13 + sin(x / 21 + i) * 6 + cos(x / 10 + 3 * i) * 3
      d(color, x, y, 1, 133 - y)
      if (rnd() < 0.18) b.pine(x, y + 4, 3 + rnd() * 16, color)
    }
  }
  // Pennants and the striped top of the drowned carousel beyond the piles.
  d(deep, 222, 79, 1, 54)
  hull(b, '#a95547', [
    [223, 79],
    [234, 81],
    [223, 84],
  ])
  for (let i = 0; i < 7; i++) {
    const u = 194 + i * 8
    hull(b, i % 2 ? '#8b5057' : '#d18663', [
      [222, 87],
      [u, 107],
      [u + 8, 107],
    ])
    d(deep, u + 3, 107, 2, 25)
    d(gold, u + 3, 107, 2, 2)
  }
  wheel(b)
  for (let x = 68; x < 239; x += 14) {
    const y = 110 + 8 * sin((PI * (x - 68)) / 154)
    d(ink, x, y, 2, 132 - y)
    line(ink, x, y + 5, x + 14, y + 5 + 2 * cos((PI * (x - 68)) / 154), 2)
    d(light, x, y, 2, 2)
    halo(b.ctx, x, y, 9, gold)
  }
  willow(b, 7, 1)
  willow(b, 291, -1)
  const image = canvas(304, 174)
  const ctx = image.getContext('2d')
  const shore = cut.finish()
  ctx.drawImage(shore, 0, 0)
  const pen = brush(ctx)
  // A broken reflection of the actual print keeps the piles and lamps aligned.
  const tide = { seed: 563, light: '#91c2ac', mid: '#315f68', haze: '#80b79b', near: ink }
  water(ctx, tide, shore, 132, 0)
  for (let i = 0; i < 180; i++) {
    const x = rnd() * 304
    pen.d(Math.abs(x - 208) < 16 ? '#efec99be' : '#7ebcaa75', x, 132 + rnd() * 42, 2 + rnd() * 9)
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 100; j++) {
      const u = rnd() * 73
      const x = side > 0 ? u : 303 - u
      const y = 170 + u * 0.19 - rnd() * 22
      pen.line(ink, x, 174, x + side * 2, y, 2)
      if (j % 8 === 0) pen.d(ink, x + side * 2 - 1, y - 6, 3, 8)
    }
  }
  return image
}

function print() {
  const cut = woodcut(328, 198, 519)
  const { b } = cut
  const { d, disk, rnd } = b
  d('#926046', 0, 1, 328, 197)
  d(paper, 0, 0, 328, 196)
  for (let x = 0; x < 328; x++) {
    d('#cc9867', x, 0, 1, rnd() * 3)
    d('#c49973', x, 196, 1, -rnd() * 3)
    if (rnd() < 0.08) b.ctx.clearRect(x, 0, 2, 1)
  }
  for (let i = 0; i < 620; i++) d('#b1805555', rnd() * 328, rnd() * 198, 1 + rnd() * 4)
  for (let i = 0; i < 26; i++) {
    for (const y of [4, 190]) {
      const x = 9 + i * 12
      hull(b, i % 2 ? '#a55448' : '#406275', [
        [x, y],
        [x + 7, y],
        [x + 4, y + 3],
        [x - 3, y + 3],
      ])
    }
  }
  for (let i = 0; i < 6; i++) {
    b.ctx.clearRect(0, i, 6 - i, 1)
    b.ctx.clearRect(327 - i, 192 + i, i + 1, 1)
    d('#c49063', 6 - i, i)
    d('#936343', 326 - i, 192 + i)
  }
  d('#865745', 10, 10, 308, 178)
  b.ctx.drawImage(fair(), 12, 12)
  // A perforated sunset stamp with Stilt's profile and a cancellation mark.
  const red = '#a84b43'
  d(light, 283, 6, 37, 44)
  for (let i = 0; i < 9; i++) {
    d(light, 284 + 4 * i, 5, 2, 46)
    d(light, 282, 8 + 5 * i, 39, 2)
  }
  d(red, 285, 8, 33, 40)
  disk(gold, 301, 26, 14)
  limb(b, ink, [
    [308, 34, 4],
    [303, 27, 2],
    [307, 19, 2],
    [303, 15, 3],
  ])
  hull(b, ink, [
    [304, 14],
    [287, 17],
    [304, 17],
  ])
  d(light, 302, 14)
  disk(ink, 306, 36, 10, 4)
  for (const y of [41, 44]) d(gold, 288, y, 27)
  for (let j = 0; j < 3; j++)
    for (let x = 250; x < 292; x++) d('#261727ae', x, 26 + j * 4 + sin(x / 4) * 2)
  return cut.finish()
}

let card
export function postcard(ctx, W, H) {
  card ??= print()
  const scale = Math.min(1, (W - 16) / card.width, (H - 16) / card.height)
  const w = round(card.width * scale),
    h = round(card.height * scale)
  ctx.drawImage(card, round((W - w) / 2), round((H - h) / 2), w, h)
}
