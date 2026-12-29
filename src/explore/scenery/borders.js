import { hull, limb, trailing } from '../../lands/kit/behind/marks.js'
import { drift } from '../../lands/kit/paint/raster.js'
import { blend } from './palettes.js'
import { enclosed } from './sky.js'
import { arcade, cable, glow, spire, waterfall } from './craft.js'

const { round, sin, cos, PI } = Math

function spillway(b, p, q, motion) {
  const { d, disk, rnd } = b
  // The retaining wall at the end of the root chamber is the first bay
  // of the working drain. Its coping and the roots meet in the masonry.
  for (let i = 0; i < 18; i++) {
    const x = -56 + (i % 2) * 8
    const y = i * 12 - 22
    for (let j = 0; j < 7; j++) {
      const u = x + j * 18
      const c = blend(p.mid, q.near, (u + 75) / 169)
      d(q.near, u, y, 18, 12)
      d(c, u + 1, y + 1, 17, 10)
      d(q.mid, u + 2, y + 1, 11)
    }
  }
  d(q.near, 9, 103, 55, 109)
  disk(q.near, 37, 105, 32)
  disk(q.mid, 37, 105, 28)
  disk(q.near, 37, 105, 22)
  for (let i = -2; i <= 2; i++) d(q.mid, 36 + i * 7, 87, 3, 35)
  for (const s of [-1, 1]) {
    const root = [
      [-61, -32, 30],
      [-63, 30, 18],
      [-35, 78, 14],
      [-25 + s * 17, 130, 8],
      [-40 + s * 34, 201, 6],
    ]
    limb(b, p.mid, root, 3)
    limb(b, p.near, root)
    for (let i = 0; i < 7; i++) trailing(b, -55 + rnd() * 25, 75 + i * 7, 11 + rnd() * 30, p.near, p.mid)
  }
  limb(b, p.near, [
    [-65, 37, 14],
    [-30, 47, 11],
    [3, 31, 6],
    [41, 41, 1],
  ])
  for (let i = 0; i < 17; i++) trailing(b, -12 + i * 3, 37 + rnd() * 4, 7 + rnd() * 28, p.mid, p.far)
  motion((b, t) => waterfall(b, q, 24, 120, 193, 26, t))
}

// The loose end of the film peels out of the perforations in Blank.
// The folds relax toward the reel, where the sprocket holes line up.
function leader(b, a, c, motion) {
  const shadow = blend(a.near, c.near, 0.53)
  const fold = blend(a.mid, c.far, 0.28)
  const paper = blend(a.light, c.far, 0.52)
  const path = (u) => 48 - 34 * u + 189 * u * (1 - u) + 10 * sin(2 * PI * u)
  for (let x = -157; x <= 104; x++) {
    const u = (x + 157) / 261
    const y = round(path(u))
    const width = round(3 + 9 * Math.abs(cos(PI * u * 1.42)))
    b.d(shadow, x, y, 1, width + 1)
    b.d(blend(fold, c.near, u), x, y, 1, width - 2)
    if (u < 0.21) b.d(blend(paper, fold, u / 0.21), x, y)
  }
  motion((b, t) => {
    for (let x = -156 + (round(t * 12) % 12); x <= 102; x += 12) {
      const u = (x + 157) / 261
      const y = round(path(u))
      if (Math.abs(cos(PI * u * 1.42)) > 0.33) b.d(c.far, x, y + 2, 3, 2)
    }
  })
}

function wood(b, a, c) {
  const { pine, rnd } = b
  // The shore trees grow in small stands with a clear view between them.
  const wooded = a.country === 'forest' ? -1 : 1
  for (const [x, h] of [
    [-119, 19],
    [-81, 36],
    [-74, 25],
    [-30, 27],
    [21, 46],
    [44, 36],
    [57, 67],
    [86, 44],
    [129, 92],
    [144, 70],
  ]) {
    const u = x * wooded
    const color = blend(a.mid, c.mid, (u + 170) / 340)
    // Grow from the last slope, never from a cloud or open water.
    if ((u < 0 ? a : c).country === 'clouds') continue
    const y = a.water || c.water ? 191 : 209
    if (a.water || c.water) {
      if ((u < 0 ? a : c).water) continue
      b.disk(color, u, y, 7 + h * 0.14, 3 + h * 0.045)
    }
    pine(u, y, h + rnd() * 12 + y - 196, color, blend(color, a.near, 0.34))
  }
}

