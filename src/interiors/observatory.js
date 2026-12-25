import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, violet, peach, cream } from '../art/brush.js'
import { desk, mural } from './buildings.js'
import { shelf, star } from './details.js'
import { beam, blocks, bloom, deck, flicker, lantern, post, rings } from './rooms/craft.js'
import { pot } from './rooms/joinery.js'
import { emit } from '../lighting/lights.js'
import { cool } from '@hermretro/hermatic-engine/rendering/batch'
import { sightsOf, spacing } from './visit.js'
import { field } from './rooms/eyepiece.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const copper = '#b75f52'

function porthole(b, x, y, night) {
  const { d, disk, line, pine } = b
  for (const [r, c] of [
    [32, ink],
    [30, '#67516b'],
    [27, '#f99c66'],
    [25, ink],
    [23, night ? '#343c72' : '#b36580'],
  ])
    disk(c, x, y, r)
  for (let i = -22; i <= 22; i++) {
    const depth = Math.floor(Math.sqrt(23 * 23 - i * i))
    const ridge = Math.max(
      -depth,
      Math.min(depth, Math.round(-7 + Math.abs(i + (x % 13) - 6) * 0.64 + 4 * S(i * 0.25 + x))),
    )
    d(night ? '#818eb0' : '#ffbe92', x + i, y + ridge, 1, depth - ridge)
    if (depth > ridge + 3) d('#394062', x + i, y + ridge + 3, 1, depth - ridge - 3)
  }
  for (let i of [-11, -3, 9]) pine(x + i, y + 16, 11 + 5 * S(i + x), ink)
  b.view?.(x - 23, y - 23, 47, 47, (j) => 23 - R(Math.sqrt(529 - (j - 23) ** 2)))
  for (let i = 0; i < 12; i++) d(peach, x + 28 * S(i * 0.524) - 1, y + 28 * C(i * 0.524) - 1, 2, 2)
  line(ink, x - 24, y, x + 22, y, 2)
  line(ink, x, y - 24, x, y + 22, 2)
  star(b, x - 7, y - 14, 1)
  bloom(b, x, y, 35, night ? '#6a9cff' : '#ffa369')
}

function lobby(b, floor, night) {
  const { d } = b
  blocks(b, 7, -136, 472, 140, ['#23213f', '#292745', '#40395b', '#4e4160'])
  for (let x of [18, 100, 170, 288, 368, 465]) {
    post(b, x, -135, 0)
    d('#464069', x - 4, -124, 9, 110)
    d('#887598', x - 4, -124, 2, 110)
    d('#bc826d', x - 2, -124, 1, 110)
    for (let i of [-119, -21]) {
      d(ink, x - 9, i, 19, 7)
      d('#ad6461', x - 8, i + 1, 17, 4)
      d(peach, x - 8, i + 1, 15)
    }
  }
  porthole(b, 58, -72, night)
  porthole(b, 330, -82, night)
  porthole(b, 433, -74, night)
  mural(b, 229, -79)
  desk(b, 229, 0)
  shelf(b, 402, 0, 2)
  pot(b, 446, 0)
  beam(b, 30, -23, 58)
  for (let i of [37, 79]) post(b, i, -19, 0)
  for (let i = 0; i < 4; i++) {
    d(ink, 41 + i * 2, -28 - i * 5, 36, 6)
    d(i % 2 ? '#52777f' : '#ae4c51', 43 + i * 2, -27 - i * 5, 32, 4)
    d(peach, 47 + i * 2, -26 - i * 5, 25, 2)
  }
  for (let x of [97, 286, 368]) lantern(b, x, -130, -89)
  deck(b, floor, true)
  blocks(b, 9, 15, 468, 61)
  for (let j = 0; j < 4; j++) d('#11172f54', 9, 25 + j * 12, 469, 55 - j * 12)
}

