import { hull, smooth } from '../../lands/kit/behind/marks.js'
import { halo } from './light.js'
import { blend } from './palettes.js'

const { abs, cos, sin, round, PI } = Math
const lamp = '#ffce85'
const foam = '#a9dcf6'

// The lighthouse stands on a dog-eared island. Its lamp still turns inside
// the circle the draughtsman used to lay out the glazed room.
function beacon(b, p) {
  const { d, line, disk } = b
  for (let i = 0; i < 362; i++) {
    const a = (i * PI) / 181
    const r = i % 15 === 0 ? 59 : 55
    d(p.rim + '70', 199 + r * cos(a), 54 + r * sin(a))
  }
  line(p.rim + '56', 199, -30, 199, 134)
  line(p.rim + '56', 109, 54, 288, 54)
  hull(b, p.near, [
    [111, 157],
    [158, 117],
    [201, 115],
    [231, 118],
    [297, 157],
  ])
  hull(b, p.far, [
    [111, 157],
    [158, 117],
    [189, 120],
    [156, 126],
  ])
  hull(b, p.mid, [
    [138, 158],
    [165, 128],
    [189, 119],
    [208, 124],
    [183, 151],
  ])
  hull(b, p.far, [
    [233, 146],
    [211, 120],
    [231, 118],
    [287, 154],
  ])
  hull(b, p.near, [
    [181, 121],
    [190, 61],
    [208, 61],
    [217, 121],
  ])
  hull(b, p.haze, [
    [183, 120],
    [191, 62],
    [197, 62],
    [195, 124],
  ])
  hull(b, p.far, [
    [195, 124],
    [197, 62],
    [206, 62],
    [211, 120],
  ])
  for (let y = 68; y < 115; y += 20) {
    const w = round(9 + (y - 68) / 7)
    hull(b, p.mid, [
      [199 - w, y],
      [199 + w, y + 6],
      [200 + w, y + 15],
      [198 - w, y + 9],
    ])
    d(p.near, 198, y + 4, 4, 8)
    d(lamp, 199, y + 5, 2, 5)
  }
  d(p.near, 192, 103, 9, 20)
  disk(p.near, 196, 104, 4)
  d('#df9c68', 193, 105, 2, 16)
  d(p.near, 184, 60, 31, 4)
  d(p.haze, 184, 60, 31)
  d(p.near, 189, 46, 21, 14)
  d('#c17c56', 191, 48, 17, 11)
  d(lamp, 193, 48, 13, 11)
  for (const x of [193, 204]) d(p.mid, x, 47, 2, 13)
  hull(b, p.near, [
    [184, 47],
    [199, 33],
    [214, 47],
  ])
  hull(b, p.haze, [
    [184, 47],
    [199, 33],
    [194, 46],
  ])
  d(p.near, 199, 25, 1, 10)
  hull(b, lamp, [
    [199, 25],
    [212, 28],
    [199, 31],
  ])
}

function beam(b, t) {
  const u = cos(t * 0.69 + 2.8)
  const end = 199 + 203 * u
  const lift = 54 - 22 * sin(t * 0.69 + 2.8)
  const w = 24 * abs(u)
  for (let i = 1; i <= 8; i++) {
    const f = 0.62 + i * 0.05
    const y = 54 + (lift - 54) * f
    const x = 199 + (end - 199) * f
    hull(b, lamp + '05', [
      [199, 51],
      [x, y - w * f],
      [x, y + w * f],
      [199, 57],
    ])
  }
  halo(b.ctx, 199, 54, 51, lamp)
  b.disk('#fff1b4', 199, 54, 3)
}

// Each paper wave turns along one fold. The top edge is left uninked so
// the sea can't be mistaken for the white edge of a walkable ruler.
function breaker(b, p, x, y, w, h) {
  const a = [x, y],
    v = [x + w * 0.73, y - h],
    c = [x + w, y + 3]
  const crease = [x + w * 0.44, y + h * 0.24]
  hull(b, p.mid, [a, v, c, crease])
  hull(b, p.far, [a, v, crease])
  hull(b, p.haze, [a, v, [v[0] - w * 0.18, v[1] + h * 0.38]])
}

