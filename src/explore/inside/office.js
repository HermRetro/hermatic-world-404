import { brush } from '../../art/brush.js'
import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { blend } from '../scenery/palettes.js'
import { woodcut } from '../scenery/woodcut.js'

const { cos, sin, round, PI, sqrt } = Math
const ink = '#100f23'
const brass = '#bd7755'
const gold = '#ffcb79'
const light = '#fff3ba'
const stone = '#363049'
const floor = 269

function water(night) {
  const cut = woodcut(320, 205, 2053, -280, -30)
  const { d, rnd } = cut.b
  const sky = night ? '#4582ad' : '#87ebcd'
  const deep = night ? '#0e224a' : '#102f4c'
  for (let y = 30; y < 235; y++) {
    const u = (y - 30) / 205
    d(blend(sky, deep, 1 - (1 - u) ** 1.65), 280, y, 320)
  }
  // Old drowned bridge piers recede into the blue behind the glass.
  for (let i = 0; i < 5; i++) {
    const x = 264 + 82 * i
    const top = 132 + 6 * sin(i * 3)
    for (let j = -41; j <= 41; j++) {
      const h = top + (j / 41) ** 2 * 34
      d('#13204130', x + j, h, 1, Math.abs(j) > 36 ? 92 : 5 + rnd() * 3)
    }
  }
  // Lanterns on the old towpath, last lit before the reservoir filled.
  for (let i = 0; i < 4; i++) {
    const x = 306 + i * 82
    const y = 129 + 6 * sin(i * 3)
    d('#1a34525c', x, y - 20, 2, 35)
    d('#16334a77', x - 2, y - 22, 6, 7)
    d('#98d7bc7f', x - 1, y - 21, 4, 4)
    cut.b.line('#1933506e', x - 3, y - 22, x + 1, y - 25)
    cut.b.line('#1933506e', x + 1, y - 25, x + 4, y - 22)
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 280; x < 600; x++) {
      const y = 163 + 27 * i + 13 * sin(x / 38 + i * 3) + 4 * cos(x / 16) + 2 * rnd()
      d('#0b193c55', x, y, 1, 235 - y)
      if (rnd() < 0.11) d('#13234477', x, y - rnd() * 9, 2, 13)
    }
  }
  return cut.finish()
}

function shoal(b, t) {
  // A few fish follow the same curve, at different distances behind the leader.
  const lap = (t + 6) / 22
  const sign = Math.floor(lap) % 2 ? -1 : 1
  for (let i = 0; i < 7; i++) {
    const u = (lap % 1) * 560 - 225 - 16 * i
    if (Math.abs(u) > 181) continue
    const x = 440 + u * sign
    const y = 125 + sin(u / 63) * 16 + 13 * sin(i * 4) + sin(t * 2 + i)
    const size = i === 0 ? 10 : 4 + (i % 3)
    const tail = size * (1.7 + 0.22 * sin(t * 6 + i))
    const point = (dx, dy) => [x + dx * sign, y + dy]
    const body = '#152949'
    hull(b, body, [
      point(-size / 2, 0),
      point(-tail, -size / 2),
      point(-tail + 2, 0),
      point(-tail, size / 2),
    ])
    b.disk(body, x, y, size, size / 2.8)
    b.line('#6cb4ba', ...point(-size / 2, -size / 3), ...point(size / 3, -size / 3))
    if (!i) {
      hull(b, body, [point(-6, -2), point(-4, -6), point(2, -4), point(4, -2)])
      b.d(gold, ...point(6, -1))
    }
  }
}

function depths(b, t) {
  for (let i = 0; i < 6; i++) {
    const x = 320 + i * 53 + 10 * sin(t * 0.37 + i)
    const w = i % 2 ? 5 : 22
    hull(b, '#adffe710', [
      [x, 31],
      [x + w, 31],
      [x + w - 35, 232],
      [x - 50, 232],
    ])
  }
  for (let i = 0; i < 13; i++) {
    const x = 300 + i * 21 + 4 * sin(t + i)
    const y = 78 + 8 * sin(t * 0.6 + i)
    b.d('#c4ffc443', x, y, 4 + 3 * cos(t * 0.6 + i), 1)
  }
  shoal(b, t)
  for (let i = 0; i < 38; i++) {
    const y = 230 - ((t * 9 + i * 41) % 193)
    const x = 292 + ((i * 71) % 291) + 4 * sin(y / 29 + i)
    b.d('#a2f8e692', x, y, i % 5 ? 1 : 2)
  }
}

