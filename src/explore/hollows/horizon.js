import { branch, stamp } from '../scenery/cache.js'
import { hull } from '../../lands/kit/behind/marks.js'
import { halo } from '../scenery/light.js'
import { dark, hot, fire, beacon } from './marks.js'
import { blend } from '../scenery/palettes.js'
import { millTurns, waterLift } from './travel.js'
const { sin, cos, PI, round, abs, floor, max, min } = Math

const colors = {
  mill: ['#151b34', '#407487', '#182239', '#194657', '#13213a'],
  tree: ['#173354', '#85b597', '#203c45', '#305258', '#181831'],
  mount: ['#2d4479', '#e5b2ba', '#536597', '#3b5982', '#111328'],
  past: ['#241f3c', '#b46a63', '#493048', '#32223a', '#1a152b'],
  bazaar: ['#17142e', '#40416b', '#291e3b', '#32233e', '#121327'],
  sign: ['#12132e', '#4a5489', '#2a2850', '#c66f6c', '#3a2745'],
}

export function wheel(b, x, y, r, a, c = '#34415a', edge = '#698493') {
  const { line, disk } = b
  for (let i = 0; i < 14; i++) {
    const u = (i * PI) / 7 + a
    const v = x + r * cos(u),
      w = y + r * sin(u)
    const X = x + r * cos(u + PI / 7),
      Y = y + r * sin(u + PI / 7)
    if (!(i % 2)) line(dark, x - 2, y - 2, v - 2, w - 2, 5)
    line(c, x - 1, y - 1, v - 1, w - 1, 3)
    line(dark, v - 5, w - 5, X - 5, Y - 5, 11)
    line(c, v - 3, w - 3, X - 3, Y - 3, 7)
    line(edge, v - 3, w - 4, X - 3, Y - 4)
    disk(c, v, w, 9)
    disk(edge, v, w, 5)
    disk(dark, v, w, 3)
  }
  disk(dark, x, y, 23)
  disk(c, x, y, 20)
  disk(edge, x, y, 14)
  disk(dark, x, y, 11)
  disk(c, x, y, 6)
}
export function cottage(b, x, y, w, c, roof, lamp) {
  const { d, line } = b
  d(c, x - w, y - w * 1.25, 2 * w, w * 1.25)
  hull(b, roof, [
    [x - w - 6, y - w],
    [x, y - 2 * w],
    [x + w + 6, y - w],
  ])
  d(roof, x + w * 0.48, y - 1.9 * w, w * 0.28, w * 0.88)
  d('#17172e', x - w * 0.62, y - w * 0.83, w * 0.68, w * 0.56)
  d(lamp, x - w * 0.55, y - w * 0.77, w * 0.5, w * 0.42)
  line(c, x - w * 0.3, y - w * 0.77, x - w * 0.3, y - w * 0.32, 2)
  d('#191a32', x + w * 0.18, y - w * 0.81, w * 0.56, w * 0.81)
}
function reservoir(b, t, g, left, top, right, bottom) {
  const { d, disk } = b
  const spin = waterLift(g) / 148
  const run = millTurns(g, t)
  // Lit clerestory above the mill. The wheelhouse is enclosed below
  // the race, and light only makes it down along the two sluices.
  if (top < 96)
    for (let x = -71; x < 1440; x += 168) {
      if (x + 65 < left || x - 65 > right) continue
      const glass = g.night ? '#405276' : '#ac866f'
      const glow = g.night ? '#9eccc9' : '#ffe3a4'
      disk('#101c33', x, -174, 63)
      d('#101c33', x - 63, -174, 127, 165)
      disk(glass, x, -174, 54)
      d(glass, x - 54, -174, 109, 152)
      for (let j = 0; j < 11; j++) d(glow + '28', x - 54, -155 + j * 12, 109, 10)
      for (const j of [-1, 0, 1]) d('#1e2a42', x + j * 28 - 2, -219, 5, 201)
      for (let j = 0; j < 3; j++) d('#273349', x - 54, -176 + j * 51, 109, 5)
      halo(b.ctx, x, -84, 76, glow)
      hull(b, glow + '0e', [
        [x - 54, -22],
        [x + 54, -22],
        [x - 8, 94],
        [x - 152, 94],
      ])
    }
  for (let i = 0; i < 8; i++) {
    const x = 30 + i * 168
    if (x + 48 < left || x - 8 > right) continue
    d('#16243c', x, -602, 31, 1702)
    d('#224259', x + 4, -602, 6, 1702)
    for (let j = 0; j < 9; j++) {
      const y = j * 149 - 167
      d('#2f5866', x - 7, y, 45, 7)
      d('#112039', x - 7, y + 7, 45, 6)
      if ((j + i) % 3 === 0) d('#c09365', x + 13, y + 26, 7, 16)
    }
  }
  for (let j = 0; j < 6; j++) {
    const y = -112 + j * 193
    d('#14233b', -940, y, 3100, 17)
    d('#416376', -940, y, 3100, 3)
  }
  for (const x of [361, 855]) {
    if (x + 70 < left || x > right) continue
    d('#58a9b438', x, -513, 68, 1353)
    for (let j = 0; j < 6; j++) d('#76cad127', x + j * j * 2, -513, j + 2, 1353)
    for (let j = 0; j < 7; j++) {
      const v = (t * 0.69 + j * 0.147) % 1
      disk('#b9f5e935', x + 6 + 9 * j, 838 - v * 15, 7 + 9 * v, 3 + 6 * v)
    }
    for (let j = 0; j < 68; j++)
      d(
        '#abe8e659',
        x + ((j * 31) % 67),
        -210 + ((j * 37 + t * (68 + (j % 9) * 8) + run * 55) % 1050),
        (j % 4) + 1,
        10 + (j % 14),
      )
  }
  const visible = (x, y, r) => x + r > left && x - r < right && y + r > top && y - r < bottom
  if (visible(581, 164, 210))
    wheel(b, 581, 164, 189, t * 0.05 + spin * 0.4 + run * 0.12, '#34485c', '#91766b')
  if (visible(840, 430, 166)) wheel(b, 840, 430, 150, -t * 0.16)
  if (visible(321, 510, 125)) wheel(b, 321, 510, 109, t * 0.24)
  if (visible(732, 705, 100)) wheel(b, 732, 705, 85, spin * 0.43 + run * 0.24, '#553e4d', '#a66a51')
  for (let i = 0; i < 5; i++) {
    const v = (t * 0.095 + i * 0.2) % 1
    const x = 635 - 250 * v + 125 * sin(10 * v),
      y = -39 + 890 * v
    disk('#a99245', x, y, 6, 2)
    d(hot, x - 2, y - 1, 5)
  }
}