function windingHouse(b, a, c, motion) {
  const { d, line, disk } = b
  // The cable from the last mine tower passes over the head sheave.
  // Its belt runs the small axle on the first clock.
  const frame = blend(a.near, c.near, 0.42)
  const trim = blend(a.rim, c.rim, 0.59)
  cable(b, a.near, -104, 82, 10, 94, 6)
  for (const x of [-20, 35]) {
    d(frame, x - 6, 112, 12, 96)
    d(a.mid, x - 5, 112, 3, 86)
  }
  line(frame, -17, 188, 37, 120, 4)
  line(frame, 37, 188, -17, 120, 4)
  d(frame, -34, 117, 86, 9)
  d(trim, -32, 117, 82)
  d(frame, 4, 87, 11, 38)
  d(frame, -38, 85, 95, 5)
  d(a.mid, -33, 81, 85, 4)
  for (const x of [-24, 41]) d(frame, x, 85, 3, 34)
  for (const side of [-1, 1]) line(frame, 10, 105 + side * 14, 170, 112 + side * 11, 2)
  for (const [x, y, r] of [
    [10, 105, 15],
    [170, 112, 11],
  ]) {
    disk(frame, x, y, r)
    disk(a.mid, x, y, r - 3)
    disk(frame, x, y, 4)
  }
  motion((b, t) => {
    for (const [x, y, r, v] of [
      [10, 105, 11, 0.132],
      [170, 112, 8, 0.18],
    ]) {
      const angle = t * v
      b.line(
        trim,
        x - r * Math.cos(angle),
        y - r * Math.sin(angle),
        x + r * Math.cos(angle),
        y + r * Math.sin(angle),
      )
      b.disk(frame, x, y, 3)
    }
  })
}

function cattails(b, a, c, motion) {
  const { d, line, rnd } = b
  const plants = blend(a.near, c.near, 0.41)
  const tips = []
  for (let x = -123; x < 119; x++) {
    const h = drift(x * 0.02, 2, a.seed) * Math.min(1, (120 - Math.abs(x)) / 32)
    if (h <= 0) continue
    const y = round(192 - h * 6)
    d(plants, x, y, 1, 16)
    if (rnd() < 0.57) continue
    const height = 2 + rnd() * h * 39
    if (height < 15) line(plants, x, y + 1, x + height * 0.23, y - height)
    else tips.push({ x, y, height })
  }
  motion((b, t) => {
    for (const { x, y, height } of tips) {
      const wind = sin(t * 1.41 - x * 0.033) + 0.35 * sin(t * 2.3 + x * 0.043)
      const tip = x + height * (0.19 + 0.11 * wind)
      const top = y - height + wind
      b.line(plants, x, y, tip, top)
      b.line(c.mid, tip, top, tip + 1 + wind * 2, top - 6, 2)
    }
  })
}

function switchyard(b, a, c, motion) {
  const { d, line } = b
  const hue = blend(a.mid, c.mid, 0.56)
  if (c.id === 'rail') {
    // The viaduct climbs from the last sleeper car to the higher rail.
    for (let i = -66; i <= 58; i++) {
      const y = round(156 - (32 * (i + 66)) / 124)
      d(hue, i, y, 1, 7)
      d(c.near, i, y + 6, 1, 3)
      d(a.far, i, y)
      if ((i + 65) % 31 === 0) {
        d(hue, i, y + 8, 5, 195 - y)
        line(hue, i + 1, y + 23, i + 17, y + 2, 2)
        line(hue, i + 1, y + 23, i - 14, y + 10, 2)
      }
    }
    cable(b, a.mid, -75, 125, 68, 95, 12)
    for (const [x, y] of [
      [-75, 125],
      [68, 95],
    ])
      d(hue, x, y, 2, 34)
  } else {
    const supports = [
      [-132, 144],
      [-45, 108],
      [31, 133],
      [105, 158],
    ]
    for (const [i, [x, y]] of supports.entries()) {
      d(hue, x - 2, y, 4, 238 - y)
      d(hue, x - 13, y, 27, 3)
      line(hue, x - 10, y + 2, x, y + 12, 2)
      d(c.far, x + 7, y - 5, 3, 5)
      if (i > 0) {
        const [u, v] = supports[i - 1]
        cable(b, hue, u + 7, v - 3, x + 7, y - 3, 9)
        // A signal crossing the wires leaks from the transmission mast.
        motion((b, t) => {
          const pulse = (t * 49) % 417
          const dx = c.id === 'deadair' ? 105 - pulse : pulse - 132
          if (dx < u || dx >= x) return
          const f = (dx - u) / (x - u)
          const dy = v - 3 + f * (y - v) + 36 * f * (1 - f)
          glow(b, dx + 7, dy, 7, c.rim)
        })
      }
    }
  }
}

