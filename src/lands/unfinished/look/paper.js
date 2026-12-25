import { plate, timber } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { filed, unfilled } from './filed.js'
import { col, mod, row } from './place.js'

// What the ground is made of: thousands of sheets on edge, lying on a drawing board.
const tones = (...all) => all.map((one) => tint(one))
const { floor, sin, min, max } = Math

const board = timber({
  face: '#4f2c40',
  light: '#6d3945',
  rim: '#ffcc87',
  gap: '#331f38',
  dark: '#41234b',
  nail: '#9f514b',
  deep: '#24183a',
  board: 24,
  fade: 200,
})
// Where the paper ends and the wood under it begins. The edge of a pile is never quite straight.
const bed = row(57)
const onBoard = (x, y) => y - bed - 3 * sin(x * 0.013) - 2 * sin(x * 0.047)

/** Sheets of paper, one on the other, seen from the side. Each follows the ground above it. */
export function sheets() {
  const lit = tones('#fff3bb', '#c9d4dc', '#8fa9cc', '#6f8fb8')
  const edge = tones('#8fa9cc', '#5a7aac', '#33507a', '#2a4478', '#1f3260')
  const body = tones('#35558a', '#263f70', '#1d2f5c', '#182449', '#141c3c')
  const dark = tint('#11172f')
  const wood = tones('#c57351', '#251a38')
  return {
    soft: true,
    deep: '#11172f',
    stones: null,
    tone(x, y, up, down, across) {
      const past = onBoard(x, y)
      if (past >= 0 && up < 2) return lit[up]
      if (past >= 0) return past < 1 ? wood[0] : past < 4 ? wood[1] : board.tone(x, y, 60, 60, 60)
      if (up < 2) return speck(floor(x / 5), 3, 11) < 0.12 ? lit[up + 1] : lit[up]
      const roof = down + 1.4 * sin(x * 0.21) + sin(x * 0.53)
      if (roof < 2) return edge[1]
      if (roof < 3) return dark
      // Beside a wall one sees where every sheet ends, a little further in or out.
      const cut = across - speck(floor((y + 400) / 4), floor(x / 64), 12) * 4
      const wave = 2.2 * sin(x * 0.031) + 1.3 * sin(x * 0.083 + 1)
      const lay = up < 46 ? up + (up > 3 ? wave * min(1, up / 12) : 0) : y + wave * 3
      const n = floor(lay / 5)
      const v = lay - n * 5
      const inside = min(up, down, across * 1.3)
      const other = unfilled(x, y, inside) ?? filed(x, y, min(inside, -past))
      if (other !== null) return other
      const depth = inside < 9 ? 0 : inside < 18 ? 1 : inside < 30 ? 2 : inside < 46 ? 3 : 4
      if (cut < 2) return v < 1 ? edge[0] : edge[2]
      if (v < 1) {
        // An edge shows only where the sheet above it is a little shorter.
        const seen = speck(floor((x + n * 37) / (22 + (n % 3) * 9)), n, 13)
        return seen < 0.62 - depth * 0.09 ? edge[depth] : body[depth]
      }
      if (depth === 4 && drift(x * 0.02, y * 0.03, 14) < 0.55) return dark
      return v >= 4 && depth < 3 ? body[min(4, depth + 1)] : body[depth]
    },
  }
}

// Where two kinds of paper lie against each other the line between them wanders.
const meets = (x, y, at, salt) =>
  x < at + 26 * (drift(y * 0.035, salt, 24) - 0.5) + 9 * drift(y * 0.19, salt, 25)
const [cliff, step, ball, wall] = [col(45), col(61), col(28), col(36)]

