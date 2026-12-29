import { folds } from '../paper-sea.js'
import { hull, smooth } from '../../../lands/kit/behind/marks.js'
import { draftsman } from '../draftsman.js'
import { cable } from '../craft.js'
import { halo } from '../light.js'
import { blend } from '../palettes.js'
import { footing } from './strip.js'
import { cottage, stain, timber } from './workshop.js'

const { round, PI, cos, sin, abs } = Math

function scraps(move, p, x, y, r, color) {
  move((b, t) => {
    for (let i = 0; i < 7; i++) {
      const age = (t * 0.11 + i * 0.373) % 1
      const a = x + sin(age * 4 + i * 5) * r + age * 16
      const v = y - age * 115 + cos(age * 9 + i) * 5
      const turn = i + age * 11
      const d = round(4 * cos(turn))
      const w = round(7 * sin(turn))
      b.ctx.globalAlpha = sin(PI * age) * 0.93
      hull(b, w > 0 ? color : p.mid, [
        [a - w, v],
        [a + w, v + d],
        [a + w + 3, v + d + 4],
        [a - w + 3, v + 4],
      ])
      b.line(p.near, a - w, v, a - w + 3, v + 4)
    }
    b.ctx.globalAlpha = 1
  })
}

function blank(add, p) {
  const page = p.night ? '#7786a9' : '#c1b8b1'
  const blue = blend(p.near, '#0c1331', 0.5)
  const grey = blend(page, blue, 0.37)
  for (const [x, h, side] of [
    [226, 118, 1],
    [605, 94, -1],
    [1348, 89, 1],
    [1675, 148, -1],
  ]) {
    add(x, 107, h + 41, (b, move, ground) => {
      // A strip of uncut paper casts a miniature skyline in each fold.
      for (let i = -85; i < 86; i++) {
        const n = i + 85
        const slope = abs((n % 42) - 21) / 21
        const top = round(-h * (0.57 + 0.18 * slope + (side * i) / 323) + b.rnd() * 3)
        const color = n % 42 < 21 ? blue : p.mid
        b.d(color, i, top, 1, 174 - top)
        b.d(page, i, top, 1, 3)
        if (n % 42 === 0) b.d(grey, i, top, 1, 115)
        if (n % 42 < 19) {
          const edge = abs((n % 42) - 9)
          const y = top + 17 - edge
          b.d(grey, i, y, 1, 11 + edge)
          if (edge < 7) b.d(blue, i, y + 3, 1, 5 + edge)
        }
      }
      footing(b, p, 107, ground, 3, true)
      scraps(move, p, 11, -h * 0.48, 64, page)
    })
  }
  add(900, 96, 83, (b, move, ground) => {
    const lip = footing(b, p, 94, ground, 2, true)
    for (let i = -45; i < 51; i += 7) b.d(blue, i, lip(i) - 5, 8, 9)
    scraps(move, p, 12, -5, 74, grey)
  })
}

function thumbnail(add, p) {
  const { dark, shadow, face, trim } = stain(p)
  for (const [x, size] of [
    [231, 15],
    [541, 12],
    [919, 9],
    [1305, 6],
    [1583, 4],
  ]) {
    add(x, 138, 276, (b, move, ground) => {
      const palette = [dark, shadow, p.mid, face, trim]
      for (const [a, height] of [
        [-49, 6],
        [0, 11],
        [57, 8],
      ]) {
        const k = size < 9 ? height + 6 : height
        const y = ground(a) - k * size
        b.d(dark, a - size, y, size * 2, 138 + k * size)
        b.d(shadow, a - size, y, size, 138 + k * size)
        for (let j = 0; j <= 5; j++) {
          const width = [1, 3, 5, 7, 7, 5][j]
          for (let i = 0; i < width; i++) {
            const u = a + (i - width / 2) * size,
              v = y + (j - 1) * size
            const tone = j < 2 ? 3 : j < 5 ? 2 : 1
            b.d(palette[tone + (i < width / 2 ? 1 : 0)], u, v, size, size)
          }
        }
      }
      footing(b, p, 136, ground, 6)
      move((b, t) => {
        for (let i = 0; i < 6; i++) {
          const age = (t * 0.16 + i * 0.17) % 1
          const u = (4 * sin(i * 3 + age * 3) + age * 3) * size
          const v = -(age + 0.43) * 11 * size
          b.ctx.globalAlpha = sin(age * PI)
          b.d(i % 3 === 0 ? p.rim : face, u, v, size, size)
        }
        b.ctx.globalAlpha = 1
      })
    })
  }
  add(1757, 101, 189, (b, move, ground) => {
    for (const x of [-33, 0, 33]) timber(b, p, x, -7, 110)
    cottage(b, p, move, 1, -5, 81, 49)
    footing(b, p, 96, ground, 15)
  })
}