function glass(b, night) {
  const { d, rnd, line } = b
  const sky = night
    ? ['#121831', '#192147', '#222d57', '#2e386a', '#404675', '#525382', '#706292']
    : ['#1a1f45', '#25264d', '#38345e', '#513d69', '#754e74', '#aa6279', '#e48a7b']
  for (let i = 0; i <= 174; i++) {
    const w = R(214 * Math.sqrt(1 - (i * i) / (174 * 174))),
      y = -144 - i
    d(ink, 243 - w - 6, y, 2 * w + 13)
    d(sky[6 - Math.floor(i / 25)], 243 - w, y, w * 2 + 1)
    if (i % 25 < 4) for (let j = -w; j < w; j += 4) d('#17163331', 243 + j + (i % 2) * 2, y)
  }
  for (let x = 44; x < 443; x++) {
    const h = 23 + 13 * S(x * 0.043) + 7 * C(x * 0.16) + rnd() * 4
    d('#56507c', x, -144 - h, 1, h)
    d(night ? '#8b8ab0' : '#f3b28f', x, -144 - h, 1, 1 + rnd() * 3)
    d('#242747', x, -145 - h * 0.63, 1, 1 + h * 0.63)
  }
  for (let i = 0; i < 257; i++) {
    const a = rnd() * Math.PI,
      r = Math.sqrt(rnd())
    const x = 243 + 198 * r * C(a),
      y = -156 - 149 * r * S(a)
    if (i % 23 === 0) star(b, x, y, 2, '#ebe7f0')
    else d(i % 3 ? '#8996c0' : cream, x, y)
  }
  b.view?.(29, -318, 429, 174, (j) => 214 - R(214 * Math.sqrt(1 - ((174 - j) / 174) ** 2)))
  for (let i = 0; i <= 174; i++) {
    const w = 214 * Math.sqrt(1 - (i * i) / (174 * 174)),
      y = -144 - i
    for (const n of [-1, -0.71, -0.33, 0.33, 0.71, 1]) {
      const x = 243 + n * w
      d(ink, x - 4, y, 9)
      d('#655679', x - 2, y, 5)
      d(n === 1 || n === -1 ? peach : '#ab7788', x - 2, y, 1)
      if (i % 19 < 3) d(copper, x - 3, y, 7)
    }
  }
  for (let i of [0.53, 0.83]) {
    let a = 243 - 214 * i
    for (let j = 0; j < 80; j++) {
      const x = 243 - 214 * i * C(((j + 1) * Math.PI) / 80)
      const y = -144 - 174 * i * S((j * Math.PI) / 80)
      const v = -144 - 174 * i * S(((j + 1) * Math.PI) / 80)
      line('#302844', a - 1, y - 1, x - 1, v - 1, 4)
      line('#b37972', a, y, x, v)
      a = x
    }
  }
  beam(b, 223, -324, 41)
  for (let x = 34; x <= 452; x += 12) {
    d(ink, x, -168, 4, 24)
    d('#85718b', x + 1, -168, 1, 24)
  }
  beam(b, 26, -171, 434)
}

function telescope(b) {
  const { d, line, disk } = b
  for (let side of [-1, 1]) {
    line(ink, 237, -200, 237 + side * 37, -151, 8)
    line(copper, 239, -200, 239 + side * 37, -149, 4)
    line(peach, 240, -200, 240 + side * 37, -148, 2)
    d(ink, 233 + side * 37, -150, 16, 6)
    d(peach, 234 + side * 37, -149, 14, 2)
  }
  line(ink, 217, -170, 260, -170, 5)
  line(copper, 218, -169, 260, -169, 2)
  // A stepped drawtube, objective lens, sight and support trunnion.
  for (let i = 0; i <= 117; i++) {
    const h = i < 6 ? 16 : i < 29 ? 10 : i < 75 ? 20 : i < 99 ? 27 : 36
    const x = 181 + i,
      y = -174 - i * 0.56 - h / 2
    const band = i % 23 < 4 || i > 112
    d(ink, x, y - 3, 2, h + 6)
    d(band ? '#723546' : '#984756', x, y, 1, h)
    d(band ? '#e88945' : '#c46745', x, y, 1, h * 0.74)
    d(band ? cream : '#ffa952', x, y + 2, 1, h * 0.32)
    d(band ? peach : '#fed47a', x, y + 2, 1, 2)
    if (i % 8 === 4) d('#f0ae79', x, y + h - 4, 1, 2)
  }
  rings(
    b,
    299,
    -240,
    [
      [9, ink],
      [7, '#57acc2'],
      [4, '#acf4ee'],
    ],
    2,
  )
  line(ink, 247, -226, 271, -240, 5)
  line(peach, 247, -226, 271, -240, 2)
  for (const [r, c] of [
    [15, ink],
    [13, peach],
    [11, copper],
    [7, ink],
    [4, '#ffa858'],
  ])
    disk(c, 241, -200, r)
  bloom(b, 299, -240, 32, '#54ebff')
}