function heart(b, t, g, left, top, right, bottom) {
  const { d, disk } = b
  for (let k = -1; k < 8; k++) {
    const x = 40 + 217 * k
    if (x + 350 < left || x - 38 > right) continue
    for (let j = floor(top / 16) - 1; j <= Math.ceil(bottom / 16); j++) {
      const y = j * 16,
        X = x + sin(y * 0.009 + k) * 34
      d('#252038', X, y, 128, 19)
      for (let i = 0; i < 8; i++)
        d(
          ['#31243e', '#443044', '#543648', '#30243c'][i % 4],
          X + i * 14 + 6 * sin(0.6 * j + i),
          y,
          12,
          18,
        )
    }
    for (let j = 0; j < 4; j++) {
      const y = -120 + j * 330 + 60 * sin(k * 8)
      if (y + 155 < top || y - 113 > bottom) continue
      branch(b, '#262138', [
        [x + 76, y + 120, 54],
        [x + 101, y + 46, 27],
        [x + 245, y - 45, 11],
        [x + 287, y - 74, 2],
      ])
      if (j === 0 || j === 1) {
        stamp(b, 'leaves/' + k + '/' + j, x + 10, floor(y) - 90, 302, 166, ({ disk, d }) => {
          for (let i = 0; i < 18; i++) {
            const X = x + 50 + i * 13,
              Y = y - 35 + 21 * sin(i * 0.63 + k)
            disk('#1c3a41', X, Y, 39, 27)
            disk('#306052', X, Y - 11, 37, 18)
            disk('#4f805c', X, Y - 20, 24, 10)
            if (i % 2) d('#326557', X, Y + 10, 2, 18 + (i % 4) * 18)
          }
        })
      } else if ((k + j) % 3 !== 1) {
        const X = x + 148,
          Y = y + 39
        branch(b, '#231c32', [
          [x + 66, y + 98, 22],
          [X - 10, Y + 10, 13],
          [X + 48, Y, 3],
        ])
        disk('#17182e', X, Y + 1, 47, 7)
        cottage(b, X, Y, 30, '#60404a', '#79444c', g.night ? hot : '#ce8855')
        for (let i = 0; i < 5; i++)
          disk('#9790a14a', X + 18 + sin(i + t) * 9, Y - 54 - ((i * 8 + t * 9) % 42), i + 1)
      }
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = ((i * 431) % 1321) + 16 * sin(i + t * 0.73),
      y = 1250 - ((i * 371 + t * 14) % 1370)
    if (x < left - 18 || x > right + 18 || y < top - 18 || y > bottom + 18) continue
    if (i % 4 === 0) halo(b.ctx, x, y, 18, '#e5ffa8')
    disk('#e3f299', x, y, 1 + cos(i + t * 2) * 0.5)
  }
}

export function migrant(b, x, y, t, c) {
  for (const j of [-1, 1]) {
    const z = y + sin(t) * 19 * j
    hull(b, c, [
      [x - 11, y],
      [x + j * 12, z - 8],
      [x + j * 33, z - 10],
      [x + 8, y + 4],
    ])
  }
  b.disk(c, x, y, 13, 4)
  b.d(hot, x + 8, y - 1, 2)
  for (let i = 0; i < 24; i++) b.d(c, x - 12 - i, y + sin(i * 0.2 + t) * i * 0.35, 2)
}

function mountain(b, t, g, l, u, W, H) {
  const { d, line } = b
  for (let j = 0; j < 24; j++) {
    const x = ((j * 166 + 13 * t) % 2160) - 358,
      y = -168 + 117 * sin(j * 13)
    if (x + 142 < l || x - 45 > l + W || y + 19 < u || y - 19 > u + H) continue
    for (let i = 0; i < 5; i++)
      b.disk('#f2d8ee2a', x + 24 * i, y - 5 * sin(i * 5 + j), 43, 9 + 3 * sin(i))
  }
  // The two ridges move at different depths. Each fall spills from
  // a lip in the nearer ridge and disappears behind the mine wall.
  b.ctx.save()
  b.ctx.translate(round(l * 0.17), round(u * 0.09))
  for (let i = 0; i < 10; i++) {
    const x = i * 205 - 206,
      y = abs(sin(i * 5 + 3)) * 208 - 92
    if (x + 270 < l * 0.83 || x - 260 > l * 0.83 + W || y > u * 0.91 + H) continue
    const peak = floor(y)
    stamp(b, 'summit/' + g.night + '/' + i, x - 249, peak, 484, 644 - peak, (b) => {
      const far = g.night ? '#384679' : '#6778a0'
      const ridge = [
        [x - 248, 643],
        [x - 128, y + 180],
        [x - 97, y + 160],
        [x - 56, y + 64],
        [x - 22, y + 41],
        [x, y],
        [x + 19, y + 18],
        [x + 65, y + 104],
        [x + 92, y + 117],
        [x + 232, 642],
      ]
      hull(b, far, ridge)
      hull(b, g.night ? '#262f58' : '#404e78', [
        [x, y],
        [x + 19, y + 18],
        [x + 65, y + 104],
        [x + 92, y + 117],
        [x + 232, 642],
        [x - 70, 642],
        [x + 5, y + 151],
        [x - 11, y + 116],
        [x + 8, y + 60],
      ])
      hull(b, g.night ? '#7789b3' : '#dccfdc', [
        ...ridge.slice(3, 8),
        [x + 20, y + 61],
        [x + 28, y + 91],
        [x - 1, y + 39],
        [x - 27, y + 94],
        [x - 24, y + 56],
        [x - 56, y + 80],
      ])
    })
    line('#8790b090', x - 68, y + 123, x - 116, y + 249, 3)
    line('#9ea3c674', x - 65, y + 149, x - 89, y + 227, 2)
  }
  b.ctx.restore()
  for (let i = -1; i < 8; i++) {
    const x = i * 242,
      y = 342 + 86 * sin(4 * i)
    if (x + 253 < l || x - 254 > l + W) continue
    if (y > u + H || 832 < u) continue
    stamp(b, 'ridge/' + i, x - 251, floor(y), 504, 832 - floor(y), (b) => {
      hull(b, '#243057', [
        [x - 250, 824],
        [x - 67, y + 86],
        [x - 35, y + 63],
        [x, y],
        [x + 53, y + 52],
        [x + 93, y + 147],
        [x + 251, 831],
      ])
      hull(b, '#385587', [
        [x - 250, 824],
        [x - 67, y + 86],
        [x - 35, y + 63],
        [x, y],
        [x - 18, y + 98],
        [x - 72, 825],
      ])
    })
  }
  for (const x of [282, 837]) {
    const y = x === 282 ? 211 : 260
    if (x + 160 < l || x - 56 > l + W) continue
    stamp(b, 'falls/' + x, x - 63, y - 9, 242, 806 - y, (b) =>
      hull(b, '#34466e', [
        [x - 62, 700],
        [x - 33, y + 58],
        [x - 7, y + 14],
        [x + 42, y - 8],
        [x + 92, y],
        [x + 136, y + 62],
        [x + 177, 796],
      ]),
    )
    for (let i = 0; i < 25; i++) {
      const a = x + i * 4,
        drop = y + round(4 * sin(i * 0.39) + 8 * cos(i * 0.12))
      d('#6a94b9', a, drop, 4, 780 - drop)
      d('#99d6ec80', a, drop, 2 + (i % 3), 325 + i * 5)
      d('#c5efef', a, drop, 4, 3)
      for (let j = 0; j < 3; j++)
        d('#d3ebfba2', a, drop + 3 + ((i * 32 + j * 124 + 68 * t) % 438), 2, 5 + (i % 17))
    }
  }
  for (let i = 0; i < 7; i++) {
    const x = ((t * 42 + 178 * i + 170) % 1550) - 93
    if (x < l - 40 || x > l + W + 40) continue
    migrant(b, x, 133 + i * 32 + 32 * sin(x * 0.014 + i), t * 2 + i, '#303960')
  }
  for (let x = l; x < l + W; x++) {
    const edge = 627 + round(48 * sin(x * 0.017) + 13 * sin(x * 0.067) + 5 * sin(x * 0.24))
    d('#1f2345', x, edge, 1, 735)
    d('#364067', x, edge, 1, 9 + 6 * sin(x * 0.076))
  }
  for (let j = 0; j < 8; j++) {
    const x = 236 * j - 130,
      y = 752 + 61 * sin(j * 8)
    if (x - 86 > l + W || x + 205 < l || y - 96 > u + H) continue
    // Behind the timbers is one continuous wall, including the joins
    // below the ice where mine bays are staggered.
    d('#14182d', x - 80, y, 264, 640)
    d('#303455', x - 61, y - 3, 30, 488)
    for (let i = 0; i < 4; i++) line('#22213f', x - 53, y + 116 * i, x + 178, y + 116 * i - 93, 11)
    d('#8d6460', x - 80, y + 37, 280, 3)
    beacon(b, x - 46, y + 21, fire, 37)
  }
  if (u + H >= 820 && l < 550 && l + W > 330) wheel(b, 442, 925, 91, -t * 0.19, '#503745', '#855659')
  const change = g.foundAt['west-wind']
  const drift = g.finds.has('west-wind') ? t * 24 + 42 * (g.reduced ? 0 : (change ?? 0)) : t * 66
  for (let i = 0; i < 180; i++) {
    const x = 1470 - ((i * 71 + drift) % 1600)
    d('#dee9fd95', x, ((t * 19 + i * 163) % 854) - 211, 2, 1)
  }
}

export function horizon(b, g, t, l, u, W, H) {
  const { d, disk } = b
  const id = g.hollow,
    stops = colors[id]
  for (let j = -(u & 3); j <= H; j += 4) {
    const h = max(0, min(3.999, (j + u + 310) / 336)),
      a = floor(h)
    let c = blend(stops[a], stops[a + 1], h - a)
    if (g.night) c = blend(c, '#091433', 0.38)
    d(c, l, u + j, W, 4)
  }
  b.ctx.save()
  b.ctx.translate(round(l * 0.28), round(u * 0.13))
  if (id === 'mount' || id === 'sign' || id === 'tree') {
    const y = id === 'sign' ? 320 : -98
    disk(g.night ? '#d2dbff' : '#ffe2aa', 471, y, 53)
    halo(b.ctx, 471, y, 150, '#fcc481')
    for (let i = 0; i < 155; i++)
      d('#e4d6ff90', ((i * 139) % 1671) - 217, -351 + ((i * 63) % 761), i % 13 ? 1 : 3)
  }
  for (let x = floor((l - round(l * 0.28)) / 4) * 4; x < l - round(l * 0.28) + W; x += 4) {
    const y = 124 + sin(x * 0.013) * 42 + sin(x * 0.027) * 22 + sin(x * 0.086) * 7
    d(id === 'mount' ? '#655987' : '#232144', x, y, 4, 983)
  }
  b.ctx.restore()
  if (id === 'mill') reservoir(b, t, g, l, u, l + W, u + H)
  if (id === 'tree') heart(b, t, g, l, u, l + W, u + H)
  if (id === 'mount') mountain(b, t, g, l, u, W, H)
}