function lamp(b, x, y) {
  const { d, ctx } = b
  d(ink, x - 8, y - 5, 17, 14)
  for (let i = 0; i < 3; i++) {
    const spread = 16 + 7 * i
    hull(b, '#ffa23a0e', [
      [x - 4, y],
      [x + 4, y],
      [x + spread, y + 72 + i * 12],
      [x - spread, y + 72 + i * 12],
    ])
  }
  d(ink, x - 5, y - 7, 11, 17)
  d(brass, x - 7, y - 7, 15, 2)
  d('#f38e4f', x - 4, y - 4, 9, 11)
  d(light, x - 2, y - 4, 5, 11)
  d(brass, x - 6, y + 8, 13, 1)
  d('#6e3d41', x - 7, y + 9, 15, 2)
  d(brass, x - 4, y - 10, 9, 3)
  halo(ctx, x, y, 85, '#ff793a')
  halo(ctx, x, y, 48, '#ff8c46')
  halo(ctx, x, y, 15, gold)
}

function masonry(b) {
  const { d, disk, ctx, rnd } = b
  d(ink, 0, 0, 880, 320)
  for (let row = 0; row < 16; row++) {
    for (let x = (row % 2) * 21; x < 861; x += 42) {
      const c = blend('#191931', '#342a40', rnd() * 0.55)
      d(c, x, row * 17, 41, 16)
      d('#8e65741a', x, row * 17, 41)
    }
  }
  // The race keeps going through the arches on either side of the stacks.
  for (const side of [-1, 1]) {
    const start = side === -1 ? 0 : 880
    const at = (dx) => start - side * dx
    const beam = [
      [0, 159],
      [29, 145],
      [61, 92],
      [129, 34],
      [267, 18],
      [303, 0],
      [0, 0],
    ]
    /** @type {[string,number][]} */
    const beams = [
      [ink, 0],
      ['#393048', -5],
      [ink, -9],
      ['#241e35', -16],
    ]
    for (const [color, dy] of beams) {
      hull(
        b,
        color,
        beam.map(([x, y]) => [at(x), y + dy]),
      )
    }
    for (const [dx, dy] of beam.slice(1, -2)) {
      const x = at(dx)
      d(ink, x, 0, 3, dy - 7)
      d('#51404d', x, 0, 1, dy - 8)
    }
  }
  // Recessed arch, cut in a static layer so fish always pass behind the jambs.
  /** @type {[number,string][]} */
  const arch = [
    [24, ink],
    [20, stone],
    [14, '#584053'],
    [12, ink],
    [7, '#2c5466'],
    [5, '#53a397'],
    [4, '#172941'],
  ]
  for (const [pad, c] of arch) {
    disk(c, 440, 157, 156 + pad, 122 + pad)
    d(c, 284 - pad, 157, 313 + 2 * pad, 93)
  }
  for (let i = 0; i <= 16; i++) {
    const angle = (i * PI) / 16
    const x = cos(angle),
      y = -sin(angle)
    b.line(ink, 440 + 169 * x, 157 + 135 * y, 440 + 177 * x, 157 + 143 * y, 2)
    if (i < 16) disk('#b78464', 440 + 173 * cos(angle + PI / 32), 157 - 139 * sin(angle + PI / 32), 1)
  }
  for (let x = -156; x <= 156; x++) {
    const y = round(157 - 122 * sqrt(1 - (x / 156) ** 2))
    ctx.clearRect(x + 440, y, 1, 231 - y)
  }
  // Sea grass reaches up from behind the low sill.
  for (const side of [-1, 1]) {
    for (let i = 0; i < 23; i++) {
      const root = side * (95 + rnd() * 61)
      const h = (Math.abs(root) - 92) * rnd() * 1.55
      for (let j = 0; j < h; j++) {
        const x = 440 + root + 3 * sin(i + j / 12)
        d(i % 2 ? '#12243c' : '#183953', x, 230 - j, j < h * 0.7 ? 3 : 1, 2)
      }
    }
    for (const offset of [63, 119]) {
      const x = 440 + side * offset
      const y = 157 - 122 * sqrt(1 - (offset / 156) ** 2)
      d('#11243c', x - 3, y - 2, 6, 234 - y)
      d('#44828b', x + 2, y + 3, 1, 228 - y)
      d('#152039', x - 5, 149, 10, 8)
    }
  }
  d('#17223b', 284, 151, 313, 4)
  d('#458393', 284, 151, 313)
  d('#192039', 255, 233, 370, 36)
  d('#29536a', 273, 231, 334, 3)
  d('#4c8790', 278, 231, 324)
  for (let x = 288; x < 608; x += 38) d('#101628', x, 239, 36, 25)
  // The stepped backs of the piers expose the same tunnel on both sides.
  for (const dir of [1, -1]) {
    for (let x = 0; x < 112; x++) {
      const at = dir > 0 ? x : 879 - x
      const depth = Math.max(0, x - 43) / 69
      const y = round(161 - 0.82 * x + depth ** 4 * 192)
      ctx.clearRect(at, y, 1, floor - y)
      d(ink, at, y - 13, 1, 13)
      d(stone, at, y - 11, 1, 8)
      d('#83585c', at, y - 6, 1, 1)
      if (x % 15 === 6) d(ink, at, y - 11, 1, 8)
    }
  }
}