function skiff(b, p, x, y, k) {
  hull(b, p.mid, [
    [x - k, y - 2],
    [x + k, y - 2],
    [x + 0.55 * k, y + k * 0.28],
    [x - k * 0.7, y + k * 0.28],
  ])
  hull(b, p.rim, [
    [x - k * 0.8, y - 4],
    [x, y - k * 1.25],
    [x, y - 4],
  ])
  hull(b, p.haze, [
    [x + 2, y - k],
    [x + k * 0.73, y - 4],
    [x + 2, y - 4],
  ])
  b.d(lamp, x - 2, y - 1, 3, 2)
}

// A single sheet bent at three creases. The head rolls first, the flukes
// follow the tail and the near fin opens as the whale clears the waves.
function whale(b, p, clock) {
  const u = clock / 11
  if (u >= 1) return
  const x = -253 + 272 * u
  const y = 250 - 163 * sin(u * PI)
  const pitch = -0.66 * cos(PI * u)
  const flap = sin(13 * u + 0.8)
  const point = (origin, angle) => {
    const [a, v] = origin
    const c = cos(angle),
      s = sin(angle)
    return (i, j) => [a + i * c - j * s, v + i * s + j * c]
  }
  const back = point([x, y], pitch)
  const tail = point(back(-42, -6), 0.88 * pitch + 0.42 * flap)
  const fin = point(tail(-36, 1), 0.68 * pitch + 0.54 * sin(13 * u - 0.24))
  const tip = back(78, 3)
  const brow = back(65, -20)
  const crown = back(39, -31)
  const dorsal = back(-8, -26)
  const joint = back(-48, -13)
  const hinge = fin(0, 0)
  const bottom = back(-7, 19)
  const chin = back(43, 26)
  const eye = back(26, 7)
  const nose = back(64, 18)
  const fan = fin(-27, -37)
  const lobe = fin(-21, 24)
  const bend = fin(-10, 0)
  const tipFin = back(-29 + 14 * flap, 45 + 7 * flap)
  hull(b, '#4879ae', [joint, tail(-32, -3), fan, bend, lobe, tail(-28, 6), bottom])
  hull(b, '#83bddc', [hinge, fan, fin(-20, -12), bend])
  hull(b, '#37669e', [hinge, bend, lobe])
  b.line(foam, ...hinge, ...fan)
  hull(b, '#70a6ce', [tip, brow, crown, dorsal, joint, hinge, bottom, chin, nose])
  hull(b, '#5285b7', [joint, dorsal, eye, bottom, hinge])
  hull(b, '#b5d7e4', [bottom, eye, tip, nose, chin])
  hull(b, '#89b7cf', [eye, bottom, chin])
  hull(b, '#8ec5e5', [brow, crown, dorsal, eye])
  hull(b, '#669dcc', [eye, brow, tip])
  hull(b, foam, [crown, dorsal, back(41, -26), brow])
  hull(b, '#375c93', [joint, back(-24, -20), back(-34, -30)])
  hull(b, '#3a659a', [eye, back(-11, 8), tipFin])
  hull(b, '#9ccfe5', [eye, tipFin, back(7, 27)])
  b.line(foam, ...joint, ...dorsal)
  b.line(foam, ...eye, ...tipFin)
  b.line(p.far, ...eye, ...nose)
  b.line(p.far, ...nose, ...tip)
  // The dashed score lines survive the leap, like the crease marks on a plan.
  for (let n = 0; n < 6; n++) {
    b.line('#bbe1f1', ...back(-30 + 7 * n, -16 + 3 * n), ...back(-26 + 7 * n, -14 + 3 * n))
  }
  const closed = abs(u - 0.59) < 0.012
  b.disk(p.near, ...eye, 4, closed ? 1 : 4)
  if (!closed) {
    b.disk(lamp, ...eye, 2)
    b.d(p.near, ...back(27, 7), 2, 2)
    b.d(foam, ...back(25, 6))
  }
  b.line(foam, ...back(21, 2), ...back(31, -1))
  // A breath of tiny cuttings, each turning over once as it falls.
  for (let i = 0; i < 14; i++) {
    const age = (u - 0.385 - i * 0.004) / 0.225
    if (age < 0 || age > 1) continue
    const [a, v] = back(28, -28)
    const z = age * (cos(i * 7.1) * 46 - 22)
    const h = (age * age - age) * (100 + 51 * sin(i * 8.4)) + age * 9
    const w = (3 + sin(i)) * sin(age * PI)
    const side = w * cos(age * 9 + i)
    hull(b, side > 0 ? foam : p.haze, [
      [a + z - side, v + h],
      [a + z + w, v + h - w],
      [a + z + side, v + h + w],
    ])
  }
}

