import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink, plum, red, rose, peach, cream } from '../../../art/brush.js'
import { pattern } from '../actors/pattern.js'
import { casement, foliage, footing } from './detail.js'

const S = Math.sin,
  R = Math.round

// Narrow stands of poplar follow the folds in the downs.
export function downs({ d, disk, rnd }, { W, H, night }) {
  const hills = night ? ['#343c60', '#292f54', '#202644'] : ['#995a70', '#754860', '#503755']
  for (const [i, c] of hills.entries()) {
    const ridge = (x) => R(139 + i * 21 + (22 - i * 4) * S(x / 71 + i * 2) + 6 * S(x / 26 + i))
    for (let x = 0; x < W; x++) {
      const y = ridge(x)
      d(c, x, y, 1, H - y)
      if (rnd() < 0.38) d(c, x, y - rnd() * 4, 2, 5)
      if (S(x / 38 + i) + S(x / 13) > 0.9 && x % 7 === 0) {
        const h = R(5 + rnd() * (9 + i * 4))
        disk(c, x, y - h / 2, 2 + i, h * 0.7)
      }
      if (i === 1 && x % 28 === 0) d(hills[0], x, y + 3 + rnd() * 15, rnd() * 13)
    }
  }
}

const sack = pattern(-7, -19, [
  '....KCCKYK....',
  '.....KYYK.....',
  '.....KLLKK....',
  '....KYYYoK....',
  '...KCYCYYoK...',
  '..KCCYYGYGoK..',
  '..KCYYYGYYoK..',
  '.KCCYRLYRYYoK.',
  '.KCYGYRLYYGoK.',
  '.KCYYRLYRYYoK.',
  '.KCYGYRLYYGoK.',
  '.KCCYYRYYGGoK.',
  'KCCYYYRYYYoGoK',
  'KCYRYYYYYYoGoK',
  'KCYRRRRRRRoGoK',
  'KCCYYYGYYGGooK',
  'KYYGGYYGGGooLK',
  '.KGGGGGooooLK.',
  '..KKKKKKKKKK..',
])

function pears(b, x, y, side, leaves, season) {
  const { d, line, rnd, disk } = b
  for (const [i, w] of [10, 6, 2].entries()) {
    const c = [ink, '#61334a', rose][i]
    line(c, x - 4, y - 6, x + side * 6 - 4, y - 41, w)
    line(c, x + side * 6 - 4, y - 41, x - 13 * side - 4, y - 73, w)
    line(c, x + side * 5 - 2, y - 33, x + 29 * side - 2, y - 56, w * 0.62)
    line(c, x - 2, y - 51, x - 29 * side - 2, y - 57, w * 0.64)
  }
  for (const [dx, v, r] of [
    [-26, 57, 21],
    [30, 60, 20],
    [-12, 77, 29],
    [15, 73, 19],
    [0, 56, 17],
  ]) {
    const u = x + side * dx
    foliage(b, u, y - v, r, leaves)
    for (let j = 0; j < 4; j++) {
      const a = u + (rnd() - 0.5) * r * 1.7,
        h = y - v + rnd() * r * 0.48
      if (season === 'winter') {
        d('#abbbd6', a - 2, h - 4, 5)
        continue
      }
      if (season === 'spring') {
        disk('#f5988d', a, h - 2, 2)
        d(cream, a, h - 2)
        continue
      }
      d('#612e47', a, h - 3, 1, 6)
      disk('#bc5744', a, h + 3, 2, 2)
      d('#ed9543', a - 1, h, 3, 4)
      d(peach, a - 1, h + 1, 1, 2)
      d(leaves[3], a + 1, h - 2, 2)
    }
  }
}

function sails({ d, line, disk }, x, y, angle, broken) {
  for (let j = 0; j < 4; j++) {
    const a = angle + (j * Math.PI) / 2,
      u = Math.cos(a),
      v = S(a)
    const len = broken && j === 2 ? 25 : 65
    // Intersect each pixel row with the four edges of the turning canvas.
    function cloth(start, end) {
      const corners = [
        [start, 0],
        [end, 0],
        [end, 6 + end * 0.085],
        [start, 6 + start * 0.085],
      ].map(([r, w]) => [r * u - w * v, r * v + w * u])
      const rows = corners.map((p) => p[1])
      for (let i = Math.ceil(Math.min(...rows)); i < Math.max(...rows); i++) {
        let left = Infinity,
          right = -Infinity
        for (let k = 0; k < 4; k++) {
          const [a, b] = corners[k],
            [c, e] = corners[(k + 1) % 4]
          if (i < Math.min(b, e) || i >= Math.max(b, e)) continue
          const cross = a + ((c - a) * (i - b)) / (e - b)
          left = Math.min(left, cross)
          right = Math.max(right, cross)
        }
        if (right > left) d(broken ? '#c58c72' : '#ffe29c', x + R(left), y + i, R(right) - R(left) + 1)
      }
    }
    if (!broken) cloth(16, 64)
    else if (j !== 2) {
      cloth(16, 24)
      cloth(31, j === 1 ? 45 : 64)
    }
    line(ink, x - 1, y - 1, x + len * u - 1, y + len * v - 1, 3)
    line(rose, x, y, x + len * u, y + len * v)
    if (len > 30) {
      line('#783c4a', x + 16 * u - 7 * v, y + 16 * v + 7 * u, x + 64 * u - 11 * v, y + 64 * v + 11 * u)
      for (let r = 17; r <= 64; r += 9)
        line(red, x + r * u, y + r * v, x + r * u - v * (6 + r * 0.085), y + r * v + u * (6 + r * 0.085))
    }
  }
  disk(ink, x, y, 6)
  disk(rose, x, y, 4)
  disk(cream, x - 1, y - 1, 2)
}

