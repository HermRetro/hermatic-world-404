import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { wheel, lineOf } from './craft.js'

const { sin, cos, round, PI } = Math

// A masonry drum. The courses narrow as they wrap away from the viewer.
export function lanternRoom(b, c) {
  const { d, line, disk, rnd } = b
  const ash = blend(c.iron, c.ink, 0.41)
  for (let j = 0; j < 36; j++) {
    const y = -560 + j * 16
    for (let i = -8; i < 8; i++) {
      const angle = ((i + (j % 2) / 2) * PI) / 16
      const x = round(266 * sin(angle))
      const z = round(266 * sin(angle + PI / 16))
      if (z <= x) continue
      const face = blend(c.ink, ash, 0.44 + 0.56 * cos(angle) - rnd() * 0.13)
      d(face, x, y, z - x - 1, 15)
      d(c.steel + '24', x, y, z - x - 1)
    }
  }
  for (const y of [-85, -253, -395]) {
    d(c.ink, -264, y, 528, 9)
    d(c.iron, -264, y + 2, 528, 4)
    for (let x = -255; x < 266; x += 29) disk(c.steel, x, y + 3, 1)
  }
  // A pair of red bands lines up with the painted courses on the outside.
  for (const y of [-76, -56]) d('#a3424652', -260, y, 520, 15)
  for (const [x, y] of [
    [-114, -147],
    [187, -132],
    [-210, -335],
    [44, -283],
  ]) {
    for (const [radius, col] of [
      [31, c.ink],
      [28, c.iron],
      [25, c.steel],
      [23, c.ink],
      [20, c.pine],
      [17, c.iron],
    ])
      disk(col, x, y, radius)
    for (let j = 0; j < 8; j++)
      disk(c.rope, x + round(27 * cos((j * PI) / 4)), y + round(27 * sin((j * PI) / 4)), 1)
    line(c.ice, x - 12, y + 2, x + 2, y - 12, 2)
    line(c.steel, x - 9, y + 8, x + 8, y - 9)
  }
  // Pendulum cables link the governor to the gear train at the keeper's feet.
  for (const x of [-57, -32]) {
    d(c.ink, x - 1, -405, 3, 370)
    d(c.grain, x, -405, 1, 370)
  }
  for (const x of [68, 145]) {
    d(c.ink, x - 4, -424, 9, 422)
    d(c.iron, x - 2, -422, 5, 422)
    d(c.steel, x - 1, -422, 1, 422)
    for (let i = -404; i < 0; i += 42) d(c.grain, x - 3, i, 7, 2)
  }
  for (const side of [-1, 1]) {
    const u = side * 235
    d(c.ink, u - 6, -542, 13, 542)
    d(c.iron, u - 5, -542, 7, 542)
    line(c.iron, u, -304, u - side * 64, -388, 8)
    lineOf(b, c.rope, u, -416, u - side * 128, -415, 15, 1)
  }
  d(c.ink, -237, -527, 475, 10)
  for (let i = -4; i <= 4; i++) {
    const x = i * 49
    d(c.ink, x - 24, -515, 49, 103)
    d(c.iron, x - 22, -512, 44, 97)
    d(c.steel + '71', x - 22, -504, 44, 74)
    line(c.ice + '60', x - 22, -450, x + 18, -502, 2)
  }
  for (const y of [-520, -422]) {
    d(c.ink, -260, y, 520, 7)
    d(c.grain, -250, y, 500, 2)
  }
  for (const x of [-208, -161]) {
    d(c.ink, x, -26, 5, 26)
    d(c.wood, x, -24, 3, 24)
  }
  d(c.ink, -214, -28, 62, 6)
  d(c.rope, -212, -27, 58, 2)
  for (let i = 0; i < 3; i++) {
    const x = -204 + i * 16
    disk(c.pine, x, -34, 7)
    d(c.steel, x - 4, -44, 9, 7)
    d(c.grain, x - 5, -45, 11, 3)
    d(c.ice, x - 3, -38, 2, 6)
  }
}

// The beam turns in the lantern gallery above the stairs. Downstairs the
// keeper winds the same axle and the brass weights rise in opposite directions.
export function beacon(b, c, t, open) {
  const { d, line, disk, ctx } = b
  const cycle = open ? t * 0.78 : 0
  const beam = sin(cycle) * 239
  if (open)
    hull(b, '#fff2a152', [
      [0, -475],
      [beam, -509],
      [beam, -423],
      [0, -456],
    ])
  for (const x of [-57, -32]) {
    const y = -193 + (x === -57 ? 1 : -1) * 91 * sin(cycle * 0.78)
    disk(c.ink, x, y, 9)
    d(c.ink, x - 9, y, 19, 28)
    d(c.wood, x - 7, y - 2, 15, 28)
    d(c.grain, x - 6, y, 4, 23)
    d(c.rope, x - 7, y + 20, 14, 3)
  }
  wheel(b, c, -44, -31, 21, cycle)
  for (const [x, y, r, s] of [
    [109, -106, 33, 1],
    [93, -49, 24, -1.4],
    [135, -27, 21, 1.6],
  ])
    wheel(b, c, x, y, r, s * cycle)
  d(c.ink, 57, -34, 105, 34)
  d(c.wood, 60, -32, 99, 30)
  d(c.grain, 61, -31, 96, 2)
  wheel(b, c, 108, -23, 17, cycle)
  for (const side of [-1, 1]) {
    d(c.ink, 45 * side - 3, -503, 8, 85)
    line(c.grain, 46 * side, -502, 46 * side, -420, 2)
  }
  for (const y of [-505, -436]) {
    d(c.ink, -53, y, 107, 11)
    d(c.grain, -48, y + 1, 96, 5)
    d(c.wood, -47, y + 4, 95, 3)
  }
  const light = open ? '#fff1a5' : '#80d7c7'
  disk(c.ink, 0, -466, 38)
  for (let i = -7; i <= 7; i++) {
    const r = round(Math.sqrt(34 * 34 - i * i * 16))
    d(i % 2 === 0 ? c.pine : c.steel, -r, -467 + 4 * i, r * 2 + 1, 4)
    d(light, -r + 4, -467 + 4 * i, r * 2 - 7, 1)
  }
  disk(light, round(sin(cycle) * 14), -467, 12, 20)
  halo(ctx, 0, -466, open ? 149 : 73, light)
}
