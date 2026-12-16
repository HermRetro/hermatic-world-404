import { ink, plum, rose, red, peach, cream } from '../../../brush.js'
import { roof, casement } from './detail.js'

const S = Math.sin,
  R = Math.round

export function downs({ d, disk, rnd }, { W, H, night }) {
  const hills = night ? ['#384066', '#292f56', '#1e2545'] : ['#9e6074', '#724960', '#4e3a57']
  for (let i = 0; i < hills.length; i++) {
    for (let x = 0; x < W; x++) {
      const y = R(145 + i * 23 + (21 - i * 5) * S(x * 0.016 + i * 2) + 6 * S(x * 0.04 + i))
      d(hills[i], x, y, 1, H - y)
      if (rnd() < 0.32) d(hills[i], x, y - rnd() * 6, 2, 7)
      if (i && x % 79 < 24 && x % 7 === 0) {
        const h = R(7 + rnd() * 16)
        disk(hills[i], x, y - h * 0.52, 2, h * 0.53)
      }
    }
  }
  // Tiny crofts and their gold squares of lamplight across the valley.
  for (const x of [78, 97, 121, 343, 359, 395, 683, 717, 891, 1180, 1199, 1234]) {
    const y = 178 + R(8 * S(x * 0.03))
    d(hills[2], x, y, 18, 20)
    for (let i = 0; i < 7; i++) d(hills[2], x + 5 - i, y - 7 + i, 8 + i * 2)
    d(hills[2], x + 12, y - 9, 2, 5)
    d(night ? peach : '#c17a6b', x + 3, y + 2, 2, 2)
    d(rose, x + 10, y + 2, 3)
  }
}

function granary(b, x, y, snow) {
  const { d, disk, line } = b
  disk(plum, x + 65, y - 51, 12, 11)
  d('#624358', x + 53, y - 51, 24, 62)
  for (let j = 0; j < 6; j++) d(j === 0 ? rose : '#906064', x + 54 + j * 3, y - 51, 2, 45)
  for (let j = 0; j < 5; j++) d(plum, x + 53, y - 50 + 9 * j, 24, 2)
  d(ink, x - 18, y - 32, 83, 50)
  for (let j = 0; j < 16; j++) d(j < 7 ? '#924454' : '#703951', x - 17 + j * 5, y - 32, 4, 45)
  d('#47273e', x - 12, y - 25, 25, 32)
  for (const sign of [-1, 1]) line(rose, x - 10 * sign, y - 23, x + 10 * sign, y - 2, 2)
  d(peach, x - 14, y - 26, 29)
  roof(b, x, y - 54, 22, 22, 48, snow)
  d(ink, x - 5, y - 43, 10, 8)
  d(rose, x - 4, y - 42, 8)
  casement(b, x + 42, y - 16, false)
}