function frames(add, p) {
  for (const [x, h, r] of [
    [226, 115, 65],
    [661, 180, 48],
    [1325, 147, 61],
    [1718, 76, 42],
  ]) {
    add(x, r + 52, h + r + 90, (b, move, ground) => {
      const { dark, shadow, face, trim } = stain(p)
      const { d, disk } = b
      const y = -h
      for (const s of [-1, 1]) timber(b, p, 29 * s, y, 200, 8)
      d(dark, -r + 3, y, 14, h + 84)
      d(p.mid, -r + 4, y, 10, h + 77)
      disk(dark, 0, y, r + 2)
      disk(face, 0, y, r - 1)
      disk(shadow, 0, y, r - 5)
      disk(face, 0, y, 14)
      disk(dark, 0, y, 9)
      disk(trim, 0, y, 5)
      footing(b, p, r + 49, ground, 16, true)
      move((b, t) => {
        // The film feeds the reel, so the long and short reels draw
        // the same length of film at different angular velocities.
        const feed = t * 19 + 2 * sin(t * 3.7) + x
        for (let j = 0; j < 7; j++) {
          const angle = -feed / r + (j * 2 * PI) / 7
          const u = cos(angle) * r * 0.61,
            v = y + sin(angle) * r * 0.61
          b.disk(face, u, v + 2, round(r * 0.2) + 1)
          b.disk(dark, u, v, round(r * 0.2))
        }
        for (let j = feed % 10; j < h - 15; j += 10) {
          const column = -r + 6
          if (j * j + column ** 2 > (r + 3) ** 2) b.d(trim, column, y + j, 5, 4)
        }
      })
    })
  }
  // A torn end slips a frame behind the rest of the film.
  add(918, 82, 171, (b, move, ground) => {
    const edge = footing(b, p, 79, ground, 2, true)
    for (let i = -41; i <= 39; i += 10) b.d(p.mid, i, edge(i) - 6, 8, 8)
    scraps(move, p, 0, -27, 55, p.rim)
  })
}

function edge(add, p) {
  const { dark, face, trim } = stain(p)
  // Little stone terraces on the way out of the observatory shear off
  // into ruled sheets. Whole slices drift ahead of the pencil.
  for (const [x, h] of [
    [257, 146],
    [612, 81],
    [1006, 104],
    [1477, 166],
    [1740, 68],
  ]) {
    add(x, 116, h + 71, (b, move, ground) => {
      for (let j = -2; j <= 2; j++) {
        const a = j * 26
        const y = round(ground(a) - h * (1 - abs(j) * 0.29) * (0.66 + 0.34 * b.rnd()))
        b.d(dark, a - 14, y, 29, 164 - y)
        b.d(p.near, a - 13, y, 21, 161 - y)
        b.d(face, a - 12, y, 5, 161 - y)
        for (let k = y + 4; k < 11; k += 11) b.d(p.mid, a - 11, k, 18)
        b.d(trim, a - 13, y, 21, 2)
        b.d(p.near, a + 8, y, 6, 3)
      }
      footing(b, p, 114, ground, 7, true)
      move((b, t) => {
        const angle = t * 0.61 + x
        const u = sin(angle) * 23
        const v = -h - 17 + sin(2 * angle) * 11
        // The loose ruled pages flex along their creases. The sunlit
        // edge disappears as each page turns its back to the light.
        const spine = [u, v + 6]
        for (const side of [-1, 1]) {
          const twist = sin(angle * 1.7 + side * 0.41)
          const end = [u + side * 34, v - 4 + twist * 12]
          const foot = [end[0] - 14, end[1] + 11 + side * 4]
          hull(b, side === 1 ? p.mid : p.near, [spine, end, foot, [u - 10, v + 19]])
          hull(b, twist > 0 ? p.mid : p.rim, [spine, end, [u + side * 24, end[1] + 5]])
          b.line(p.rim, ...spine, ...end)
        }
      })
      scraps(move, p, 12, -33, 72, p.rim)
    })
  }
}

