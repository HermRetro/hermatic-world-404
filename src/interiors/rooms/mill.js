import { ink, peach, rose, cream } from '../../art/brush.js'
import { lever } from '../details.js'
import { beam, blocks, bloom, deck, flicker, lantern, post, rings, stamp } from './craft.js'
import { barrel, trunk, windowPane } from './joinery.js'

const S = Math.sin,
  C = Math.cos
const crate = stamp(47, 24, (b) => trunk(b, 23, 24))

function wheel(b, x, y, r, brass) {
  const { d } = b
  rings(b, x, y, [
    [r + 4, ink],
    [r + 1, brass ? '#9b4c40' : '#514158'],
    [r - 1, brass ? '#ef9954' : '#928192'],
    [r - 3, brass ? '#ab5440' : '#5f5670'],
    [r - 7, ink],
    [r - 9, '#251e30'],
  ])
  for (let i = 0; i < r; i++) {
    const a = (i * 2 * Math.PI) / r
    d(i % 2 ? ink : peach, x + (r - 4) * C(a) - 1, y + (r - 4) * S(a) - 1, 2, 2)
  }
}

function spokes({ d, line }, x, y, r, angle, brass) {
  for (let i = 0; i < 6; i++) {
    const a = angle + (i * Math.PI) / 3
    const u = x + (r - 7) * C(a),
      v = y + (r - 7) * S(a)
    line(brass ? '#b15a42' : '#695570', x - 2, y - 2, u - 2, v - 2, 4)
    line(brass ? '#ffb862' : '#c19585', x - 1, y - 2, u - 1, v - 2)
  }
  const teeth = 6 * Math.round(r / 12)
  for (let i = 0; i < teeth; i++) {
    const a = angle + (i * 2 * Math.PI) / teeth
    const u = x + r * C(a),
      v = y + r * S(a)
    d(brass ? '#b46149' : '#786980', u - 3, v - 3, 7, 7)
    d(brass ? peach : '#c5a597', u - 3, v - 3, 6, 2)
  }
  d(ink, x - 6, y - 6, 13, 13)
  d(brass ? rose : '#76677e', x - 5, y - 5, 11, 11)
  d(peach, x - 4, y - 5, 8, 2)
  d(ink, x - 2, y - 2, 5, 5)
}

// Sixfold symmetry limits a complete rotation to twelve small, lazily painted poses.
// The race wheel passes behind the walkable bridge.
function rotor(r, brass, bridge = false) {
  const center = r + 4,
    size = center * 2 + 1
  const frames = Array.from({ length: 12 }, (_, i) =>
    stamp(size, size, (b) => {
      spokes(b, center, center, r, (i * Math.PI) / 36, brass)
      if (bridge) b.ctx.clearRect(0, center + 16, size, 17)
    }),
  )
  return (b, x, y, angle) => {
    const pose = Math.round((angle * 36) / Math.PI)
    frames[((pose % 12) + 12) % 12](b, x - center, y - center)
  }
}
const drive = rotor(40, true),
  pinion = rotor(22, false),
  grinder = rotor(32, false),
  paddle = rotor(46, true, true)

function grain(b, x, y) {
  const { d, disk, line, rnd } = b
  disk(ink, x, y - 13, 15, 15)
  disk('#9d5e4e', x, y - 14, 14, 14)
  disk('#e3a960', x - 3, y - 14, 10, 13)
  d('#855047', x - 7, y - 31, 15, 7)
  d('#edb967', x - 8, y - 32, 17, 4)
  d(ink, x - 6, y - 28, 13, 2)
  d('#874635', x - 2, y - 22, 1, 17)
  for (let i = 0; i < 3; i++)
    for (let dir of [-1, 1]) line('#af563d', x - 2, y - 10 - i * 4, x - 2 + dir * 4, y - 13 - i * 4, 2)
  for (let i = 0; i < 11; i++) d(peach, x - 9 + rnd() * 15, y - 35 + rnd() * 4, 2, 2)
}