function mill(b, y, restored, snow) {
  const { d, line, rnd, hanging } = b
  const x = 1120
  for (let i = 0; i < 129; i++) {
    const w = R(17 + i * 0.135)
    d(ink, x - w - 1, y + i, 2 * w + 3)
    d('#804e60', x - w, y + i, w * 2 - 2)
    d('#c77962', x - w, y + i, w * 1.38)
    d('#eca977', x - w, y + i, w * 0.56)
    if (i % 5 === 0) d(rose, x - w + 2 + rnd() * w, y + i, 5 + rnd() * 6)
    if (i % 8 === 0) d('#633d56', x + w - 9, y + i, 7)
  }
  for (let i = 0; i < 22; i++) {
    const w = R(2 + 21 * (i / 21) ** 1.4)
    d(ink, x - w - 1, y - 19 + i, 2 * w + 3, 4)
    d(i % 5 ? '#87384c' : '#622843', x - w, y - 19 + i, w * 1.48)
    d(snow ? cream : rose, x - w, y - 19 + i, 3)
  }
  d(ink, x - 1, y - 29, 2, 13)
  d(restored ? peach : red, x, y - 28, 11, 4)
  casement(b, x, y + 27, restored)
  casement(b, x + 17, y + 73, restored)
  b.disk(ink, x - 7, y + 87, 13)
  b.disk('#642a40', x - 7, y + 87, 11)
  d(ink, x - 20, y + 87, 27, 35)
  for (let i = 0; i < 6; i++) d(i % 2 ? '#7f3744' : '#8f454c', x - 18 + i * 4, y + 87, 4, 32)
  for (const h of [89, 109]) d(ink, x - 18, y + h, 9, 2)
  d(peach, x + 1, y + 99, 2, 3)
  d(ink, x + 26, y + 66, 29, 6)
  d(rose, x + 27, y + 66, 27)
  line(ink, x + 29, y + 86, x + 46, y + 70, 3)
  d(ink, x + 47, y + 68, 7, 14)
  d(rose, x + 48, y + 69, 3, 12)
  for (let i = -30; i <= 30; i += 6) d(ink, x + i, y + 37, 2, 12)
  for (const sign of [-1, 1]) line(ink, x + sign * 30, y + 49, x + sign * 21, y + 60, 3)
  for (const h of [37, 47]) {
    d(ink, x - 33, y + h, 67, h === 37 ? 3 : 6)
    d(peach, x - 32, y + h, 64)
    d(red, x - 32, y + h + 1, 64)
  }
  if (!restored) {
    hanging(x - 28, y + 49, 23)
    hanging(x + 25, y + 49, 13)
    sails(b, x, y, 0.59, true)
  }
}

const flock = [428, 466, 495]
const hub = 117

