import { ink, cream, peach, rose } from '../brush.js'
import { anchors, upright } from './builders.js'

const S = Math.sin,
  R = Math.round
const moss = '#32706a',
  leaf = '#71bb84',
  pink = '#f8929a'

// Wind-stunted firs, with exposed boughs beneath the rope walk.
function fir(b, x, h) {
  const { d, line, floor, rnd } = b
  const y = floor(x),
    top = y - h
  upright(b, x, top + 4, 5, '#925453', '#4d3042')
  d(ink, x, top - 7, 2, 12)
  d(leaf, x, top - 6, 1, 4)
  for (let i = 0; i < 4; i++) {
    const v = top + 2 + i * 2
    line(moss, x - i - 2, v, x, v - 6)
    line('#204450', x + i + 2, v, x, v - 6)
  }
  const layers = R(h / 16 + 2 * rnd())
  for (let i = 0; i < layers; i++) {
    const v = top + R((i * (h - 34)) / layers),
      w = 7 + i * (1.8 + 1.9 * rnd())
    for (const side of [-1, 1]) {
      const reach = Math.min(R(w + rnd() * 13), side < 0 ? x - b.left : b.right - x)
      line(ink, x, v, x + side * reach, v + 15, 3)
      for (let j = 0; j <= reach; j++) {
        const a = x + side * j,
          z = v + R((16 * j) / reach + 3 * S(j * 0.31)),
          n = R(8 + rnd() * 11)
        d('#14253c', a, z, 1, n)
        d(i % 2 ? '#204450' : '#245656', a, z, 1, n * 0.58)
        if (rnd() > 0.35) d(j % 3 ? moss : leaf, a, z, 1, 2)
      }
    }
  }
  const vines = R(rnd() * 4)
  for (let i = 0; i < vines; i++) {
    const u = x + R(39 * S(x + i * 5)),
      a = floor(u)
    line(ink, x, y + 11, u, a + 19, 3)
    b.hanging(u, a + 16, 18 + R(rnd() * 38))
  }
}

export function crown(b) {
  const { d, route, floor, rnd } = b
  const trees = anchors(route)
  for (const x of trees) fir(b, x, 135 + R(68 * rnd()))
  for (let i = 1; i < trees.length; i++) {
    const a = trees[i - 1],
      z = trees[i]
    for (let x = a; x < z; x++) {
      const f = (x - a) / (z - a)
      const y = floor(x) - 31 + R(14 * S(Math.PI * f))
      d(ink, x, y, 1, 3)
      d(rose, x, y)
      if (x === a + 8 || x === z - 8) d('#8b4954', x, y + 1, 1, floor(x) - y)
    }
  }
}

function blossom(b, x, y, scale, color) {
  const { disk } = b
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4
    disk(color, x + S(a) * scale, y - Math.cos(a) * scale, scale * 0.8)
  }
  disk(peach, x, y, scale * 0.6)
  disk(cream, x - 1, y - 1, scale * 0.35)
}

// Only the sheltered pockets below the snow line hold flowers.
export function garden(b) {
  const { d, disk, left, right, rnd, floor } = b
  for (let x = left; x <= right; x++) {
    const y = floor(x)
    const drift = R(4 + 6 * S(x * 0.041) + 3 * S(x * 0.083))
    if (drift > 0) {
      d('#7483a2', x, y - drift, 1, drift + 1)
      d('#c7dfe5', x, y - drift, 1, 2)
    } else if (rnd() < 0.21) {
      const h = R(5 + 15 * rnd())
      d(moss, x, y - h, 2, h)
      disk(leaf, x - 2, y - h + 4, 3, 2)
      if (rnd() > 0.39) blossom(b, x, y - h, 2 + rnd(), x % 4 ? pink : cream)
    }
  }
  for (const offset of [152, 431, 652]) {
    const x = left + offset
    for (let j = 0; j < 7; j++) {
      const u = x + R(rnd() * 47)
      b.hanging(u, floor(u) + 11, 12 + R(rnd() * 42))
    }
  }
}