function race(b, floor) {
  const { d, disk, rock, hanging, rnd } = b
  const { y } = floor
  blocks(b, 37, 9, 621, 143, ['#1b1e36', '#222640', '#39334b', '#573947'])
  for (let x = 103; x <= 603; x += 100) {
    disk('#101932', x, 92, 39)
    d('#101932', x - 39, 92, 79, 52)
    for (let i = 0; i <= 20; i++) {
      const a = (i * Math.PI) / 20
      d('#584052', x + 42 * C(a) - 3, 89 - 42 * S(a), 5, 5)
    }
    for (let i = 0; i < 11; i++) d('#304059', x - 34 + i * 7, 91, 2, 52)
    d('#40344b', x - 40, 90, 81, 3)
    hanging(x + 29, 25, rnd() * 31 + 12)
  }
  for (let i = 53; i <= 653; i += 100) post(b, i, 16, y, i === 53 || i === 653 ? 0 : 35)
  beam(b, 34, 16, 626)
  for (let x of [166, 305, 473, 563]) lantern(b, x, 19, 62)
  for (let i = 0; i < 34; i++) rock(54 + i * 17, 144, 12, 6 + rnd() * 9)
  for (let i = 0; i < 12; i++)
    d(i < 3 ? '#22546a' : i < 7 ? '#1c3750' : '#19263e', 36, 158 + i * 6, 624, 6)
  for (let x = 46; x < 650; x += 61) {
    d(ink, x, 148, 11, 82)
    d('#446178', x + 1, 160, 3, 70)
  }
  // Bearings are mortised into a trestle, directly over the water.
  for (const x of [349, 435]) post(b, x, 107, 179)
  beam(b, 337, 122, 110)
  wheel(b, 392, 128, 46, true)
  for (let x of [201, 235, 520]) barrel(b, x, 144)
  deck(b, floor, true)
}

function loft(b, floor, night) {
  const { d, rnd, line, disk } = b
  const y = floor.y
  // A tapered limewashed tower with a shingled cap and an axle through the gable.
  for (let j = 0; j <= 123; j++) {
    const x = 72 + Math.round(j * 0.19),
      w = 482 - 2 * x
    d(ink, x, y - j, w)
    d('#703944', x + 4, y - j, w - 8)
    d(j % 10 ? '#8e4b4a' : '#a8594d', x + 6, y - j, w * 0.49)
    if (j % 3 === 0)
      for (let i = 0; i < 8; i++) d('#623749', x + 7 + rnd() * (w - 29), y - j, 2 + rnd() * 13)
  }
  for (let j = 0; j <= 65; j++) {
    const w = 4 + j * 2.5,
      v = y - 181 + j
    d(ink, 241 - w, v, w * 2, 6)
    d(j % 8 ? '#553348' : '#352239', 242 - w, v, w * 2 - 2)
    d(j % 8 ? '#963d4d' : '#6a3041', 242 - w, v, w * 1.21)
    d('#ef8c65', 242 - w, v, 5)
    d(peach, 237 + w, v, 4)
  }
  disk(ink, 241, y - 139, 16)
  disk('#8e574e', 241, y - 139, 13)
  disk('#261932', 241, y - 139, 10)
  for (let j = -6; j < 9; j += 4) d(rose, 233, y - 139 + j, 16)
  for (let x of [119, 241, 363]) post(b, x, y - 116, y, 26)
  beam(b, 84, y - 119, 314)
  windowPane(b, 155, y - 41, night)
  for (const side of [-1, 1]) line(ink, 240, y - 72, 240 + side * 39, y, 5)
  for (const x of [233, 280]) {
    line(ink, x - 16, -190, x, -144, 7)
    line('#a04e43', x - 15, -190, x + 1, -144, 5)
    line(rose, x - 15, -190, x + 1, -144)
  }
  wheel(b, 241, -212, 40, true)
  wheel(b, 307, -212, 22, false)
  lantern(b, 186, y - 114, y - 78)
  lantern(b, 338, y - 114, y - 78)
  deck(b, floor)
}