export function farms(b, { W, ground, night, season, restored }) {
  const { d, line, disk, rnd } = b,
    snow = season === 'winter'
  const grain = night
    ? ['#302940', '#493450', '#875669', '#b17c77']
    : snow
      ? ['#484363', '#605878', '#99a0b8', '#dee5f3']
      : season === 'spring'
        ? ['#472f47', '#74424d', '#9d684a', '#dda456']
        : ['#4b2e43', '#854049', '#bd6044', '#f9b050']
  const hedge = night
    ? [ink, '#202342', '#313350', '#804657']
    : ['#291d34', '#41334b', '#6a4650', '#c37746']
  // A patchwork of terraces with an open pasture below the orchard.
  for (let x = 0; x < W; x++) {
    const y = R(174 + S(x / 70) * 9 + S(x / 29) * 4)
    const field = R(192 + S(x / 51) * 10)
    d(grain[1], x, y, 1, 100)
    d(grain[2], x, y, 1, 5 + rnd() * 3)
    d(grain[0], x, field, 1, 84)
    d(grain[2], x, field, 1, 13 + rnd() * 8)
    d(grain[3], x, field, 1, 1 + rnd() * 2)
    if (x % 11 === 0) line(grain[1], x, field + 1, x + S(x / 70) * 24, field + 19, 2)
    if (x % 13 === 0) disk(hedge[1], x, y - 1, rnd() * 8 + 2, 2 + rnd() * 5)
    const pasture = R(ground(x)) - 21
    d(grain[1], x, pasture, 1, 24)
    d(grain[2], x, pasture, 1, 1 + rnd() * 5)
    if (rnd() < 0.22) d(grain[3], x, pasture, 2)
  }
  for (const [x, h] of [
    [29, 85],
    [49, 64],
    [390, 73],
    [529, 91],
    [992, 87],
    [1009, 99],
    [1230, 73],
    [1331, 92],
    [1349, 67],
  ]) {
    const y = R(ground(x))
    d(ink, x - 2, y - h, 4, h)
    for (let j = 0; j < h - 9; j += 7) {
      const w = 3 + 7 * S((j * Math.PI) / h)
      disk(hedge[0], x, y - h + j, w, 10)
      disk(hedge[1], x - 2, y - h + j - 1, w * 0.7, 8)
      for (let i = 0; i < 4; i++) d(hedge[2], x - w + rnd() * w, y - h + j + rnd() * 6, 1, 2 + rnd() * 4)
    }
  }
  for (const x of flock) {
    const y = ground(x) - 20
    // Flatten a hoof-width of the sloping pasture beneath each sheep.
    for (let i = -10; i <= 10; i++) {
      const depth = R(ground(x + i) - ground(x))
      if (depth > 0) d(grain[2], x + i, y, 1, depth + 1)
    }
    disk('#38213b', x, y, 11, 2)
    for (const u of [-6, -3, 3, 6]) d(ink, x + u, y - 6, 2, 7)
    disk('#ad7468', x, y - 7, 9, 5)
    for (const u of [-5, 0, 5]) disk(night ? '#b298a6' : '#ffd992', x + u, y - (u ? 9 : 10), 4, 4)
  }
  for (const [a, z] of [
    [0, 109],
    [247, 271],
    [329, 411],
    [517, 575],
    [882, 947],
    [972, 1061],
    [1299, 1440],
  ]) {
    for (let x = a; x < z; x += 2) {
      const h = R(6 + 12 * rnd() + 4 * S(x / 10)),
        y = ground(x) - h
      d(grain[1], x, y, 2, h + 2)
      d(grain[2], x, y, 1, h)
      for (let j = 0; j < 4; j++)
        d(j === 3 && !night ? peach : grain[3], x + (j % 2) - j * 0.6, y - j * 2, 1, 2)
    }
  }
  pears(b, 161, ground(161), -1, hedge, season)
  pears(b, 944, ground(944), 1, hedge, season)
  pears(b, 1390, ground(1390), -1, hedge, season)
  const y = ground(1120)
  mill(b, y - hub, restored, snow)
  footing(b, ground, 1088, 1152, y - 3)
  sack(b, 1170, y)
  d(ink, 1164, y - 19, 12, 4)
  d(peach, 1164, y - 16, 12)
}

// At this radius, a turn of 1/65 radian moves the tip by one pixel.
// Reuse one 75 KiB sheet across frames and visits, including reduced motion.
let rotor, previous
function turn(ctx, x, y, angle) {
  const pose = R(angle * 65)
  if (pose !== previous) {
    rotor ??= canvas(138, 138)
    const c = rotor.getContext('2d')
    c.clearRect(0, 0, 138, 138)
    sails(brush(c), 69, 69, pose / 65, false)
    previous = pose
  }
  ctx.drawImage(rotor, x - 69, y - 69)
}

export function harvest(b, { ground, t, ox, W, restored }) {
  const { d, disk } = b
  // The same gust reaches the long rows of grain before the sails.
  for (let x = 0; x < W; x += 5) {
    const u = x + ox
    const y = R(174 + S(u / 70) * 9 + S(u / 29) * 4)
    const wind = S(u / 63 - t * 1.4)
    if (wind > 0.25) {
      d('#ffd37b66', x, y + 2 + wind * 3, 4)
      d('#fcd7985a', x + 3, y + 3, 2, 3)
    }
  }
  if (restored && ox < 1190 && ox + W > 1050) {
    const angle = t * 0.38,
      x = 1120 - ox,
      y = ground(1120) - hub
    turn(b.ctx, x, y, angle)
    const flash = R(10 * Math.max(0, Math.cos(4 * angle)) ** 12)
    if (flash > 0) {
      d(cream, x - flash, y, flash * 2 + 1)
      d(cream, x, y - flash, 1, flash * 2 + 1)
      disk('#ffbb5940', x, y, flash + 5)
    }
    // Meal falls from the chute into the open sack below.
    for (let i = 0; i < 8; i++) d(peach, x + 49 + (i % 3), y + 82 + ((i * 7 + t * 34) % 19), 1, 2)
  }
  for (const u of flock) {
    const x = u - ox
    if (x < -17 || x > W + 17) continue
    const side = u % 2 ? 1 : -1,
      grazing = S(t * 1.16 + u) > 0.44
    const head = ground(u) - 20 - (grazing ? 3 : 10)
    disk(ink, x + side * 8, head, 3, 4)
    d(plum, x + side * 8 - 4, head - 3, 9, 2)
    d(peach, x + side * 9, head - 1)
  }
}
