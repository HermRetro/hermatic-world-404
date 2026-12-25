import { drift, speck, tint } from '../../kit/paint/raster.js'
import { leftOf, topOf } from '../../kit/tiles.js'
import { text, long } from './text-rock.js'

// What is behind the rooms. Nearly everything here was a page once, and where nobody has built a wall of
// their own the small print still shows. All of it stays darker than anything she can stand on.
const mod = (a, b) => ((a % b) + b) % b
const floor = Math.floor
const inks = (...all) => all.map((one) => tint(one))
// Columns and rows of the land, in pixels of the world.
const col = (c) => leftOf(-165 + c)
const row = (r) => topOf(160 + r)

/** Darkest in the corners, with soft patches where damp has been: 0 to 3. */
function shade(x, y, gap, reach = 40) {
  const cloud = drift(x * 0.017, y * 0.023, 21) * 0.62 + drift(x * 0.051, y * 0.063, 22) * 0.38
  const n = (Math.min(1, gap / reach) * 0.62 + (cloud - 0.5) * 0.9 + 0.14) * 4
  return n < 0 ? 0 : n > 3 ? 3 : floor(n)
}

/** Lines of small print, too faint to be read and without a word in them that could be. */
export function print() {
  const paper = inks('#1a2246', '#202a55', '#273263', '#2f3b70')
  const faint = inks('#1d264d', '#26315f', '#303d70', '#3b4a80')
  return {
    tone(x, y, gap) {
      const n = shade(x, y, gap)
      const line = floor(y / 20)
      const j = floor((y - line * 20) / 2)
      // Every few lines a paragraph ends, and the next one begins farther in.
      const ends = mod(line, 5) === 4 ? 150 : 268
      const u = mod(x + mod(line, 3) * 9, 320)
      const on = j < 7 && u < ends && text[mod(line, 5)][j][mod(floor(u / 2) + line * 37, long)]
      return on ? faint[n] : paper[n]
    },
  }
}

/** A leaf out of an exercise book, for the Margin; over it the wall somebody has put aside for a map. */
export function leaf() {
  const paper = inks('#232c58', '#2b3667', '#334074', '#3b4980')
  const lines = inks('#2e3969', '#3a477b', '#46558b', '#52629a')
  const red = tint('#7d5b85')
  const hole = inks('#141b3b', '#54649a')
  const slate = inks('#1b2744', '#1f2e4e', '#243759', '#294064')
  const chalk = inks('#22304e', '#293b5c', '#31496b', '#39567a')
  const [margin, above] = [col(10) + 6, row(27)]
  return {
    tone(x, y, gap) {
      const n = shade(x, y, gap, 26)
      if (y < above)
        return mod(x - col(20), 32) === 0 || mod(y - row(22), 32) === 16 ? chalk[n] : slate[n]
      if (x === margin || x === margin + 3) return red
      const [u, v] = [x - margin + 46, mod(y - row(31), 64) - 32]
      const far = u * u + v * v
      if (far < 30) return hole[0]
      if (far < 44) return hole[1]
      return mod(y - row(36), 12) === 0 ? lines[n] : paper[n]
    },
  }
}

/** Old wallpaper. Six pictures hung on it for so long that one still sees where. */
export function papered() {
  const paper = inks('#25264d', '#2e2d58', '#373463', '#403b6c')
  const stripe = inks('#2a2a53', '#35325f', '#403b6b', '#4a4376')
  const sprig = inks('#3a3563', '#4b4274', '#5d5084', '#6b5c90')
  const clean = inks('#4b4676', '#554e80', '#5d5588', '#645b8e')
  const nail = tint('#a9a2c0')
  const sizes = [
    [26, 34],
    [40, 26],
    [24, 44],
    [38, 28],
    [28, 28],
    [22, 48],
  ]
  return {
    tone(x, y, gap) {
      const n = shade(x, y, gap, 30)
      for (const [i, [w, h]] of sizes.entries()) {
        const [u, v] = [x - col(127.6 + i * 2.75), y - row(10.2) + h / 2 + (i % 2 ? 3 : -2)]
        if (floor(u) === floor(w / 2) && floor(v) === -7) return nail
        if (u >= 0 && u < w && v >= 0 && v < h) return u < 1 || v < 1 ? sprig[n] : clean[n]
      }
      const [u, v] = [mod(x, 24), mod(y + (mod(floor(x / 24), 2) ? 12 : 0), 24)]
      if (Math.abs(u - 6) + Math.abs(v - 9) < 3 || (u === 6 && v > 10 && v < 17)) return sprig[n]
      return u > 12 ? stripe[n] : paper[n]
    },
  }
}

/** The hall of the boxes: a pigeonhole for everybody, and in some of them something is still waiting. */
export function pigeonholes() {
  const inside = inks('#181a36', '#1d1f3f', '#222448', '#272a51')
  const board = inks('#34335a', '#3d3b65', '#474470', '#504c7a')
  const edge = inks('#464370', '#544f7f', '#625b8c', '#6f6698')
  const post = tint('#7c7ba4')
  return {
    tone(x, y, gap) {
      const n = shade(x, y, gap, 18)
      const [c, r] = [floor(x / 24), floor((y - 4) / 16)]
      const [u, v] = [x - c * 24, y - 4 - r * 16]
      // Every sixth upright is a pillar that carries the rest.
      if (mod(c, 6) === 0 && u < 8) return u === 0 ? edge[n] : u === 7 ? inside[0] : board[n]
      if (v < 2) return v ? board[n] : edge[n]
      if (u < 2) return board[n]
      const what = speck(c, r, 91)
      if (what < 0.16 && v > 15 - 3 - floor(what * 40) && u > 5 && u < 19)
        return mod(v, 3) === 0 ? edge[n] : post
      return v < 4 ? inside[0] : inside[n]
    },
  }
}

/** The hall of the counter, panelled like an old booking office, and under it the cellar in brick. */
export function booking() {
  const wall = inks('#251f40', '#2e264a', '#372d54', '#40345d')
  const panel = inks('#201b39', '#272142', '#2f274b', '#372d54')
  const lit = inks('#3d3155', '#4d3d62', '#5e4a6d', '#6e5677')
  const brick = inks('#1c1b38', '#222042', '#28254b', '#2e2a54')
  const joint = inks('#17172f', '#1b1a38', '#201d40', '#252248')
  return {
    tone(x, y, gap) {
      const n = shade(x, y, gap, 34)
      if (y > row(69)) {
        const line = floor(y / 8)
        return mod(y, 8) === 0 || mod(x + (line % 2 ? 8 : 0), 16) === 0 ? joint[n] : brick[n]
      }
      const u = mod(x - col(43), 96)
      // Fluted pilasters, and between them two fields, one above the other.
      if (u < 14) return u === 0 || u === 4 || u === 8 ? lit[n] : u === 13 ? panel[0] : wall[n]
      const v = y - row(60)
      if (v > 92 && v < 98) return v === 93 ? lit[n] : wall[n]
      const [a, b] = v < 92 ? [18, 84] : [104, 136]
      if (u >= 22 && u < 88 && v >= a && v < b)
        return u === 87 || v === b - 1 ? lit[n] : u === 22 || v === a ? panel[0] : panel[n]
      return wall[n]
    },
  }
}
