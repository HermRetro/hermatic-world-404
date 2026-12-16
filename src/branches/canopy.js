import { ink, cream, peach, rose } from '../brush.js'
import { beam, lamp, upright } from './builders.js'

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
  for (let i = 0; i < 8; i++) {
    const v = top + i * 15,
      w = 9 + i * 4
    for (const side of [-1, 1]) {
      const reach = w + R(rnd() * 10)
      line(ink, x, v, x + side * reach, v + 15, 3)
      for (let j = 0; j <= reach; j++) {
        const a = x + side * j,
          z = v + R((16 * j) / reach + 3 * S(j * 0.31)),
          n = R(7 + rnd() * 8)
        d('#14253c', a, z, 1, n)
        d(i % 2 ? '#204450' : '#245656', a, z, 1, n * 0.58)
        if (rnd() > 0.35) d(j % 3 ? moss : leaf, a, z, 1, 2)
      }
    }
  }
  for (let i = 0; i < 4; i++) {
    const u = x + R(39 * S(x + i * 5)),
      a = floor(u)
    line(ink, x, y + 11, u, a + 19, 3)
    b.hanging(u, a + 16, 18 + R(rnd() * 38))
  }
}

function finch({ d }, x, y, t, side) {
  const head = R(Math.max(0, S(t * 3 + x)) * 3)
  d('#9e4b45', x - side * 7 - 2, y - 6, 6, 2)
  d('#bb5a4d', x - 5, y - 8, 10, 7)
  d(peach, x - 4, y - 6, 8, 5)
  d('#d64d44', x + side * 3 - 3, y - 11 + head, 6, 6)
  d(ink, x + side * 4, y - 10 + head, 2, 2)
  d(cream, x + side * 7 - 1, y - 8 + head, 3, 2)
  d(ink, x - 2, y - 2, 1, 2)
  d(ink, x + 2, y - 2, 1, 2)
}

