import { turned } from '../../kit/tiles.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { still } from '../../kit/paint/decor.js'
import { platter } from './etch.js'

// How the round rooms look. Each is drawn once, the way it was meant to stand, and shown at any angle; only the
// light on what is the floor just now is laid over it afterwards.
const ink = '#17101c'
const plate = 252
const inner = 113
const outer = 121
const brass = { deep: '#4a2836', dark: '#8a4d45', face: '#a8624a', light: '#d98a52', rim: '#ffe3a0' }

/** Paper on the wall, the brass rim with its openings, and the wood that fills the corners. */
function shell(p, map, { paper, figure, wood }) {
  const colors = paper.map((one) => tint(one))
  const [mark, line, ring] = [figure, ink, brass.face].map((one) => tint(one))
  const [dark, light, rim] = [brass.dark, brass.light, brass.rim].map((one) => tint(one))
  const [w0, w1, w2] = wood.map((one) => tint(one))
  const rockAt = (c, r) => map[r]?.[c] === '='
  for (let y = -outer; y <= outer; y++)
    for (let x = -outer; x <= outer; x++) {
      const far = Math.hypot(x, y)
      if (far > outer) continue
      const [c, r] = [Math.floor((x + 112) / 16), Math.floor((y + 112) / 16)]
      const open =
        (Math.abs(x) < 32 && !rockAt(6, y < 0 ? 0 : 13)) ||
        (Math.abs(y) < 32 && !rockAt(x < 0 ? 0 : 13, 6))
      const door = open && Math.max(Math.abs(x), Math.abs(y)) > 96
      if (far > inner && !door) {
        const n = far - inner
        p.put(n < 1 || n > 7 ? line : n < 2.4 ? rim : n < 4 ? light : n < 6 ? ring : dark, x, y)
        continue
      }
      const inRow = Math.max(-1, Math.min(14, c))
      if (!door && rockAt(inRow, Math.max(0, Math.min(13, r)))) {
        // Panels: a bead where it meets the room.
        const [u, v] = [(((x + 112) % 16) + 16) % 16, (((y + 112) % 16) + 16) % 16]
        const near = Math.min(
          rockAt(c - 1, r) ? 99 : u,
          rockAt(c + 1, r) ? 99 : 15 - u,
          rockAt(c, r - 1) ? 99 : v,
          rockAt(c, r + 1) ? 99 : 15 - v,
        )
        p.put(
          near < 1 ? w2 : near < 2 ? line : near < 5 ? w1 : drift(x * 0.2, y * 0.05, 3) > 0.6 ? w1 : w0,
          x,
          y,
        )
        continue
      }
      const row = Math.floor((y + 200) / 14)
      const u = (x + 210 + (row % 2) * 7) % 14
      const v = (y + 200) % 14
      const dot = Math.abs(u - 7) + Math.abs(v - 7)
      const shade = far > 98 ? 0 : far > 78 ? 1 : 2
      p.put(
        dot === 3 || dot === 0 ? mark : colors[Math.min(2, shade + (speck(x, y, 9) > 0.985 ? 1 : 0))],
        x,
        y,
      )
    }
  for (let n = 0; n < 48; n++) {
    const a = ((n + 0.5) * Math.PI) / 24
    const [x, y] = [117 * Math.cos(a), 117 * Math.sin(a)]
    if (Math.min(Math.abs(x), Math.abs(y)) > 36) p.d(ink, x - 1, y - 1, 2, 2)
  }
}

// Squares of the map as pixels from the middle.
const at = (c, r) => [c * 16 - 112, r * 16 - 112]

/** The squares of one sign as pieces of furniture: dark outline, a lit edge towards the room. */
function joined(p, map, sign, [dark, face, light, rim]) {
  const is = (c, r) => map[r]?.[c] === sign
  for (const [r, row] of map.entries())
    for (const [c, one] of [...row].entries()) {
      if (one !== sign) continue
      const [x, y] = at(c, r)
      p.d(face, x, y, 16, 16)
      p.d(dark, x + 2, y + 7, 12, 1)
      p.d(light, x + 2, y + 8, 12, 1)
      for (const [dc, dr, u, v, w, h] of [
        [-1, 0, 0, 0, 1, 16],
        [1, 0, 15, 0, 1, 16],
        [0, -1, 0, 0, 16, 1],
        [0, 1, 0, 15, 16, 1],
      ]) {
        if (is(c + dc, r + dr)) continue
        p.d(rim, x + u, y + v, w, h)
        p.d(dark, x + u - dc * 2, y + v - dr * 2, w, h)
      }
    }
}

function portrait(p, x, y, coat) {
  p.d(ink, x - 9, y - 11, 18, 22)
  p.d(brass.light, x - 8, y - 10, 16, 20)
  p.d(brass.rim, x - 8, y - 10, 16, 1)
  p.d('#2a2230', x - 5, y - 7, 10, 14)
  p.d(coat, x - 4, y + 2, 8, 5)
}
/** @type {[number, number, string][]} */
const sitters = [
  [-26, -70, '#54303d'],
  [2, -74, '#2b4a55'],
  [30, -68, '#5d4336'],
  [-44, 44, '#38435f'],
  [62, -30, '#2f5049'],
  [-14, 48, '#5a3a55'],
]
const quarter = Math.PI / 2

/** Everything that catches light because it is the floor now. */
function lit(map, n) {
  const rows = turned(map, n)
  return still(256, 256, ({ d }) => {
    rows.forEach((row, r) =>
      [...row].forEach((one, c) => {
        if (one === '.' || !r || rows[r - 1][c] !== '.') return
        const [x, y] = at(c, r).map((v) => v + 128)
        d('#fff0c0', x, y, 16, 2)
        d('#e59a5c', x, y + 2, 16, 1)
      }),
    )
  })
}

