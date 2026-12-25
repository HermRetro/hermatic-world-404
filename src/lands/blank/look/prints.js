// What is on the sheet and never moves: fibres, the fold, the walls of the House, what is printed on the
// Stamp, the windows that show through, the barrel. Painted once into the ground, square by square.
import { window } from './frames.js'
import { house, opposite, picture, ruled, sheet, stamp } from './places.js'
import { pressed as flowers } from './pressed.js'
import { ink } from '../parts/line/paint.js'

const inFront = (col) => col >= sheet.left && col < sheet.right
// Pegs hold the sheet to its rod, on both sides at the same places.
const pegs = [103, 112, 125, 137, 149, 160, 168]
const col0 = -85
const row0 = -120

// A few hairs in the paper, one for every few squares, and none where anything else is.
function fibre(b, s, c, r) {
  if (!inFront(c) || r < 3 || !s.open(0, 0) || s.chance() > 0.16) return
  const x = s.x - 8 + Math.floor(s.chance() * 12)
  const y = s.y + 2 + Math.floor(s.chance() * 12)
  const long = 2 + Math.floor(s.chance() * 4)
  b.d('#e9e4d4', x, y, long, 1)
  if (s.chance() < 0.5) b.d('#e9e4d4', x + long, y + (s.chance() < 0.5 ? 1 : -1), 2, 1)
}

// The edge of everything: one upright line, and beyond it how thick a sheet is.
function edge(b, s, c, r) {
  if (c !== sheet.left - 1 || r < 1 || r >= sheet.rows - 1) return
  const x = s.x + 8
  b.d('#d3cdc2', x - 11, s.y, 3, 16)
  b.d('#b9b4b0', x - 8, s.y, 5, 16)
  b.d(ink, x - 3, s.y, 3, 16)
  if (s.chance() < 0.4) b.d('#e9e4d4', x - 9, s.y + 3 + Math.floor(s.chance() * 9), 2, 1)
}

// Four corners, as in an album, hold the other paper.
function corners(b, s, c, r) {
  const at = [picture.left, picture.right - 1].indexOf(c)
  const on = [picture.top, picture.bottom - 1].indexOf(r)
  if (at < 0 || on < 0) return
  const [sx, sy] = [at ? -1 : 1, on ? -1 : 1]
  const x = s.x - 8 + (at ? 17 : -2)
  const y = s.y + (on ? 17 : -2)
  for (let n = 0; n < 16; n++) {
    const long = 16 - n
    b.d(ink, sx > 0 ? x : x - long + 1, y + sy * n, long, 1)
    if (n > 1 && long > 5) b.d('#2b2a4d', sx > 0 ? x + 2 : x - long + 4, y + sy * n, long - 5, 1)
  }
}

// Its walls, its door and its window are only lines. Whoever stands in front of it stands in it.
function home(b, s, c, r) {
  if (c !== house.left || r !== house.eaves) return
  const x = s.x - 8 + 10
  const y = s.y
  const w = (house.right - house.left) * 16 - 20
  const h = (house.floor - house.eaves) * 16
  for (const u of [x, x + w - 2]) b.d(ink, u, y, 2, h)
  b.d('#b9b4b0', x + 2, y + 1, w - 4, 1)
  // The door, a little narrow, with a round top.
  const [u, v] = [x + 11, y + 48]
  b.d(ink, u, v + 4, 1, h - 52)
  b.d(ink, u + 25, v + 4, 1, h - 52)
  for (const [a, z, long] of [
    [1, 2, 2],
    [3, 1, 3],
    [6, 0, 14],
    [20, 1, 3],
    [23, 2, 2],
  ])
    b.d(ink, u + a, v + z, long, 1)
  b.d(ink, u + 20, v + 26, 2, 2)
  // Four panes. One is missing, and it is a hole.
  const [p, q] = [s.x - 8 + (119 - house.left) * 16 + 12, y + 28]
  b.d(ink, p, q, 23, 23)
  for (const [a, z] of [
    [1, 1],
    [12, 1],
    [1, 12],
    [12, 12],
  ])
    b.d(a + z === 13 && a === 12 ? '#17203f' : '#fffdf2', p + a, q + z, 10, 10)
  b.d(ink, p - 2, q + 23, 27, 2)
}