export function observatory(b, place, night) {
  const { d, disk } = b
  const [base, upper] = place.floors
  lobby(b, base, night)
  glass(b, night)
  telescope(b)
  post(b, 112, -215, -144)
  beam(b, 87, -152, 51)
  for (let i = 1; i <= 3; i++) {
    for (let j = 0; j < 96; j++) {
      const a = (j * Math.PI) / 48
      d('#d5856c', 112 + 14 * i * C(a), -211 + 7 * i * S(a))
    }
  }
  disk('#e07946', 112, -211, 12)
  disk('#ffcb6a', 112, -213, 10)
  disk(cream, 110, -216, 6)
  bloom(b, 112, -211, 42)
  shelf(b, 342, -144, 2)
  pot(b, 342, -182)
  deck(b, upper, true)
}

export function observatoryLife(b, g, t) {
  const { disk } = b
  for (let x of [97, 286, 368]) flicker(b, x, -89, t)
  const near = Math.abs(g.hero.x - 190) < 24 && g.hero.y <= -144
  emit(b.ctx, 299, -240, near ? 73 : 40, cool)
  star(b, 298, -245, near ? 5 : 2)
  for (let j = 0; j < 3; j++) {
    const a = t * (0.21 + j * 0.18) + j * 2.1
    const x = 112 + 14 * (j + 1) * C(a),
      y = -211 + 7 * (j + 1) * S(a)
    disk(ink, x, y, 4 + j)
    disk(['#69d7c6', '#ad83c9', '#ff9571'][j], x, y, 3 + j)
    b.d(cream, x - 2, y - 2, 2, 2)
    if (j === 2) b.d(peach, x - 8, y, 17)
  }
  flicker(b, 112, -211, t, 55)
  for (let i = 0; i < 7; i++) {
    const a = i * 1.73,
      r = 1 + S(t * 2 + i)
    star(b, 243 + 149 * C(a), -247 - 39 * S(a), 1 + R(r), '#cce9ff')
  }
}

let eyepiece, frame, frameRadius
const radius = 88
export function lens(ctx, b, layout, g, t) {
  const { W, H, night } = layout,
    { d, disk } = b
  const x = R(W / 2),
    y = R(H * 0.52),
    r = Math.floor(Math.min((W - 40) / 2, H * 0.27))
  d('#0c1026', 0, 0, W, H)
  if (frameRadius !== r) {
    const mid = r + 10
    frame = canvas(2 * mid + 1, 2 * mid + 1)
    const rim = brush(frame.getContext('2d'))
    rings(rim, mid, mid, [
      [r + 10, '#704154'],
      [r + 8, peach],
      [r + 6, '#3a2944'],
      [r + 3, ink],
    ])
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24
      rim.d(i % 3 ? violet : cream, mid + (r + 5) * C(a), mid + (r + 5) * S(a), 2, 2)
    }
    frameRadius = r
  }
  ctx.drawImage(frame, x - r - 10, y - r - 10)
  if (!eyepiece) {
    eyepiece = canvas(177, 177)
    const glass = eyepiece.getContext('2d')
    glass.translate(radius, radius)
    for (let j = -radius; j <= radius; j++) {
      const w = Math.floor(Math.sqrt(radius * radius - j * j))
      glass.rect(-w, j, 2 * w + 1, 1)
    }
    glass.clip()
  }
  field(brush(eyepiece.getContext('2d')), g, t, night)
  ctx.drawImage(eyepiece, x - r, y - r, r * 2 + 1, r * 2 + 1)
  const index = R(g.room.scope.x / spacing)
  const sights = sightsOf(g)
  for (let side of [-1, 1]) {
    if (!sights[index + side]) continue
    for (let j = 0; j <= 5; j++) d(peach, x + side * (r + 12 + j), y - 5 + j, 2, 11 - 2 * j)
  }
  for (let j = 0; j < sights.length; j++)
    disk(j === index ? cream : violet, x + (j - (sights.length - 1) / 2) * 12, y + r + 18, 2)
}