function pigeonholes(b) {
  const { d, rnd } = b
  d(ink, 623, 132, 132, 137)
  d('#674049', 626, 134, 126, 122)
  d('#74404a', 620, 131, 138, 5)
  d('#c27850', 621, 131, 136)
  d('#422638', 626, 257, 126, 9)
  // Delivery chute disappears upward through the vaulted ceiling.
  for (const x of [644, 664, 711, 731]) {
    d(ink, x, 0, 14, 131)
    d('#563143', x + 2, 0, 8, 131)
    d('#91504c', x + 7, 0, 2, 131)
    for (const y of [45, 100]) {
      d(ink, x - 1, y, 16, 6)
      d('#89514d', x, y, 14, 2)
    }
  }
  for (let i = 0; i < 35; i++) {
    const x = 629 + (i % 5) * 24
    const y = 138 + Math.floor(i / 5) * 17
    d('#25192d', x, y, 22, 14)
    d('#946053', x, y + 14, 22)
    if (rnd() < 0.64) {
      const n = 1 + Math.floor(3 * rnd())
      for (let j = 0; j < n; j++) d('#b87a5e', x + 2, y + 12 - 2 * j, 16 + j, 1)
      if (n === 3) {
        d('#a6715c', x + 4, y + 2, 13, 7)
        b.line('#5a3443', x + 4, y + 2, x + 10, y + 5)
        b.line('#5a3443', x + 10, y + 5, x + 16, y + 2)
      }
    }
  }
  d(ink, 686, 0, 4, 120)
  d('#87534a', 688, 2, 1, 118)
  lamp(b, 688, 118)
  d(ink, 482, 240, 88, 29)
  for (const x of [483, 560]) {
    d('#68364a', x, 244, 8, 25)
    d('#c67e59', x + 1, 244, 1, 24)
  }
  d('#73434c', 480, 240, 92, 4)
  d('#c57856', 481, 240, 90)
  for (let i = 0; i < 3; i++) {
    d('#563342', 485 + 28 * i, 246, 26, 12)
    d(brass, 496 + 28 * i, 250, 5, 2)
  }
}

function shaft(b) {
  const { d, line, disk } = b
  d(ink, 124, 0, 74, floor)
  for (let y = 0; y < floor - 39; y += 64) {
    line('#2a1c33', 132, y, 188, y + 32, 3)
    line('#2a1c33', 188, y, 132, y + 32, 3)
  }
  for (const x of [128, 189]) {
    d('#61394a', x, 0, 4, floor)
    d('#976159', x + 2, 0, 1, floor)
    for (let y = 8; y < floor; y += 34) d(ink, x - 2, y, 8, 4)
  }
  for (const x of [76, 226]) {
    d(ink, x - 3, 85, 7, 48)
    d(stone, x - 2, 88, 5, 43)
    d('#965552', x, 131, 2, x === 76 ? 39 : 76)
    line('#965552', x, 131, x < 100 ? 128 : 191, 131, 2)
    disk(ink, x, 131, 10)
    disk(brass, x, 131, 8)
    disk('#402a42', x, 131, 6)
    disk(brass, x, 131, 2)
  }
}