// Water starts at a channel dug out under the last lit burrow. The
// timber supports give way to the brass main on the first stone pier.
// Everything is at the same depth as the two drawings it connects.
function headwater(b, a, c, move) {
  const { d, line } = b
  const run = (x) => round(117 - (x + 121) * 0.19)
  for (const x of [-81, -23, 53, 109]) {
    const y = run(x)
    const wood = blend(a.near, c.near, (x + 110) / 245)
    const warm = blend(a.rim, c.far, (x + 136) / 290)
    const w = x < 0 ? 5 : 8
    d(wood, x - w, y, w * 2, 215 - y)
    d(warm, x - w + 1, y + 6, 2, 170 - y)
    line(wood, x, y + 29, x - 22, run(x - 22) + 4, 4)
    line(wood, x, y + 29, x + 21, run(x + 21) + 4, 4)
    d(wood, x - w - 3, y + 11, 2 * w + 7, 5)
  }
  for (let x = -123; x <= 145; x++) {
    const u = (x + 123) / 268,
      y = run(x)
    const near = blend(a.near, c.near, u)
    d(near, x, y, 1, 14)
    d(blend(a.mid, c.mid, u), x, y + 2, 1, 7)
    d(blend(a.rim, c.far, u), x, y + 2, 1, 1)
    if (x % 31 === 0) {
      d(near, x - 3, y - 2, 6, 18)
      d(blend(a.rim, c.far, u), x - 2, y, 1, 9)
    }
  }
  // A joint has sprung a leak just out over the reservoir.
  for (let i = 0; i < 10; i++) {
    const x = -30 + b.rnd() * 29
    trailing(b, x, run(x) + 10, 7 + b.rnd() * 23, blend(a.near, c.near, 0.43), a.mid)
  }
  move((b, t) => {
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.58 + i * 0.274) % 1
      const y = run(29) + 14
      b.d(c.rim + 'bf', 29 + sin(i) * 2, y + (191 - y) * u * u, 1, 2 + u * 3)
      if (u < 0.28) b.d(c.rim + '9f', 29 - u * 41, 191 + (i % 2), 1 + u * 82)
    }
  })
}

function tailwater(b, a, c, move) {
  // The pipe ends in a tier of open, slotted spillways. The drowned
  // foundations on the other side become the cellar of the tilted town.
  const { d } = b
  const metal = blend(a.mid, a.near, 0.34)
  d(a.near, -145, 66, 76, 16)
  d(a.mid, -143, 68, 71, 8)
  d(a.far, -144, 68, 70, 2)
  d(a.near, -87, 64, 18, 11)
  d(a.near, -83, 71, 14, 37)
  d(a.far, -81, 77, 3, 31)
  d(a.near, -88, 102, 24, 7)
  d(a.far, -87, 103, 22, 2)
  for (let i = 0; i < 3; i++) {
    const x = -114 + i * 40,
      y = 125 + 26 * i
    for (let j = 0; j < 5; j++) {
      const u = x + (j % 2) * 7
      const hue = blend(metal, c.mid, i * 0.35)
      d(hue, u, y + j * 13, 44, 13)
      d(a.near, u, y + j * 13 + 11, 44, 2)
      d(a.near, u + 15 + (j % 2) * 15, y + j * 13, 2, 12)
    }
    d(a.near, x - 6, y - 4, 56, 8)
    d(a.far, x - 6, y - 3, 56, 2)
  }
  for (let x = 48; x < 148; x += 28) {
    const y = round(177 - (x - 48) * 0.21 + sin(x) * 4)
    d(c.near, x - 2, y, 15, 218 - y)
    d(c.mid, x, y + 2, 9, 183 - y)
    d(c.far, x, y, 13, 2)
  }
  move((b, t) => {
    const stream = { ...a, light: a.rim }
    waterfall(b, stream, -81, 109, 122, 11, t)
    waterfall(b, stream, -65, 121, 149, 8, t)
    waterfall(b, stream, -25, 147, 175, 7, t)
    waterfall(b, stream, 15, 173, 193, 6, t)
    for (let i = 0; i < 3; i++) {
      const x = i === 0 ? -82 : i * 40 - 105,
        y = 121 + i * 26
      const length = i === 0 ? 23 : 46
      b.d(a.rim + '75', x, y, length, 2)
      const u = x + ((t * 23 + i * 17) % (length - 4))
      b.d(a.rim, u, y, 4)
    }
  })
}