/** A room as `show(b, x, y, pose, w)`: twenty-four poses, fifteen degrees each. */
function room(map, draw, live) {
  const poses = []
  const lights = [0, 1, 2, 3].map((n) => lit(map, n))
  let p = null
  return (b, x, y, pose, w) => {
    const n = ((pose % 24) + 24) % 24
    if (!poses[n]) {
      if (!p) {
        p = platter(plate)
        draw(p)
      }
      poses[n] = p.turned((n * Math.PI) / 12)
    }
    b.ctx.drawImage(poses[n], x - p.half, y - p.half)
    live?.(b, x, y, (n * Math.PI) / 12, w)
    if (n % 6 === 0) lights[n / 6](b.ctx, x, y + 128)
  }
}

// The table is three squares long: on its side it must be a step she can jump out from behind.
export const parlourMap = [
  '=====....=====',
  '===........===',
  '==..........==',
  '=............=',
  '=%%%%%.......=',
  '=%%...........',
  '=%%..%........',
  '=%%%%%........',
  '=.............',
  '=............=',
  '=.......%%%..=',
  '==..........==',
  '===........===',
  '==============',
]

// Below the cupboard. Once it stands upright they are the only steps up its back.
export const parlourFeet = [
  [2, 8],
  [4, 8],
]

export const parlour = room(
  parlourMap,
  (p) => {
    shell(p, parlourMap, {
      paper: ['#3a1f2c', '#4b2735', '#5b303d'],
      figure: '#7c4a48',
      wood: ['#4a2838', '#6d3945', '#e0a35a'],
    })
    // A carpet along what was the floor, and a lamp nailed over the table.
    p.d('#2f5049', -64, 90, 128, 6)
    p.d('#4fa088', -64, 90, 128, 1)
    for (let u = -60; u < 64; u += 12) p.d('#ffcc87', u, 92, 4, 2)
    joined(p, parlourMap, '%', ['#3a1f2f', '#8a4a43', '#b0684c', '#ffcc87'])
    for (const [c, r] of parlourFeet) {
      const [x, y] = at(c, r)
      p.d(ink, x + 9, y, 8, 16)
      p.d('#8a4a43', x + 10, y, 5, 15)
      p.d('#ffcc87', x + 15, y, 1, 15)
    }
    // The cupboard has a glass front, and something red goes round in it.
    p.d('#23303c', -64, -32, 32, 32)
    p.d('#3f6670', -62, -30, 2, 26)
    p.d('#3f6670', -56, -30, 1, 26)
    // What has gone round in it has left a scratch, round to the left and out at the open side.
    for (let n = 0; n <= 26; n++) {
      const a = 0.35 + (n / 26) * 3.6
      p.d(n % 4 ? '#8fb7b4' : '#5f8a90', -48 + 11 * Math.cos(a), -17 + 11 * Math.sin(a), 1, 1)
    }
    p.d('#8fb7b4', -55, -28, 22, 1)
    p.d('#8fb7b4', -55, -27, 1, 2)
    for (let n = 0; n < 4; n++) p.d('#cfe8e0', -34 + 3 - n, -28 - n, 1, 2 * n + 1)
    for (const u of [16, 52]) p.d('#5c2f38', u + 4, 64, 4, 32)
    for (const [x, y, coat] of sitters) portrait(p, x, y, coat)
  },
  (b, x, y, angle) => {
    // Their heads stay upright, whatever the frames do.
    const [c, s] = [Math.cos(angle), Math.sin(angle)]
    for (const [u, v] of sitters) {
      const [px, py] = [Math.round(x + u * c - v * s), Math.round(y + u * s + v * c)]
      b.d('#c9a08a', px - 3, py - 4, 6, 6)
      b.d('#d9cfc6', px - 3, py - 6, 6, 2)
      b.d(ink, px - 2, py - 2, 1, 1)
      b.d(ink, px + 1, py - 2, 1, 1)
    }
  },
)

export const cuckooMap = [
  '=====....=====',
  '===........===',
  '==..........==',
  '=............=',
  '=%%...%%.....=',
  '=%............',
  '=%..%....%....',
  '=%..%....%....',
  '=%%...........',
  '=.....%%.....=',
  '=............=',
  '==..........==',
  '===........===',
  '==============',
]

export const cuckoo = room(cuckooMap, (p) => {
  shell(p, cuckooMap, { paper: ['#182a2e', '#1f3638', '#274243'], figure: '#4a6b58', wood: ['#33203a', '#5b2f3b', '#e0a35a'] })
  joined(p, cuckooMap, '%', ['#2a1c33', '#7c443f', '#b0684c', '#ffcc87'])
  // The bath is enamel.
  for (const [c, r] of [[1, 4], [2, 4], [1, 5], [1, 6], [1, 7], [1, 8], [2, 8]]) {
    const [x, y] = at(c, r)
    p.d('#8a84a6', x, y, 16, 16)
    p.d('#cfd6e0', x + 2, y + 2, 12, 12)
  }
  const [x, y] = at(2, 5)
  p.d('#68b3bf', x, y, 5, 48)
  // The hub, and the arm on which the bird comes out.
  for (let n = 0; n < 12; n++) {
    const a = (n * quarter) / 3
    p.d(brass.light, 17 * Math.cos(a) - 2, 17 * Math.sin(a) - 2, 5, 5)
  }
  for (let v = -15; v <= 15; v++)
    for (let u = -15; u <= 15; u++) {
      const far = Math.hypot(u, v)
      if (far < 15) p.d(far > 13 ? ink : far > 11 ? brass.rim : far > 6 ? brass.face : brass.deep, u, v)
    }
}) // prettier-ignore