function trimming(b) {
  const { d, rnd } = b
  d(ink, 0, floor, 880, 320 - floor)
  for (let i = 0; i < 24; i++) {
    const x = 11 + i * 36
    d('#282539', x, floor + 4, 35, 9)
    d('#72505b', x, floor + 1, 35, 3)
    d('#e0ac7c', x, floor, 35)
    d('#3e3449', x + 2, floor + 5, 31)
    d('#735358', x + 5, floor + 6, 2, 2)
  }
  for (let i = 0; i < 140; i++) d('#1a162a', rnd() * 880, 282 + rnd() * 38, 2 + rnd() * 16, 3)
  for (let i = 0; i < 16; i++) {
    d('#443046', 25 + 54 * i, 281, 19, 3)
    d('#251c33', 29 + 54 * i, 284, 11, 36)
  }
  for (const x of [302, 410, 518]) halo(b.ctx, x, 244, 98, '#367694')
}

function room() {
  const cut = woodcut(880, 320, 743)
  masonry(cut.b)
  pigeonholes(cut.b)
  shaft(cut.b)
  trimming(cut.b)
  return cut.finish()
}

function parcelLift(b, progress) {
  const { d, disk, line, ctx } = b
  // A travelling load and its stone counterweight share the pulleys.
  const lift = smooth(progress / 2.8)
  const cage = 193 - round(lift * 271)
  const weight = 169 + round(58 * lift)
  d(brass, 76, 131, 1, weight - 131)
  d(ink, 68, weight, 17, 37)
  d(stone, 70, weight + 1, 13, 34)
  for (const y of [weight + 4, weight + 25]) d(brass, 69, y, 15, 4)
  // On tall displays the top of the room can be visible. Stop at the shaft mouth.
  if (cage > 0) d(brass, 160, 0, 2, cage)
  if (cage + 69 > 10) {
    function part(c, x, y, w, h) {
      const top = Math.max(10, cage + y)
      const bottom = cage + y + h
      if (bottom > top) d(c, x, top, w, bottom - top)
    }
    part('#583045', 136, 0, 49, 68)
    for (let i = 0; i < 4; i++) {
      const x = 139 + (i % 2) * 22
      const y = 25 + Math.floor(i / 2) * 18
      part('#925452', x, y, 20, 16)
      part('#c4825b', x + 9, y, 2, 16)
    }
    for (let i = 0; i < 5; i++) part(ink, 136 + 12 * i, 0, 2, 68)
    for (const y of [0, 62]) {
      part(ink, 133, y, 56, 7)
      part(brass, 133, y + 2, 56, 2)
    }
  }
  // A guide beam covers the moving top edge of the cage.
  d(ink, 115, 0, 90, 11)
  d('#623c44', 117, 6, 86, 4)
  d('#af6750', 118, 9, 84, 1)
  for (const x of [76, 226]) {
    for (let i = 0; i < 3; i++) {
      const a = (lift * 3 + (i * 2) / 3) * PI
      line(brass, x, 131, x + cos(a) * 6, 131 + sin(a) * 6)
    }
  }
  const pulled = smooth(progress / 0.23)
  const y = 226 + 18 * pulled
  line(brass, 226, 199, 226, y)
  disk(ink, 226, y, 11)
  disk(pulled ? brass : gold, 226, y, 8)
  disk(ink, 226, y, 6)
  if (!pulled) {
    d(light, 223, y - 8, 6, 2)
    halo(ctx, 226, y, 36, '#ff863c')
    halo(ctx, 226, y, 22, '#ffb256')
  }
}

let wall, day, night
export function office(ctx, g) {
  const b = brush(ctx)
  const t = g.reduced ? 0 : g.time
  wall ??= room()
  const lake = g.night ? (night ??= water(true)) : (day ??= water(false))
  ctx.drawImage(lake, 280, 30)
  depths(b, t)
  ctx.drawImage(wall, 0, 0)
  parcelLift(b, g.finds.has('mail') ? (g.reduced ? 3 : g.time - (g.foundAt.mail ?? -100)) : 0)
  if (!g.finds.has('card')) {
    b.d(ink, 514, 225, 23, 15)
    b.d(light, 515, 226, 21, 13)
    b.d('#973f46', 531, 227, 4, 4)
    b.line('#84464b', 515, 228, 525, 234)
    b.line('#84464b', 525, 234, 535, 228)
    halo(ctx, 525, 230, 45, '#f79a5c')
    halo(ctx, 525, 230, 23, '#ffa150')
  }
}