/** A pile of rejected hills: drafts that have been crumpled, every face another shade. */
export function crumpled() {
  const face = tones('#1b2850', '#23376a', '#2f4d86', '#4a6a9c', '#6f8fb8')
  const crease = tones('#c9d4dc', '#8fa9cc', '#4a6a9c')
  const fold = tint('#11172f')
  const cell = 26
  const around = sheets()
  return {
    soft: true,
    deep: '#11172f',
    stones: null,
    tone(x, y, up, down, across) {
      if (up < 2) return crease[0]
      if (onBoard(x, y) >= 0) return around.tone(x, y, up, down, across)
      if (across > 20) {
        if (y < row(42) && (meets(x, y, cliff, 1) || !meets(x, y, step, 2)))
          return around.tone(x, y, up, down, across)
        if (y > row(50) && (meets(x, y, ball, 3) || !meets(x, y, wall, 4)))
          return around.tone(x, y, up, down, across)
      }
      const [i, j] = [floor(x / cell), floor(y / cell)]
      let [near, next, which] = [1e9, 1e9, 0]
      for (let b = j - 1; b <= j + 1; b++)
        for (let a = i - 1; a <= i + 1; a++) {
          const u = x - (a + 0.1 + 0.8 * speck(a, b, 21)) * cell
          const v = y - (b + 0.1 + 0.8 * speck(a, b, 22)) * cell
          const far = Math.abs(u) + Math.abs(v) * 1.2 + max(Math.abs(u), Math.abs(v)) * 0.6
          if (far < near) {
            next = near
            near = far
            which = speck(a, b, 23)
          } else if (far < next) next = far
        }
      const inside = min(up, down, across) - which * 14
      const depth = inside < 8 ? 0 : inside < 34 ? 1 : 2
      if (next - near < 2) return which < 0.6 ? fold : crease[depth]
      // Up faces the lamp, down lies in shade.
      const drafted = mod(floor(y + which * 40 + 5 * sin(x * 0.04 + which * 9)), 17) === 0 ? 1 : 0
      const light = drafted + which * 3.4 + (up < 10 ? 1 : 0) - (down < 10 ? 1 : 0) - depth * 0.8
      return face[max(0, min(4, floor(light + 0.6)))]
    },
  }
}

/** Ground nobody has filled in yet: its line, a second one below it, and hatching that gives up towards the east. */
export function hatched() {
  const paper = tones('#1b3566', '#172c58', '#14234a')
  const line = tones('#dfeeff', '#6fa4d8', '#2f649c', '#28548a')
  const [from, to] = [col(194), col(239)]
  const around = sheets()
  return {
    soft: false,
    deep: '#14234a',
    stones: null,
    tone(x, y, up, down, across) {
      // Sheet by sheet the paper runs out, and what is left is the board, which is only drawn from there on.
      const n = floor((y + 2 * sin(x * 0.031)) / 5)
      if (x < from + 30 + 150 * speck(n, 5, 32) ** 2 + 50 * drift(n * 0.13, 2, 33) && up > 1)
        return around.tone(x, y, up, down, across)
      const past = onBoard(x, y)
      if (past >= 0) {
        const v = past - 24 * floor(past / 24)
        const seam = mod(floor(past / 24), 2) ? 64 : 0
        return past < 1 || (v < 1 && mod(x, 40) < 31) || (mod(x + seam, 128) < 1 && past < 96)
          ? line[3]
          : paper[2]
      }
      const along = max(0, min(1, (x - from) / (to - from)))
      if (up < 1 || across < 1 || down < 1) {
        if (along > 0.9 && mod(x, 9) > 2) return paper[0]
        return along > 0.66 && mod(x, 12) > 8 ? line[2] : line[0]
      }
      if (up === 1 && along < 0.3) return line[1]
      const deep = 52 - 40 * along
      if (up === 6 && mod(x, 23) < 15 - 9 * along) return line[1]
      const reach = deep * (0.55 + 0.45 * drift(x * 0.05, 3, 31))
      const slope = mod(x + y, along < 0.45 ? 7 : 11)
      if (up > 2 && up < reach && slope === 0) return up < reach * 0.6 ? line[2] : line[3]
      return paper[up < 24 ? 0 : up < 48 ? 1 : 2]
    },
  }
}