// A rain barrel of two squares, with its lid on.
function barrel(b, s, c, r) {
  if (c !== 123 || r !== 53) return
  const x = s.x - 8
  for (let v = 0; v < 48; v++) {
    const belly = Math.round(3 * Math.sin((v / 47) * Math.PI))
    b.d(ink, x + 3 - belly, s.y + v, 26 + 2 * belly, 1)
  }
  b.d(ink, x, s.y, 32, 4)
  for (const u of [9, 16, 23]) b.d('#8f8c94', x + u, s.y + 5, 1, 41)
  for (const v of [10, 11, 34, 35]) b.d('#e9e4d4', x + 2, s.y + v, 28, 1)
}

// Small and carefully printed: a lake, a cabin, a fire. Everything in lines that lie one way.
function printing(b, s, c, r) {
  if (c !== stamp.left || r !== stamp.top) return
  const x = s.x - 8 + 10
  const y = s.y + 9
  const [w, h] = [204, 62]
  const grey = '#8f8c94'
  b.d(ink, x, y, w, 1)
  b.d(ink, x, y + h - 1, w, 1)
  b.d(ink, x, y, 1, h)
  b.d(ink, x + w - 1, y, 1, h)
  const hill = (u) => Math.round(22 + 7 * Math.sin(u * 0.034) + 4 * Math.sin(u * 0.09 + 1))
  for (let u = 2; u < w - 2; u++) {
    const top = hill(u)
    b.d(ink, x + u, y + top, 1, 1)
    for (let v = top + 2; v < 38; v++) if ((u + v) % 4 === 0) b.d(grey, x + u, y + v, 1, 1)
    for (let v = 39; v < h - 3; v += 3)
      if (Math.sin(u * 0.11 + v * 1.7) > -0.35) b.d(v < 45 ? grey : ink, x + u, y + v, 1, 1)
  }
  for (let u = 3; u < w - 3; u += 1) if (u % 5) b.d(ink, x + u, y + 38, 1, 1)
  // The sun above the lake, half down.
  for (let v = 0; v < 12; v++) {
    const half = Math.round(Math.sqrt(144 - (11 - v) ** 2))
    b.d('#f4efdf', x + 60 - half, y + 26 + v, 2 * half, 1)
    b.d(ink, x + 60 - half, y + 26 + v, 1, 1)
    b.d(ink, x + 59 + half, y + 26 + v, 1, 1)
  }
  // The shore with the cabin and its fire.
  b.d('#f4efdf', x + 118, y + 38, 80, 5)
  b.d(ink, x + 116, y + 43, 84, 2)
  b.d(ink, x + 150, y + 27, 26, 16)
  for (let n = 0; n < 9; n++) b.d(ink, x + 147 + n * 2, y + 26 - n, 32 - n * 4, 1)
  b.d('#f4efdf', x + 156, y + 32, 6, 6)
  b.d('#f4efdf', x + 168, y + 31, 5, 12)
  b.d(ink, x + 134, y + 41, 8, 2)
  for (const [u, v, k] of [
    [136, 36, 5],
    [138, 32, 8],
    [140, 37, 4],
  ])
    b.d(ink, x + u, y + v, 1, k)
}

// On the old page the sheet was ruled, and somebody had once put a cup down on it.
function rules(b, s, c, r) {
  if (!inFront(c) || !s.open(0, 0)) return
  if (r >= ruled.first && r <= ruled.last && (r - ruled.first) % ruled.every === 0)
    b.d('#8d8a86', s.x - 8, s.y, 16, 1)
  if (c !== 128 || r !== 20) return
  for (let n = 0; n < 420; n++) {
    const a = (n / 420) * Math.PI * 2
    if (Math.sin(a * 3 + 1) < -0.8) continue
    const far = 70 + 2 * Math.sin(a * 5)
    b.d(
      '#8d8a86',
      s.x + 72 + Math.round(far * Math.cos(a)),
      s.y + 80 + Math.round(far * Math.sin(a)),
      2,
      2,
    )
  }
}

