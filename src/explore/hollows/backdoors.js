import { hull } from '../../lands/kit/behind/marks.js'
import { blend } from '../scenery/palettes.js'
import { lineOf, note } from '../life/craft.js'

const { sin, round } = Math

// The missing sorting office shares its eaves with the original
// roadside letterbox. Its right-hand footing runs down to the bank.
function postscript(b, c, p, ground) {
  const { d, line } = b
  const red = blend(c.shade, c.red, 0.55)
  const brick = blend(c.grain, c.red, 0.6)
  // The old mail fence follows the bank back toward the bakery.
  for (let x = -106; x < -28; x++) {
    const y = ground(x)
    for (const row of [7, 15]) d(c.shade, x, y - row, 1, 3)
    if ((x + 106) % 22 === 0) {
      d(c.dark, x, y - 21, 5, 24)
      d(c.wood, x + 1, y - 20, 2, 22)
      d(c.grain, x, y - 21, 5)
    }
  }
  d(c.ink, -33, -53, 64, 68)
  for (let i = 0; i < 9; i++) {
    d(c.shade, -31, -49 + i * 6, 60, 5)
    d(c.wood, -31, -49 + i * 6, 60)
  }
  d(c.ink, -19, -47, 37, 54)
  d(c.grain, -17, -46, 32, 3)
  d(c.dark, -13, -41, 27, 44)
  d(c.ink, -9, -38, 22, 46)
  hull(b, red, [
    [1, -37],
    [14, -41],
    [14, 5],
    [1, 1],
  ])
  d(c.wood, 4, -34, 7, 31)
  d(p.light, 4, -18, 2, 3)
  d(c.ink, -30, -34, 10, 17)
  d(c.rope, -28, -32, 6, 13)
  d(c.wood, -29, -27, 8, 2)
  for (const x of [-32, 27]) {
    d(c.ink, x, -48, 5, 61)
    d(c.wood, x + 1, -46, 2, 60)
  }
  line(c.ink, -40, -47, -31, -37, 3)
  line(c.wood, -40, -47, -31, -37)
  d(c.ink, -43, -51, 79, 6)
  hull(b, c.ink, [
    [-44, -50],
    [-22, -80],
    [14, -80],
    [36, -50],
  ])
  for (let i = 0; i < 6; i++) {
    const x = -42 + i * 4,
      y = -56 - i * 5,
      w = 76 - i * 8
    d(c.ink, x - 1, y - 1, w + 2, 7)
    d(red, x, y, w, 5)
    d(c.shade, x, y + 4, w)
    d(brick, x + 1, y, w - 3)
    for (let j = 8 + (i % 2) * 6; j < w; j += 10) d(c.shade, x + j, y + 1, 1, 4)
  }
  d(c.ink, -23, -84, 39, 5)
  d(brick, -22, -83, 36, 2)
  note(b, { ...c, cloth: c.rope }, -4, -57)
}

// The night entrance is one of the drums already in the laundry.
// In daylight the crescent is a patch on the hanging linen.
function laundry(b, c, open, t) {
  const { d, disk } = b
  disk(c.iron, 0, -38, 32)
  disk(c.steel, 0, -38, 28)
  disk(c.ink, 0, -38, 23)
  if (open) {
    d(c.ink, -17, -37, 35, 42)
    disk(c.iron, -32, -35, 9, 23)
    disk(c.steel, -32, -35, 7, 21)
    disk(c.dark, -32, -35, 5, 18)
    d(c.wood, -12, -11, 19, 2)
    d(c.shade, -17, -7, 31, 4)
  } else {
    const x = round(sin(t) * 2)
    d(c.shade, x - 15, -53, 30, 33)
    d(c.red, x - 14, -52, 26, 30)
    disk(c.cloth, x, -37, 7)
    disk(c.red, x + 3, -40, 6)
  }
}

function parcels(b, c, open) {
  const { d } = b
  d(c.ink, -31, -64, 66, 72)
  d(c.dark, -23, -49, 44, 55)
  for (const x of [-30, -11, 8, 27]) d(c.shade, x, -63, 3, 17)
  for (const y of [-64, -49]) d(c.shade, -30, y, 59, 3)
  note(b, { ...c, cloth: c.rope }, -1, -56)
  // The left sorting rack slides along its rail.
  for (let j = 0; j < 6; j++) {
    const x = (j % 2) * 22 - (open ? 64 : 22),
      y = Math.floor(j / 2) * 16 - 45
    d(c.ink, x, y, 23, 17)
    d(c.shade, x + 2, y + 2, 19, 13)
    d(c.wood, x + 2, y + 2, 19)
    d(c.grain, x + 7, y + 8, 8, 2)
  }
  if (open) {
    d(c.ink, -16, -38, 35, 42)
    d(c.shade, 10, -40, 5, 42)
    d(c.shade, -15, -8, 25, 2)
  }
}

function stacks(b, c, p) {
  const { d } = b
  d(c.ink, -21, -52, 43, 60)
  for (const s of [-1, 1]) {
    const x = s < 0 ? -45 : 18
    d(p.near, x, -58, 26, 62)
    for (let j = 0; j < 3; j++) {
      const y = -4 - j * 18
      d(c.iron, x, y, 26, 3)
      for (let k = 0; k < 4; k++) {
        const h = 9 + round(3 * sin(j * 4 + k))
        d(k === j ? c.steel : p.mid, x + k * 6 + 2, y - h, 5, h)
      }
    }
  }
  hull(b, p.near, [
    [-18, 5],
    [-6, -21],
    [8, -21],
    [12, 4],
  ])
}

