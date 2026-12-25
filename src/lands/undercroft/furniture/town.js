import { speck } from '../../kit/paint/raster.js'
import { brass, ink, iron, piece, today, wood } from './piece.js'

// The gate, the post office and the theatre.

// ---- West Gate

// Two towers and an arch. The town ended here, and today the town begins here.
function arch({ d }, w, h) {
  const mid = w / 2
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const across = Math.abs(x + 0.5 - mid)
      const up = h - y
      // The opening: straight, then round.
      const open = up < 62 ? across < 27 : Math.hypot(across, up - 62) < 27
      if (open) continue
      const wide = up > h - 30 ? 46 : up > h - 34 ? 48 : 42
      if (across > wide) continue
      // Battlements, one of them gone.
      if (y < 9 && Math.floor((x + 3) / 11) % 2) continue
      if (y < 9 && x > 60 && x < 74) continue
      const ring = up < 62 ? across < 33 : Math.hypot(across, up - 62) < 33
      const row = Math.floor(y / 8)
      const joint = y % 8 === 0 || (x + (row % 2) * 7) % 14 === 0
      const stone = speck(Math.floor((x + (row % 2) * 7) / 14), row, 21)
      const tone = ring ? (y % 7 === 0 ? 0 : 3) : joint ? 0 : stone > 0.8 ? 3 : stone < 0.2 ? 1 : 2
      d(['#1d1935', '#2f2949', '#3a3357', '#4d4469'][tone], x, y)
    }
  // The gate itself was drawn up, and stayed there.
  for (let x = mid - 25; x < mid + 26; x += 8) {
    const top = h - 62 - Math.round(Math.sqrt(27 * 27 - (x - mid) ** 2))
    d(ink, x - 1, top, 4, 17)
    d(iron[2], x, top, 2, 14)
    d(iron[3], x, top + 14, 2, 2)
  }
  d(ink, mid - 25, h - 78, 50, 4)
  d(iron[1], mid - 25, h - 77, 50, 2)
}

// ---- Number 5

// Twenty-four holes, four across and six high. The case was built lying the other way round.
function rack({ d }, w, h) {
  d(ink, 0, 0, w, h)
  d(wood[2], 2, 1, w - 4, h - 1)
  d(wood[3], 2, 1, 2, h - 1)
  for (let r = 0; r < 6; r++)
    for (let c = 0; c < 4; c++) {
      const [x, y] = [6 + c * 32, r * 32]
      d(ink, x + 1, y + 3, 30, 29)
      d('#2b1c36', x + 2, y + 8, 28, 24)
      d('#231730', x + 2, y + 8, 28, 5)
      d('#3f2640', x + 27, y + 8, 3, 24)
      // A brass frame for a name stands on its side, as everything here does.
      d(brass[2], x + 4, y + 14, 3, 11)
      d('#4b2c3a', x + 5, y + 16, 1, 7)
    }
  for (let c = 0; c < 5; c++) {
    d(wood[1], 5 + c * 32, 0, 3, h)
    d(wood[3], 5 + c * 32, 0, 1, h)
  }
  // The boards between them bear her.
  for (let r = 1; r < 6; r++) {
    d('#c9906a', 6, r * 32, w - 12, 5)
    d('#ffe9cf', 6, r * 32, w - 12, 2)
    d(ink, 6, r * 32 + 5, w - 12, 1)
  }
}

// The window in the gable was round before, and is still.
function skylight({ d }, w, h) {
  const [mx, my] = [w / 2, h / 2]
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const r = Math.hypot(x + 0.5 - mx, y + 0.5 - my)
      if (r > 31) continue
      const cross = Math.abs(x + 0.5 - mx) < 1.5 || Math.abs(y + 0.5 - my) < 1.5
      if (r > 30 || (r > 24 && r < 25)) d(ink, x, y)
      else if (r >= 25) d(r > 28 && x + y < w ? wood[3] : wood[1], x, y)
      else if (cross) d(wood[1], x, y)
      else d(x - y > 4 && x - y < 13 ? '#524677' : '#443a69', x, y)
    }
}

// ---- the theatre

function balcony({ d }, w, h) {
  // Two thin pillars, and the front with its garlands.
  for (const u of [6, w - 12]) {
    d(ink, u - 1, 24, 8, h - 24)
    d('#6d3f56', u, 24, 6, h - 24)
    d('#b9743f', u + 1, 24, 1, h - 24)
    d(ink, u - 3, h - 5, 12, 5)
    d('#b9743f', u - 2, h - 4, 10, 2)
    d('#b9743f', u - 2, 25, 10, 2)
  }
  d(ink, 0, 6, w, 20)
  d('#5a2f4a', 0, 7, w, 18)
  d('#8a4a5b', 0, 8, w, 1)
  d('#b9743f', 0, 22, w, 2)
  for (let u = 0; u < w; u++) {
    const v = 10 + Math.round(8 * Math.sin((((u % 32) + 0.5) / 32) * Math.PI))
    d('#e0a052', u, v, 1, 2)
    if (u % 32 === 0) d('#ffe29c', u, 9, 2, 3)
  }
}

// The arch of the stage and its curtain, drawn aside.
function proscenium({ d }, w, h) {
  const red = ['#3a1c33', '#5f2c40', '#8a4a5b', '#a9626a']
  for (let x = 0; x < w; x++) {
    const u = x % 40
    const deep = 26 + Math.round(9 * Math.sin((u / 40) * Math.PI)) - (x < 20 || x > w - 20 ? -6 : 0)
    const fold = Math.floor(x / 5) % 3
    d(ink, x, 0, 1, deep + 2)
    d(red[fold], x, 0, 1, deep)
    d('#e0a052', x, deep - 3, 1, 2)
    if (x % 3 === 0) d('#b9743f', x, deep - 1, 1, 3)
  }
  d(ink, 0, 0, w, 5)
  d('#8a5236', 0, 1, w, 3)
  d('#e0a052', 0, 1, w, 1)
  for (const side of [0, 1])
    for (let y = 20; y < h; y++) {
      // Tied together at a third of its height.
      const near = 1 - Math.abs(y - h * 0.66) / (h * 0.7)
      const half = Math.round(34 - 22 * Math.max(0, near) ** 2)
      for (let u = 0; u < half; u++) {
        const fold = Math.floor((u / half) * 9)
        d(red[u > half - 2 ? 0 : [1, 2, 3, 1, 0, 2, 1, 2, 1][fold]], side ? w - 1 - u : u, y)
      }
      if (Math.abs(y - h * 0.66) < 3) d('#e0a052', side ? w - half : 0, y, half)
    }
}

export const town = [
  piece(21, 26, 36, 126, arch),
  // The post office
  piece(92, 99, 36, 192, rack, { ...today, out: 6 }),
  piece(110, 113, 30, 64, skylight, { ...today, out: 0, layer: -3 }),
  // The theatre
  piece(122, 129, 36, 112, balcony),
  piece(138, 157, 33, 176, proscenium, { layer: -3 }),
]