function sails({ d, line, disk }, x, y, angle, broken) {
  for (let j = 0; j < 4; j++) {
    const a = angle + (j * Math.PI) / 2,
      u = Math.cos(a),
      v = S(a)
    const len = broken && j === 2 ? 28 : 58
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
    if (!broken) cloth(16, 57)
    else if (j !== 2) {
      cloth(16, 24)
      cloth(31, j === 1 ? 39 : 57)
    }
    line(ink, x - 1, y - 1, x + len * u - 1, y + len * v - 1, 3)
    line(rose, x, y, x + len * u, y + len * v)
    if (len > 30) {
      line('#783c4a', x + 16 * u - 7 * v, y + 16 * v + 7 * u, x + 57 * u - 11 * v, y + 57 * v + 11 * u)
      for (let r = 17; r <= 57; r += 10)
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
  for (let i = 0; i < 107; i++) {
    const w = R(17 + i * 0.115)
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
  casement(b, x + 10, y + 69, restored)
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

const flock = [165, 208, 233, 477, 625, 668, 702, 854, 1214, 1256]

export function farms(b, { ground, W, H, night, restored, season }) {
  const { d, rnd, disk, line } = b
  const snow = season === 'winter'
  const grain = night
    ? ['#343053', '#57415c', '#89596b']
    : snow
      ? ['#595878', '#8284a3', '#bac9d6']
      : season === 'spring'
        ? ['#47515a', '#75784e', '#c4ad62']
        : ['#743e50', '#b35a4a', '#e48a4f']
  const crest = (x) => R(192 + 9 * S(x * 0.019) + 4 * S(x * 0.033))
  for (let x = 0; x < W; x++) {
    const y = crest(x)
    d(grain[0], x, y, 1, H - y)
    d(grain[1], x, y, 1, 16)
    d(grain[2], x, y, 1, 1 + rnd() * 2)
    if (rnd() < 0.22) d(grain[2], x, y + 3 + rnd() * 10, 4)
    d(grain[1], x, y + 20, 1, 9 + rnd() * 3)
  }
  for (let x = -60; x < W + 60; x += 12) {
    for (let i = 2; i < 16; i++) {
      const u = x + S(x * 0.024) * i * 1.7
      d(grain[0], u, crest(u) + i, 2)
    }
  }
  for (const x of [36, 91, 275, 523, 538, 559, 767, 932, 1274, 1312, 1382]) {
    const y = ground(x),
      h = R(48 + rnd() * 44)
    d(ink, x - 2, y - h, 4, h + 6)
    disk(ink, x, y - h * 0.65, 10, h * 0.5)
    disk('#353249', x - 3, y - h * 0.7, 7, h * 0.42)
    for (let i = 0; i < 30; i++) d(grain[1], x - 10 + rnd() * 4, y - h + rnd() * h * 0.57, 2, 2)
  }
  // Ragged stands of wheat on the near bank.
  for (const [a, z] of [
    [0, 114],
    [263, 299],
    [527, 580],
    [737, 824],
    [923, 1068],
    [1300, 1440],
  ]) {
    for (let x = a; x < z; x += 2) {
      const y = ground(x),
        h = R(6 + rnd() * 12 + 4 * S(x * 0.1))
      d(grain[0], x, y - h, 2, h + 2)
      d(grain[1], x, y - h, 1, h)
      for (let j = 0; j < 4; j++)
        d(j === 3 && !night ? peach : grain[2], x + (j % 2) - j * 0.6, y - h - j * 2, 1, 2)
    }
  }
  granary(b, 330, ground(330) - 6, snow)
  mill(b, ground(1120) - 94, restored, snow)
  for (const [start, end] of [
    [125, 270],
    [421, 520],
    [587, 761],
    [795, 928],
    [1188, 1350],
  ]) {
    for (let x = start; x < end; x += 18) {
      const y = ground(x),
        next = ground(x + 18)
      for (const h of [7, 13]) {
        line(ink, x, y - h, x + 18, next - h, 3)
        line('#ab6057', x, y - h, x + 18, next - h)
      }
      d(ink, x - 1, y - 17, 4, 20)
      d(rose, x, y - 17, 1, 16)
      d(snow ? cream : peach, x - 1, y - 17, 4)
    }
  }
  for (const x of flock) {
    const y = ground(x) - 21
    disk('#26263880', x, y + 3, 11, 2)
    for (let j = -11; j <= 11; j += 3) d(grain[1], x + j, y + 1 + (j % 3), 2)
    d(ink, x - 5, y - 4, 2, 7)
    d(ink, x + 3, y - 4, 2, 7)
    disk('#a78077', x, y - 5, 8, 5)
    for (const i of [-4, 0, 4]) disk(night ? '#afa1ae' : '#f3cc90', x + i, y - 7 - (i ? 0 : 1), 4, 3)
  }
}

// Sheep graze beyond the rail, raising their heads independently.
export function harvest(b, { ground, t, ox, W, restored }) {
  const { d, disk } = b
  if (restored && ox < 1186 && ox + W > 1054) {
    const angle = t * 0.38,
      x = 1120 - ox,
      y = ground(1120) - 94
    sails(b, x, y, angle, false)
    const flash = R(9 * Math.max(0, Math.cos(4 * angle)) ** 12)
    if (flash > 0) {
      d(cream, x - flash, y, flash * 2 + 1)
      d(cream, x, y - flash, 1, flash * 2 + 1)
      disk('#ffbb5940', x, y, flash + 5)
    }
  }
  for (const u of flock) {
    const x = u - ox
    if (x < -18 || x > W + 18) continue
    const y = ground(u) - 21,
      side = u % 2 ? 1 : -1,
      head = y + (S(t * 1.16 + u) > 0.44 ? -7 : 0)
    disk(ink, x + side * 7, head - 1, 3, 4)
    d(plum, x + side * 7 - 4, head - 4, 9)
    d(peach, x + side * 8, head - 2)
  }
}