// On the reverse of the sign the way out is a service opening at the
// very foot of the first four. The old lake is visible through its brace.
function brace(b, c) {
  const { d, line, disk } = b
  const iron = '#19182e',
    red = '#60344a'
  d(iron, -38, -81, 102, 82)
  d('#362039', -33, -77, 93, 77)
  for (const x of [-36, -23, 25, 56]) {
    d(iron, x, -82, 7, 85)
    d(red, x, -81, 2, 81)
    for (const y of [-70, -12]) disk('#885056', x + 3, y, 1)
  }
  d(iron, -50, -79, 117, 10)
  d(red, -48, -78, 114, 2)
  for (const y of [-65, -36]) {
    line(iron, 31, y, 52, y + 22, 4)
    line(iron, 31, y + 22, 52, y, 4)
  }
  d(iron, -20, -61, 47, 63)
  d('#81465a', -14, -50, 33, 46)
  d('#cd7355', -14, -27, 33, 21)
  disk(c.rope, 6, -25, 6)
  b.pine(-9, 0, 35, iron)
  d('#35213c', -13, -19, 32, 20)
  for (let i = 0; i < 3; i++) d('#9f5853', 5 - i * 2, -16 + 4 * i, 6 + 3 * i)
  d(red, -14, -57, 34, 4)
  d(c.grain, -14, -57, 17)
  for (let i = 0; i < 4; i++) d(iron, 10 + i * 3, -44, 4, 46)
}

// Each return occupies a bay in the Exchange. Hang the linen on the
// laundry line and carry the parcel drawers up to the awning ropes.
function washhouse(b, c, t) {
  const { d } = b
  const brick = '#45273e'
  d('#19162d', -91, -90, 132, 95)
  for (let j = 0; j < 9; j++) {
    const y = -86 + 10 * j
    for (let x = -90 + (j % 2) * 6; x < 32; x += 21) d(j % 3 ? brick : '#3d233a', x, y, 20, 9)
  }
  d('#28192e', -94, -90, 142, 10)
  d('#945056', -92, -88, 139, 2)
  for (const x of [-75, -58, -41]) {
    d(c.ink, x, -65, 9, 55)
    d('#522e44', x + 1, -64, 2, 54)
  }
  lineOf(b, '#9a6b60', -89, -88, 35, -89, 11)
  for (let i = 0; i < 4; i++) {
    const x = i * 18 - 82,
      y = -88 + round(11 * sin((i + 1) * 0.44))
    const col = i % 2 ? '#864153' : '#57506a'
    const dx = round(2 * sin(t + i))
    hull(b, col, [
      [x, y - 2],
      [x + 14, y],
      [x + 13 + dx, y + 24],
      [x + dx, y + 22],
    ])
    d(c.rope, x + 2, y - 3, 2, 4)
    d(col, x + 6, y - 2, 7, 3)
  }
  laundry(b, { ...c, iron: '#44334e', steel: '#785367' }, true, t)
}
function sorting(b, c) {
  const { d, line } = b
  d('#18142b', -83, -79, 141, 81)
  for (let i = 0; i < 8; i++) {
    const x = i * 17 - 80
    d(i % 3 ? '#44283d' : '#512d41', x, -76, 16, 77)
    d('#623548', x, -75, 1, 77)
  }
  d('#24182d', -87, -84, 147, 10)
  d('#874852', -87, -83, 146, 3)
  for (let i = 0; i < 9; i++) {
    const x = i * 16 - 85
    d(i % 2 ? '#88444f' : '#ae684d', x, -76, 15, 11)
    b.disk(i % 2 ? '#88444f' : '#ae684d', x + 7, -66, 7, 4)
  }
  line('#24182d', -79, -42, -59, -66, 4)
  line('#24182d', 49, -42, 29, -66, 4)
  parcels(b, c, true)
}
function readingRoom(b, c) {
  const { d, disk } = b
  const stone = '#382841'
  disk('#17162d', -3, -53, 74, 58)
  disk(stone, -3, -53, 68, 53)
  d(stone, -71, -58, 137, 59)
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.29
    b.line(
      '#241a34',
      -3 + 49 * sin(a),
      -53 - 34 * Math.cos(a),
      -3 + 67 * sin(a),
      -53 - 54 * Math.cos(a),
      2,
    )
  }
  d('#19162c', -54, -65, 105, 68)
  d('#64354a', -57, -68, 112, 4)
  d('#874953', -57, -68, 110)
  for (const x of [-63, 50]) {
    d('#291c35', x, -67, 8, 67)
    d('#60364b', x + 1, -65, 2, 65)
  }
  stacks(b, { ...c, iron: '#6f4250', steel: '#926459' }, { near: '#211b32', mid: '#4a344b' })
  disk('#241830', -2, -80, 7)
  disk('#bf7550', -2, -80, 4)
  d(c.rope, -4, -82, 3, 4)
}

export function backdoor(b, c, p, id, ground, t, open, inside) {
  if (id === 'sign') {
    if (inside) brace(b, c)
    else postscript(b, c, p, ground)
  } else if (inside) {
    if (p.id === 'silent') washhouse(b, c, t)
    if (p.id === 'harbour') sorting(b, c)
    if (p.id === 'drowned') readingRoom(b, c)
  } else {
    if (p.id === 'silent') laundry(b, c, open, t)
    if (p.id === 'harbour') parcels(b, c, open)
    if (p.id === 'drowned') stacks(b, c, p)
  }
}