// The wardrobe, shut. Something orange lies behind the keyhole.
function wardrobe(b, s, c, r) {
  if (c !== 31 || r !== 51) return
  const x = s.x - 8
  const chalk = '#d3cdc2'
  const dim = '#5b5b66'
  b.d('#0b0f22', x, s.y, 96, 80)
  b.d(chalk, x, s.y, 98, 1)
  b.d(dim, x, s.y + 5, 98, 1)
  b.d(chalk, x, s.y + 80, 96, 1)
  for (const u of [0, 47, 95]) b.d(chalk, x + u, s.y + (u === 47 ? 8 : 0), 1, u === 47 ? 68 : 80)
  for (const u of [7, 54]) {
    b.d(dim, x + u, s.y + 13, 34, 1)
    b.d(dim, x + u, s.y + 70, 35, 1)
    for (const a of [0, 34]) b.d(dim, x + u + a, s.y + 13, 1, 57)
  }
  b.d(chalk, x + 51, s.y + 40, 1, 7)
  b.d('#ed965b', x + 44, s.y + 42, 1, 3)
}

// Where the Stamp sticks in front, its edge has pressed through.
function pressed(b, s, c, r) {
  const { left, right, top, bottom } = stamp
  const [a, z] = [opposite(right - 1), opposite(left)]
  if (c < a || c > z || r < top || r >= bottom) return
  const [x, tone] = [s.x - 8, '#222848']
  const teeth = (along, at, flat) => {
    for (let n = 0; n < 16; n += 8)
      b.d(tone, along ? x + n : at, along ? at : s.y + n, flat ? 5 : 1, flat ? 1 : 5)
  }
  if (r === top) teeth(true, s.y, true)
  if (r === bottom - 1) teeth(true, s.y + 15, true)
  if (c === a) teeth(false, x, false)
  if (c === z) teeth(false, x + 15, false)
}

function peg(b, s, c, r) {
  if (r !== 0 || !pegs.includes(inFront(c) ? c : opposite(c))) return
  const y = s.y + 1
  b.d('#1b1430', s.x - 6, y, 12, 42)
  for (const side of [0, 1]) {
    b.d('#8a4a50', s.x - 5 + side * 6, y + 1, 4, 40)
    b.d('#d48a59', s.x - 5 + side * 6, y + 1, 1, 40)
  }
  b.d('#1b1430', s.x - 1, y + 28, 2, 14)
  // The spring.
  b.d('#1b1430', s.x - 7, y + 16, 14, 5)
  b.d('#8f8c94', s.x - 6, y + 17, 12, 1)
  b.d('#5b5b66', s.x - 6, y + 19, 12, 1)
}

// Each rod reaches past the sheet a little and ends in a turned knob.
function knob(b, s, c, r) {
  const way = c === opposite(sheet.right - 1) ? -1 : c === sheet.right - 1 ? 1 : 0
  if (!way || (r !== 0 && r !== sheet.rows - 1)) return
  const side = (tone, from, y, long, tall) =>
    b.d(tone, way > 0 ? s.x + 8 + from : s.x - 8 - from - long, s.y + y, long, tall)
  side('#1b1430', 0, 3, 4, 10)
  side('#6d3945', 0, 4, 4, 8)
  side('#1b1430', 4, 0, 8, 16)
  side('#1b1430', 12, 3, 2, 10)
  side('#6d3945', 4, 1, 7, 14)
  side('#472a3c', 4, 10, 7, 5)
  side('#6d3945', 11, 4, 2, 6)
  side('#8a4a50', 4, 1, 7, 3)
  side('#d48a59', 5, 2, 4, 1)
}

const today = [wardrobe, pressed, window, corners, home, barrel, printing]

function prints(b, spot, kinds, scene) {
  const c = spot.col - col0
  const r = spot.row - row0
  fibre(b, spot, c, r)
  if (scene.page === 'then') rules(b, spot, c, r)
  else for (const one of today) one(b, spot, c, r)
  edge(b, spot, c, r)
  peg(b, spot, c, r)
  knob(b, spot, c, r)
  flowers(b, spot, c, r)
}
prints.across = 14
prints.along = 6
export { prints }