export function crown(b) {
  const { left, right, floor, d, line, disk, site, live } = b
  for (const [dx, h] of [
    [69, 153],
    [127, 194],
    [239, 135],
    [319, 201],
    [381, 155],
    [529, 169],
    [596, 198],
    [746, 167],
    [801, 144],
  ])
    fir(b, left + dx, h)
  for (let x = left + 12; x <= right - 12; x += 82) {
    upright(b, x, floor(x) - 32, 3)
    if (x + 82 > right - 12) break
    for (let i = 0; i <= 82; i++) {
      const y = floor(x + i) - 29 + R(10 * S((i * Math.PI) / 82))
      d(ink, x + i, y, 1, 3)
      d(rose, x + i, y)
      if (i % 16 === 0) d('#8b4954', x + i, y + 1, 1, floor(x + i) - y)
    }
  }
  // A forester's lookout tucked around the trunk at the ridge.
  const a = left + 368,
    v = floor(a) - 95
  for (const side of [-1, 1]) {
    upright(b, a + side * 36, v + 26, 4)
    line(ink, a + side * 36, v + 55, a + side * 11, v + 29, 5)
    line(rose, a + side * 36, v + 55, a + side * 11, v + 29, 2)
  }
  for (let i = -54; i <= 54; i++) {
    const roof = v + R(Math.abs(i) * 0.67)
    d(ink, a + i, roof, 1, 9)
    d(i % 8 ? '#8f474b' : '#653347', a + i, roof + 1, 1, 5)
    d('#e38956', a + i, roof)
  }
  beam(b, a - 44, v + 35, 89)
  for (const j of [-29, 29]) lamp(b, a + j, v + 39, 6)
  // A pennant and a weather vane above the lookout.
  d(ink, a - 1, v - 33, 3, 36)
  disk(peach, a, v - 33, 3)
  live(a + 12, v - 22, 21, ({ d }, t) => {
    for (let i = 1; i <= 28; i++) {
      const y = v - 29 + R(i * 0.11 * S(t * 2 + i * 0.29))
      d(i % 6 ? '#bb4d45' : '#dc7950', a + i, y, 1, 14 - i * 0.45)
      d(peach, a + i, y)
    }
  })
  const cones = site('path-cones'),
    root = floor(cones)
  upright(b, cones, root - 52, 3)
  for (const side of [-1, 1]) {
    line(ink, cones, root - 42, cones + side * 15, root - 48, 4)
    line(moss, cones, root - 42, cones + side * 15, root - 48, 2)
    disk(leaf, cones + side * 13, root - 48, 6, 3)
  }
  live(cones, root - 36, 24, ({ disk, d }, t, done) => {
    if (done.has('path-cones')) return
    for (const j of [-11, 0, 11]) {
      const y = root - 37 + (j ? 0 : 5)
      disk('#703345', cones + j, y, 5, 8)
      for (let k = 0; k < 4; k++)
        d(k % 2 ? peach : '#e88a4e', cones + j - 3 + (k % 2), y - 6 + 3 * k, 6 - k, 2)
    }
  })
  const x = site('path-feeder'),
    y = floor(x)
  upright(b, x, y - 35, 4)
  beam(b, x - 25, y - 38, 51)
  for (const i of [-16, 15]) d(ink, x + i, y - 61, 3, 24)
  for (let i = -24; i <= 24; i++) {
    const h = y - 75 + R(Math.abs(i) * 0.7)
    d(ink, x + i, h, 1, 7)
    d(rose, x + i, h + 1, 1, 4)
    d(peach, x + i, h)
  }
  live(x, y - 46, 30, (art, t, done) => {
    if (!done.has('path-feeder')) return
    art.disk(peach, x, y - 39, 7, 2)
    for (const side of [-1, 1]) finch(art, x + side * 9, y - 38, t, -side)
  })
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

function arbor(b, x, r, h) {
  const { line, d, disk, rnd, floor } = b
  const top = floor(x) - h
  for (const j of [-r, r]) {
    upright(b, x + j, top, 4, '#b69ea8', '#654b70')
    line('#603854', x + j, top + 38, x + j * 0.44, top, 4)
    for (let i = 0; i < 7; i++) disk(moss, x + j + 6 * S(i * 2), top + 5 + i * 8, 7, 4)
  }
  beam(b, x - r - 9, top, r * 2 + 19, '#d7a4a1')
  for (let j = -r - 5; j <= r + 5; j += 5) {
    const u = x + j,
      y = top - R(6 + 6 * S(u * 0.09))
    disk('#274259', u, y + 6, 11, 9)
    disk(moss, u, y, 9, 7)
    disk(leaf, u - 1, y - 4, 5, 3)
    if (rnd() > 0.45) blossom(b, u, y - 5, 3, j % 2 ? pink : '#f1bfbb')
    if (rnd() > 0.46) {
      const depth = 12 + R(rnd() * 42)
      d('#3d6e75', u, top + 2, 1, depth)
      for (let k = 3; k < depth; k += 4)
        disk(k < depth - 6 ? '#9c6399' : '#f7a3bf', u + (k % 3) - 1, top + k, 3, 3)
    }
  }
}

export function garden(b) {
  const { d, disk, line, left, right, site, live, rnd, floor } = b
  for (const [dx, r, h] of [
    [121, 64, 100],
    [312, 70, 149],
    [522, 61, 114],
    [729, 65, 130],
  ])
    arbor(b, left + dx, r, h)
  for (let x = left + 10; x < right - 7; x += 6) {
    const y = floor(x),
      h = R(6 + 14 * rnd())
    d(moss, x, y - h, 2, h)
    disk(leaf, x - 2, y - h + 4, 3, 2)
    if (rnd() > 0.42) blossom(b, x, y - h, 2 + rnd(), x % 4 ? pink : cream)
    if (rnd() > 0.7) {
      const h = 24 + R(39 * rnd())
      b.hanging(x, y + 11, h)
      for (let j = 16; j < h; j += 9) disk(moss, x + S(j) * 3, y + j, 4, 2)
      blossom(b, x, y + h + 9, 3, pink)
    }
  }
  // Fan trellises emerge from broad planters at the garden's entrances.
  for (const offset of [88, 334, 584, 756]) {
    const u = left + offset,
      y = floor(u)
    for (const dx of [-26, -13, 0, 13, 26]) {
      const top = y - 55 + R(Math.abs(dx) * 0.59)
      line('#855675', u, y - 9, u + dx, top, 2)
      disk(moss, u + dx, top, 7, 5)
      disk(leaf, u + dx - 2, top - 3, 5, 3)
      blossom(b, u + dx, top - 6, 4, dx % 2 ? pink : cream)
    }
    upright(b, u, y - 16, 15, '#e09a92', '#864963')
    beam(b, u - 20, y - 17, 41)
  }
  const pump = site('path-pump'),
    base = floor(pump)
  upright(b, pump, base - 50, 7, peach, '#417c82')
  beam(b, pump - 9, base - 43, 30)
  d(ink, pump + 15, base - 42, 6, 11)
  d(peach, pump + 16, base - 40, 3, 9)
  line(ink, pump, base - 48, pump - 21, base - 57, 5)
  line(rose, pump, base - 48, pump - 21, base - 57, 2)
  disk(peach, pump, base - 46, 4)
  upright(b, pump + 18, base - 16, 9, '#bd8997', '#755172')
  live(pump + 17, base - 23, 18, ({ d }, t, done) => {
    if (!done.has('path-pump')) return
    d('#7cdee5', pump + 11, base - 14, 15, 3)
    d(cream, pump + 17, base - 31 + ((t * 18) % 13), 2, 4)
  })
  const x = site('path-lily'),
    y = floor(x)
  upright(b, x, y - 52, 3, leaf, moss)
  for (const s of [-1, 1]) {
    line(moss, x, y - 22, x + s * 19, y - 32, 4)
    disk(leaf, x + s * 13, y - 29, 10, 4)
  }
  live(x, y - 51, 39, (art, t, done) => {
    if (!done.has('path-lily')) {
      art.disk(moss, x, y - 50, 10, 13)
      art.disk(pink, x, y - 56, 8, 10)
      return
    }
    blossom(art, x, y - 53, 13, '#ff94b3')
    blossom(art, x, y - 53, 7, '#ffd4bf')
    const u = x + S(t * 2) * 24,
      v = y - 75 + 6 * S(4 * t)
    art.d(cream, u - 2, v - 3, 5, 3)
    art.d(ink, u - 4, v, 8, 4)
    art.d(peach, u - 2, v, 2, 4)
  })
}