// Parts of a construction drawing lift out of the blueprint. The drawing
// arm finishes each segment before the pin advances to the next corner.
function unfinished(add, p) {
  folds(add, p)
  const { shadow, face, trim } = stain(p)
  const chalk = blend(p.mid, p.rim, 0.52)
  const house = [
    [-63, 0],
    [-63, -83],
    [0, -129],
    [63, -83],
    [63, 2],
    [-63, 0],
    [-63, -83],
    [63, -83],
  ]
  const tree = [
    [0, 3],
    [0, -47],
    [-50, -47],
    [-25, -87],
    [-41, -87],
    [0, -147],
    [41, -87],
    [25, -87],
    [50, -47],
    [0, -47],
  ]
  const tower = [
    [-36, 0],
    [-26, -88],
    [-42, -88],
    [0, -137],
    [42, -88],
    [-26, -88],
    [-26, -52],
    [26, -52],
    [26, -88],
    [36, 0],
    [11, 0],
    [11, -27],
    [-11, -27],
    [-11, 0],
    [-36, 0],
  ]
  // The middle sheet and the arms scroll on the same plane. All three
  // keep drawing on their own clock, even as the camera passes a seam.
  add(1012, 574, 454, null, (b, t) => {
    b.ctx.translate(-14, -93)
    draftsman(b, p, t)
  })
  const drawings = [house, tree, tower]
  for (const [i, x] of [233, 567, 1611].entries()) {
    const points = drawings[i]
    const lengths = [0]
    for (let j = 1; j < points.length; j++) {
      const [a, v] = points[j - 1]
      lengths.push(lengths[j - 1] + Math.hypot(a - points[j][0], v - points[j][1]))
    }
    add(x, 134, 276, (b, move, ground) => {
      for (const side of [-1, 1]) {
        timber(b, p, side * 82, -146, 149, 3)
        b.d(chalk, side * 82 - 3, -146, 7, 2)
      }
      cable(b, face, -82, -145, 82, -145, 13)
      b.line(p.near, 82, -139, 63, -166, 5)
      b.disk(chalk, 63, -166, 5)
      b.disk(p.near, 63, -166, 3)
      for (let n = 0; n <= 12; n++) {
        b.d(p.far + '75', -72, -n * 12, 145)
        b.d(p.far + '75', n * 12 - 72, -144, 1, 144)
      }
      const guide = p.mid + 'ac'
      for (let j = 1; j < points.length; j++) b.line(guide, ...points[j - 1], ...points[j])
      if (points === house) {
        b.d(shadow, -58, -77, 112, 103)
        for (let i = 0; i < 2; i++) {
          b.d(trim, -33 + i * 44, -64, 20, 24)
          b.d(p.near, -31 + i * 44, -62, 16, 20)
        }
      }
      footing(b, p, 131, ground, 8, true)
      move((b, t) => {
        // The ink holds for a beat before the drawing comes off the
        // drafting board. Every edge lifts along the same vanishing line.
        const cycle = (t + i * 5.7 + 3) % 17
        const done = smooth(Math.min(cycle / 7.5, (17 - cycle) / 4.5)) * lengths.at(-1)
        const lift = smooth(Math.min(cycle - 7.5, 12.5 - cycle) / 1.4)
        if (lift > 0) {
          const dx = round(14 * lift),
            dy = -round(9 * lift)
          for (let j = 1; j < points.length; j++) {
            const [u, v] = points[j - 1],
              [a, h] = points[j]
            b.line(p.far, u + dx, v + dy, a + dx, h + dy)
            b.line(p.far, u, v, u + dx, v + dy)
            if (u < a)
              hull(b, chalk + '45', [points[j - 1], points[j], [a + dx, h + dy], [u + dx, v + dy]])
          }
        }
        const k = lengths.findIndex((v) => v >= done && v > 0) - 1
        for (let j = 0; j < k; j++) b.line(chalk, ...points[j], ...points[j + 1])
        const [x0, y0] = points[k],
          [x1, y1] = points[k + 1]
        const u = (done - lengths[k]) / (lengths[k + 1] - lengths[k])
        const a = x0 + (x1 - x0) * u,
          v = y0 + (y1 - y0) * u
        b.line(chalk, x0, y0, a, v)
        // Two 110-pixel links share one hinge. The pen stays in contact
        // even as the arm folds back on itself at the top of the board.
        const dx = a - 63,
          dy = v + 166
        const offset = Math.sqrt(110 ** 2 / (dx * dx + dy * dy) - 0.25)
        const joint = [63 + dx / 2 - dy * offset, -166 + dy / 2 + dx * offset]
        for (const [x, y] of [
          [63, -166],
          [a, v],
        ]) {
          b.line(p.near, x, y, ...joint, 4)
          b.line(p.far, x, y, ...joint, 2)
        }
        b.disk(p.near, ...joint, 5)
        b.disk(chalk, ...joint, 3)
        b.disk(p.near, ...joint, 1)
        b.d(p.light, a - 1, v - 1, 3, 3)
        halo(b.ctx, a, v, 11, p.light)
      })
    })
  }
}

export const paper = { blank, thumbnail, frames, edge, unfinished }
