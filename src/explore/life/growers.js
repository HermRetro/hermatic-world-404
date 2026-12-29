import { hull, limb } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { lineOf, bag } from './craft.js'
import { tuft, jar } from './fittings.js'
import { hangingLight } from './hearths.js'
import { soffit } from './joinery.js'
const { sin, cos, PI, round, abs } = Math

function bazaar(b, c) {
  const { d, line, disk } = b
  // Round spill of amber light at the back of the market. The fabric
  // ceiling is gathered to the centre ring of the mushroom.
  for (let i = -7; i <= 7; i++) {
    const x = i * 71,
      y = -302 + abs(i) * 22
    const color = i % 2 ? c.shade : '#4b3042'
    hull(b, color, [
      [40, -392],
      [x - 38, y],
      [x + 40, y + 16],
    ])
    line(c.wood, x - 35, y, 39, -391, 3)
    lineOf(b, c.wood, x - 35, y, x + 36, y + 16, 16, 2)
  }
  for (const [x, y] of [
    [-231, -132],
    [-149, -178],
    [-69, -202],
    [11, -196],
    [91, -168],
  ]) {
    disk(c.ink, x, y, 38)
    disk(c.wood, x, y, 35)
    disk(c.dark, x, y, 31)
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3
      disk(c.pine, x + 16 * cos(a), y + 16 * sin(a), 7)
    }
    disk(c.grain, x, y, 6)
    halo(b.ctx, x, y, 69, '#fc774c')
  }
  for (let i = 0; i < 3; i++) {
    const x = -275 + i * 32,
      y = -13 - 7 * (i % 2)
    disk(c.ink, x, y, 18, 14)
    disk(c.wood, x, y, 16, 12)
    d(c.grain, x - 16, y - 5, 32, 3)
    for (let j = 0; j < 14; j++)
      disk([c.red, c.sage, c.rope][i], x + 11 * sin(j * 7), y - 8 - 8 * b.rnd(), 4)
  }
  lineOf(b, c.wood, 8, -334, 305, -196, 27, 2)
  for (let j = 0; j < 5; j++) {
    const f = (j + 0.5) / 5
    const x = 8 + 297 * f,
      y = -334 + 138 * f + 108 * f * (1 - f)
    hangingLight(b, c, x, y, y + 24, '#ff845c')
  }
  for (let i = 0; i < 3; i++) bag(b, c, 230 + i * 27, 0, 12 + 4 * (i % 2))
  d(c.ink, 86, -136, 93, 7)
  d(c.wood, 87, -135, 91, 3)
  for (const x of [94, 168]) b.line(c.wood, x, -131, x, -155, 3)
  for (let i = 0; i < 4; i++)
    jar(b, c, 99 + i * 22, -136, [c.wood, c.red, c.pine, c.grain][i], 12 + 7 * sin(i))
}
function nursery(b, c, p) {
  const { d, disk } = b
  // Living roots form a vault. A trail of their smaller fruiting bodies
  // leads from the watering cans to the growing beds.
  for (const dir of [-1, 1]) {
    const path = [
      [dir * 287, 0, 38],
      [dir * 302, -87, 32],
      [dir * 255, -221, 19],
      [dir * 182, -294, 14],
      [dir * 24, -370, 9],
      [0, -454, 17],
    ]
    for (const [r, col] of [
      [1, c.ink],
      [0.79, c.iron],
      [0.46, c.pine],
    ]) {
      limb(
        b,
        col,
        path.map(([x, y, w]) => [x, y, w * r]),
      )
    }
  }
  for (let i = 0; i < 27; i++) {
    const x = -370 + i * 28,
      y = soffit(p, x) + 6
    const len = round(17 + 79 * b.rnd())
    for (let j = 0; j < len; j++) d(c.pine, x + 5 * sin(j * 0.08 + i), y + j, 2)
    disk(c.pine, x + 5 * sin(len * 0.08 + i), y + len, 4, 6)
  }
  for (const [x, y, r] of [
    [-289, -21, 19],
    [-253, -45, 30],
    [-203, -27, 23],
    [-173, -16, 10],
    [-57, -45, 26],
    [270, -39, 21],
    [294, -22, 16],
  ]) {
    d(c.steel, x - 3, y, 7, -y)
    d(c.ice, x - 2, y, 2, -y)
    disk(c.pine, x, y, r, r * 0.53)
    disk(c.sage, x, y + 3, r - 2, r * 0.25)
    disk(c.ice, x - 3, y - r * 0.35, 3, 2)
    halo(b.ctx, x, y, 61, '#69ffba')
  }
  for (const x of [-299, -253, -201, -71, 283]) tuft(b, c, x, 0, 16)
  for (const [x, y] of [
    [-98, -230],
    [112, -187],
    [5, -319],
  ]) {
    d(c.wood, x - 2, -475, 4, y + 475)
    disk(c.pine, x, y, 12, 23)
    disk(c.sage, x, y + 4, 9, 17)
    disk(c.ice, x, y + 8, 3, 10)
    halo(b.ctx, x, y, 87, '#55edca')
  }
}
function greenhouse(b, c, p) {
  const { d, line, disk } = b
  for (let i = 0; i <= 485; i++) {
    d(blend('#242548', '#427985', i / 485), -360, i - 485, 756)
  }
  // Cast ribs curve over the dome. Reeded glass obscures the desert
  // glare, with only the silhouettes of the next planting bay visible.
  for (let i = -5; i <= 5; i++) {
    const x = 71 * i + 16,
      y = soffit(p, x)
    limb(b, c.iron, [
      [x, 0, 6],
      [x, -238, 6],
      [x * 0.86, -341, 5],
      [x * 0.53, -419, 4],
      [x * 0.29, -501, 3],
    ])
    line(c.steel + '74', x + 7, -236, x + 7, y)
    for (let j = 0; j < 4; j++) line(c.ice + '21', x - 23, -202 - 52 * j, x + 19, -256 - 52 * j, 3)
  }
  for (let j = 0; j < 4; j++) lineOf(b, c.iron, -340, -78 - 104 * j, 376, -77 - 104 * j, -31, 6)
  for (let i = -6; i <= 6; i++) {
    const x = i * 57,
      v = -74 - b.rnd() * 168
    d('#234457', x - 3, v, 7, -v)
    for (let j = 0; j < 4; j++) {
      const s = j % 2 ? -1 : 1
      const y = v + j * 23
      hull(b, '#234457', [
        [x, y + 14],
        [x + 22 * s, y - 23],
        [x + 42 * s, y - 18],
        [x + 17 * s, y + 2],
      ])
    }
  }
  for (const [x, y] of [
    [-158, -255],
    [46, -220],
    [158, -316],
    [301, -87],
  ]) {
    const v = soffit(p, x) - 14
    for (const q of [-1, 1]) line(c.ink, x + q * 5, v, x + q * 17, y, 2)
    tuft(b, c, x, y, 29)
    hull(b, c.wood, [
      [x - 21, y],
      [x + 21, y],
      [x + 12, y + 20],
      [x - 12, y + 20],
    ])
    d(c.grain, x - 22, y, 44, 4)
    for (let j = 0; j < 27; j++) disk(j % 2 ? c.pine : c.sage, x + 19 + 4 * sin(j), y + j * 2, 3)
  }
  for (const x of [-176, 58, 285]) {
    const y = x === 58 ? -112 : -171
    limb(b, '#295044', [
      [x, 0, 7],
      [x - 16, y * 0.53, 6],
      [x, y, 4],
    ])
    for (let i = 1; i <= 3; i++) {
      const s = i % 2 ? -1 : 1
      const u = x - 12,
        v = (y * i) / 4
      hull(b, c.pine, [
        [u, v],
        [u + 12 * s, v - 33],
        [u + 45 * s, v - 42],
        [u + 28 * s, v - 15],
      ])
      line(c.sage, u, v, u + 39 * s, v - 38)
    }
    for (let i = 0; i < 7; i++) {
      const a = (2 * PI * i) / 7
      disk(c.pine, x + 15 * cos(a), y + 15 * sin(a), 13)
      disk(i % 2 ? c.steel : c.ice, x + 14 * cos(a), y + 14 * sin(a), 10)
    }
    disk(c.grain, x, y, 10)
    disk(c.rope, x, y, 6)
    halo(b.ctx, x, y, 96, '#8ff8ff')
  }
  tuft(b, c, -66, 0, 29)
  hangingLight(b, c, 116, -493, -155, '#8afaf9')
}
export function growers(b, c, p) {
  if (p.plan === 'bazaar') bazaar(b, c)
  if (p.plan === 'mycelium') nursery(b, c, p)
  if (p.plan === 'terrarium') greenhouse(b, c, p)
}