// The two punctures in the water linger after the tail disappears.
function spray(b, x, t) {
  if (t <= 0 || t >= 1) return
  for (const dir of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      const u = (t - i * 0.016) * 1.2
      if (u <= 0 || u >= 1) continue
      const a = x + dir * (21 + 5 * i) * u
      const v = 148 - (122 + 43 * cos(4.6 * i)) * u * (1 - u)
      const w = (1.8 + 1.5 * sin(i)) * sin(u * PI)
      hull(b, i % 3 ? '#6ca1ce' : foam, [
        [a - w, v],
        [a + w, v - w],
        [a + w, v + 4 * w],
      ])
    }
  }
  const u = smooth(t)
  for (let i = 0; i < 5; i++) {
    const half = round((22 + i * 13) * u)
    const w = round(half * (1 - u))
    if (w) {
      b.d(foam, x - half, 144 + i * 3, w)
      b.d(foam, x + half - w, 144 + i * 3, w)
    }
  }
}

export function paperSea(b, p, move) {
  const { d, line, rnd } = b
  // Continue the construction marks from the first sheet, bending the
  // baseline of the old hills down towards the first whitecap.
  for (let i = 0; i < 9; i++) {
    const x = -331 + i * 81
    const y = round(58 + 34 * sin(i * 0.81))
    d(p.rim + '36', x, 0, 1, 148)
    d(p.rim + '86', x - 3, y, 7)
    d(p.rim + '86', x, y - 3, 1, 7)
  }
  for (let j = 0; j < 3; j++) line(p.rim + '40', -375 + j * 15, 42 + j * 23, 296 + j * 16, 58 + j * 28)
  const coast = [
    [-396, 189],
    [-298, 131],
    [163, 131],
    [298, 122],
    [391, 195],
  ]
  hull(b, blend(p.far, p.haze, 0.23), coast)
  for (let i = 0; i < 186; i++)
    d(i % 3 ? p.far : p.rim + '7a', -290 + rnd() * 601, 133 + rnd() * 31, 1 + rnd() * 10)
  beacon(b, p)
  move((b, t) => {
    beam(b, t)
    skiff(b, p, -257 + 9 * sin(t * 0.41), 133 + sin(t * 1.5), 17)
    skiff(b, p, 95 + 7 * sin(t * 0.32), 132 + sin(t * 1.2), 10)
    skiff(b, p, 316 + 6 * sin(t * 0.37), 141 + sin(t * 1.3), 15)
    for (let i = 0; i < 14; i++)
      breaker(b, p, -318 + i * 44 + 6 * cos(t * 0.81 + i), 142, 57, 6 + 3 * sin(t + i * 3.6))
    const age = (t + 5.3) % 13
    whale(b, p, age)
    hull(b, p.far, [
      [-386, 193],
      [-322, 144],
      [331, 144],
      [402, 193],
    ])
    spray(b, -153, (age - 1.35) / 1.9)
    spray(b, 9, (age - 7.08) / 2.0)
    for (let i = 0; i < 9; i++)
      breaker(b, p, -348 + i * 76 + 5 * cos(t * 0.94 + i), 162, 102, 12 + 7 * sin(t + i * 1.6))
  })
}

export function folds(add, p) {
  for (const x of [2060, 3590])
    add(x, 149, 130, (b, move, ground) => {
      const side = x === 2060 ? -1 : 1
      for (let i = 0; i < 4; i++) {
        const u = (i - 2) * 44
        const top = ground(u) - 22 - 36 * b.rnd()
        const a = [u + side * 22, top]
        const z = [u - side * 54, ground(u - side * 54) + 36]
        const v = [u + side * 36, ground(u + side * 36) + 160]
        const c = [u, ground(u) + 175]
        hull(b, p.mid, [a, z, c, v])
        hull(b, p.far, [a, z, c])
        b.line(p.haze, ...z, ...a)
        const [left, y] = a
        for (let j = 1; j < 10; j++) b.d(p.haze + 'b8', left, y + 6 * j, 1, 3)
      }
    })
}