/** A pad: sheets with hard corners, glued at one side with red. */
export function pads() {
  const top = tones('#fff3bb', '#c9d4dc')
  const glue = tones('#a45658', '#7a3a4c')
  const face = tones('#4a6a9c', '#33507a', '#2a4478', '#213663', '#1b2850')
  const dark = tint('#16214a')
  // What has not been drawn on yet still stands at the end of it all, rolled up.
  const roll = tones(
    ...['#11172f', '#2a4478', '#5a7aac', '#8fa9cc', '#a9bfd6', '#8fa9cc', '#5a7aac', '#33507a'],
    ...['#2a4478', '#33507a', '#2a4478', '#1b2850', '#11172f'],
  )
  const [end, wide] = [col(238), 32]
  return {
    soft: false,
    deep: '#16214a',
    stones: null,
    tone(x, y, up, down, across) {
      if (x >= end) {
        // Its last turn does not lie quite close.
        if (x - end === 19 + floor(2 * sin(y * 0.021))) return dark
        return roll[floor(((x - end) * roll.length) / wide)]
      }
      if (up < 2) return top[up]
      if (across < 4 && down > 0) return glue[across < 1 ? 1 : mod(y, 3) ? 0 : 1]
      const inside = min(up, down, across)
      const depth = inside < 12 ? 0 : inside < 26 ? 1 : inside < 44 ? 2 : 3
      const v = mod(y, 48)
      if (v === 47) return dark
      if (v === 0) return face[depth]
      return mod(v, 4) === 0 && speck(floor(x / 31), floor(y / 4), 41) < 0.75
        ? face[depth]
        : face[depth + 1]
    },
  }
}

/** Brown wood: the ruler, the set square, a chest of drawers and the floor of the Ink Room. */
export function wooden() {
  const plank = timber({
    face: '#6d3945',
    light: '#9f514b',
    rim: '#ffcc87',
    gap: '#331f38',
    dark: '#5a3042',
    nail: '#ffcc87',
    deep: '#41234b',
    board: 16,
    fade: 60,
  })
  const [face, light, rim, gap, shade, knob] = tones(
    '#8a4748',
    '#c57351',
    '#ffcc87',
    '#331f38',
    '#6d3945',
    '#fff3bb',
  )
  const under = sheets()
  const drawer = (x, y) => {
    const [u, v] = [mod(x - col(56), 56), mod(y - row(48), 32)]
    if (v > 29 || u < 1) return gap
    if (v < 1) return light
    if (u < 3 || u > 53 || v > 27) return shade
    if (v > 12 && v < 16 && u > 21 && u < 35) return v === 13 ? knob : v === 15 ? gap : rim
    return drift(x * 0.05, y * 0.5, 51) > 0.64 ? shade : face
  }
  // Measured along its edge, a longer mark at every fourth.
  const ruled = (x, y, up, down, across) => {
    // What leans over the ramp is no thicker than a ruler is.
    if (y > row(34) && up > 15 && x > col(132)) return up < 17 ? gap : under.tone(x, y, up, down, across)
    if (up === 0) return rim
    const n = mod(floor(x / 8), 4)
    if (mod(x, 8) === 0 && up < (n === 0 ? 9 : 5)) return gap
    if (down < 2 || across < 2) return shade
    if (up < 3) return light
    if (up === 14 || across === 14) return shade
    return drift(x * 0.02 + y * 0.012, y * 0.16, 52) > 0.62 ? face : light
  }
  return {
    soft: false,
    deep: '#41234b',
    stones: null,
    tone(x, y, up, down, across) {
      if (x > col(120)) return ruled(x, y, up, down, across)
      return y < row(54) && up > 1 ? drawer(x, y) : plank.tone(x, y, up, down, across)
    },
  }
}

export const brass = plate({
  face: '#a85c50',
  light: '#ed965b',
  rim: '#fff3bb',
  seam: '#5c344a',
  dark: '#8a4748',
  deep: '#5c344a',
  across: 32,
  fade: 48,
})