function quarry(b, a, c, move) {
  const { d, line } = b
  // A ropeway picks up at the broken chimney and runs into the
  // haulage line. Both pulleys share the exact sag of the cable.
  const stone = blend(a.mid, c.mid, 0.48)
  for (let j = 0; j < 9; j++) {
    const x = -117 + (j % 2) * 6,
      y = 83 + j * 13
    d(stone, x, y, 39, 12)
    d(a.near, x + 29, y, 10, 12)
    d(a.far, x, y, 4, 12)
  }
  d(a.near, -121, 79, 52, 8)
  // Clamp onto the first mine trestle at x = -317 in the next sheet.
  d(c.near, 103, 112, 27, 5)
  cable(b, a.near, -96, 81, 115, 114, 26)
  for (const x of [-96, 115]) {
    const y = x < 0 ? 81 : 114
    b.disk(c.near, x, y, 7)
    b.disk(c.mid, x, y, 4)
  }
  for (let i = 0; i < 8; i++) {
    const x = i * 13 - 60
    const y = 170 + sin(i * 0.6) * 11
    line(a.near, x, y, x + 4, 197, 4)
    line(stone, x - 10, y, x + 9, y + 2, 3)
    if (i === 2 || i === 3) spire(b, c, x, 192, 7, 18 + b.rnd() * 17, -4)
  }
  move((b, t) => {
    const u = 0.5 + 0.5 * sin(t * 0.32)
    const x = -96 + u * 211,
      y = 81 + u * 33 + u * (1 - u) * 104
    const spin = (u * 211) / 7
    for (const [cx, cy] of [
      [-96, 81],
      [115, 114],
    ]) {
      b.line(c.far, cx - 4 * cos(spin), cy - 4 * sin(spin), cx + 4 * cos(spin), cy + 4 * sin(spin))
      b.d(c.near, cx - 1, cy - 1, 3, 3)
    }
    b.disk(c.near, x, y, 3)
    b.line(c.near, x, y + 1, x - 7, y + 9)
    b.line(c.near, x, y + 1, x + 7, y + 9)
    b.d(c.near, x - 8, y + 9, 17, 10)
    b.d(c.mid, x - 7, y + 10, 15, 2)
    glow(b, x + 5, y + 14, 8, c.light)
  })
}

function columns(b, a, c) {
  for (let i = 0; i < 4; i++) {
    const x = -89 + i * 52,
      y = 139 - i * 21
    const hue = blend(a.mid, c.mid, (i + 1) / 4)
    b.d(hue, x, y, 20, 231 - y)
    b.d(blend(a.near, c.near, (i + 1) / 4), x + 12, y, 8, 222 - y)
    b.d(hue, x - 4, y - 4, 28, 6)
    b.d(blend(a.far, c.far, (i + 1) / 4), x - 4, y - 4, 28)
  }
}

function firs(b, a, c) {
  const base = blend(a.mid, c.mid, 0.6)
  for (const [x, h] of [
    [-90, 23],
    [-70, 29],
    [-52, 26],
    [3, 18],
    [12, 30],
    [35, 56],
    [53, 39],
    [98, 24],
    [128, 22],
  ]) {
    const y = 193
    b.pine(x, y, h, base, blend(base, c.haze, 0.23))
  }
}

function fractures(b, a, c) {
  for (const [x, h] of [
    [-105, 26],
    [-86, 53],
    [-65, 31],
    [29, 20],
    [47, 30],
  ])
    spire(b, a, x, 198, 13, h, x * 0.27)
  for (let i = 0; i < 4; i++) {
    const x = -32 + i * 30
    const h = 32 + i * 17
    b.d(c.mid, x, 197 - h, 27, h)
    b.line(c.far, x, 197 - h, x + 26, 197 - h)
    b.line(c.far, x + 26, 197 - h, x, 220 - h)
  }
}