export function mill(b, place, night) {
  const { d, line, rnd } = b
  const [base, upper, lower] = place.floors
  race(b, lower)
  blocks(b, 27, -141, 416, 141, ['#573045', '#693647', '#874454', '#a15453'])
  for (let x of [35, 156, 311, 435]) post(b, x, -136, 0, x === 35 || x === 435 ? 0 : 31)
  beam(b, 24, -144, 421)
  windowPane(b, 395, -39, night, false)
  for (let i = 0; i < 42; i++) d('#281d36', 38 + rnd() * 383, -129, 2, 2 + rnd() * 11)
  for (const x of [52, 139]) post(b, x, -98, 0)
  beam(b, 42, -102, 107)
  for (let i = 0; i < 10; i++) {
    const v = -95 + i * 3
    d('#663543', 47 + i, v, 95 - i * 2, 3)
    d('#ea9556', 48 + i, v, 92 - i * 2)
  }
  for (let side of [-1, 1]) {
    line(ink, 94, -41, 94 + side * 38, -70, 5)
    line('#bc6a48', 96, -41, 96 + side * 38, -70, 2)
  }
  d(ink, 90, -51, 12, 11)
  d(rose, 92, -50, 8, 9)
  d('#78434a', 41, -37, 32, 37)
  for (let x of [40, 69]) post(b, x, -37, 0)
  beam(b, 37, -40, 41)
  for (const x of [238, 303]) post(b, x, -105, 0)
  beam(b, 226, -76, 88)
  for (const x of [233, 280]) {
    d(ink, x, -131, 8, 62)
    d('#a04e43', x + 1, -131, 5, 62)
    d(rose, x + 1, -131, 1, 62)
  }
  wheel(b, 257, -69, 32, false)
  for (let x of [237, 271, 378, 411]) grain(b, x, 0)
  grain(b, 396, -29)
  barrel(b, 138, 0)
  lantern(b, 165, -124, -90)
  lantern(b, 316, -124, -88)
  bloom(b, 259, -60, 60, '#fc9053')
  deck(b, base)
  loft(b, upper, night)
}

export function millLife(b, g, t) {
  const { d } = b
  const on = g.discoveries.has('millrace')
  for (const x of [186, 338]) flicker(b, x, -222, t)
  flicker(b, 165, -90, t)
  flicker(b, 316, -88, t)
  const m = g.room.mechanism
  const wound = m?.wound ?? 0
  const rate = on || wound >= 1 ? 0.72 : 0.14
  drive(b, 241, -212, t * rate)
  pinion(b, 307, -212, -t * rate * 1.5)
  grinder(b, 257, -69, t * rate * 1.25)
  for (const side of [-1, 1]) {
    const x = side < 0 ? 234 : 281
    for (let i = 0; i < 3; i++) {
      const p = ((((side * t * rate * 30) % 12) + 12) % 12) + i * 12
      d(peach, x, -128 + p, 4, 2)
      d(peach, x - 16 + ((p + 10) * 16) / 46, -180 + p, 4, 2)
    }
  }
  lever(b, 135, -144, on)
  if(!on){
    // A short roller path under the wheel. The ratchet keeps the distance
    // she has walked, even when she steps off or turns round.
    const tried = g.world.ticks - m?.tug < 134
    d(ink,204,-153,74,10)
    for(let i=0;i<9;i++){
      const c = i < Math.round(9*wound) ? cream : tried ? peach : rose
      b.disk(c,209+i*8,-148,3)
      b.disk(ink,209+i*8,-148,1)
    }
    b.line(ink,143,-165,206,-148,3)
    b.line(wound >= 1 ? cream : rose,143,-164,206,-147)
  }
  if (g.world.zones[g.region].night > 0.5) {
    const x = 302 + Math.round(S(t * 1.5) * 13),
      side = C(t * 1.5) > 0 ? 1 : -1
    b.line('#cd8975', x, -2, x - 12 * side, -4 + S(t * 4))
    b.disk('#917389', x, -5, 7, 4)
    b.disk('#dc947f', x + 3 * side, -8, 2)
    d(cream, x + 5 * side, -5)
  }
  if (!on) {
    crate(b, 81, -24)
    return
  }
  for (let x of [166, 305, 473, 563]) flicker(b, x, 62, t)
  for (let i = 0; i < 14; i++) {
    const p = (t * 1.6 + i * 0.291) % 1
    d(i % 2 ? peach : cream, 91 + (i % 8), -40 + p * p * 39, 2)
  }
  paddle(b, 392, 128, -t * 0.67)
  for (let j = 0; j < 12; j++) {
    const p = (t * 0.75 + j * 0.143) % 1
    d(j % 2 ? '#8bd3c6' : cream, 353 + 7 * (j % 5) + p * 33, 168 - 12 * S(p * Math.PI) + p * 8, 2, 2)
  }
  for (let i = 0; i < 97; i++)
    d(
      i % 5 ? '#36778a' : '#90b8aa',
      39 + ((i * 131 + t * 46) % 602),
      161 + ((i * 29) % 54),
      4 + (i % 13),
    )
}