// Independent details that belong to both places live in world space.
export function connections(b, a, c, motion) {
  const west = enclosed(a),
    east = enclosed(c)
  if (c.id === 'frames') leader(b, a, c, motion)
  else if (c.id === 'clockwork') windingHouse(b, a, c, motion)
  else if (c.id === 'overflow') spillway(b, a, c, motion)
  else if (west !== east) {
    const p = west ? a : c
    const dir = west ? -1 : 1
    for (const [x, h] of [
      [-67, 17],
      [-32, 25],
      [13, 43],
      [38, 26],
      [86, 49],
      [106, 32],
    ])
      spire(b, p, x * dir, 197, 13, h, x * 0.17 * dir)
  } else if (['sleeper', 'rail', 'deadair'].includes(c.id)) switchyard(b, a, c, motion)
  else if (['marsh', 'drowned', 'amber'].includes(c.id)) cattails(b, a, c, motion)
  else if (['whispering-pines', 'canopy', 'sunset-lake', 'harbour', 'ember'].includes(c.id))
    wood(b, a, c)
  else if (['frost', 'observatory'].includes(c.id)) firs(b, a, c)
  else if (c.id === 'cloud') return
  else if (c.id === 'unfinished') fractures(b, a, c)
  else if (c.id === 'coast') {
    for (const x of [-49, -36, 2, 36]) b.d(a.near, x, 156 + b.rnd() * 19, 4, 47)
    hull(b, a.mid, [
      [-65, 176],
      [15, 180],
      [41, 168],
      [32, 195],
      [-48, 197],
    ])
    b.line(a.near, -34, 179, -62, 117, 3)
    b.line(a.near, -61, 121, 18, 179)
  } else if (c.id === 'glass') {
    limb(b, a.near, [
      [-20, 191, 12],
      [-33, 142, 6],
      [-20, 116, 4],
      [-19, 98, 2],
    ])
    limb(b, a.near, [
      [-32, 149, 6],
      [-62, 121, 3],
      [-77, 117, 1],
    ])
    spire(b, c, 47, 191, 22, 68, 34)
  } else if (c.id === 'underside') {
    const channel = blend(a.mid, c.mid, 0.56)
    b.d(channel, -128, -85, 12, 115)
    b.d(channel, -128, 18, 151, 12)
    b.d(a.far, -125, 18, 145, 2)
    for (const x of [-130, -66, -5]) b.d(a.near, x, 15, 7, 18)
    b.d(channel, 11, 29, 12, 34)
    b.d(c.near, 8, 59, 18, 6)
    motion((b, t) => waterfall(b, a, 12, 65, 192, 9, t))
  } else if (c.id === 'seam') {
    const color = blend(a.near, c.near, 0.5)
    cable(b, color, -116, 12, 97, 16, 35)
    for (let j = 0; j < 7; j++) {
      const x = -73 + j * 19
      const u = (x + 116) / 213
      trailing(b, x, 12 + 4 * u + 140 * u * (1 - u), 10 + b.rnd() * 31, color, a.mid)
    }
  } else if (c.id === 'rainwell') {
    // A pipe draws from the aquarium wall at x = +388. The flow
    // breaks into short ropes on the way down to the basalt pools.
    const pipe = blend(a.near, c.mid, 0.56)
    b.d(pipe, -44, 63, 56, 10)
    b.d(c.far, -40, 65, 51, 2)
    b.d(pipe, 3, 71, 9, 12)
    for (const x of [-36, -7]) b.d(a.near, x, 60, 5, 16)
    b.d(c.near, 0, 78, 15, 6)
    b.d(c.far, 1, 79, 13)
    motion((b, t) => waterfall(b, c, 4, 84, 192, 7, t))
  } else if (c.id === 'waterworks') headwater(b, a, c, motion)
  else if (c.id === 'undercroft') tailwater(b, a, c, motion)
  else if (c.id === 'mines') quarry(b, a, c, motion)
  else if (c.id === 'silent') columns(b, a, c)
  else if (c.id === 'twilight-ruins') {
    const stone = { ...a, mid: blend(a.mid, c.mid, 0.58), near: blend(a.near, c.near, 0.61) }
    arcade(b, stone, -21, 147, 2, 54, 26)
    motion((b, t) => waterfall(b, stone, -25, 146, 192, 6, t))
  }
}
