import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { ink, rose, red, peach, cream } from '../../../../art/brush.js'
import {
  colOf,
  rowOf,
  rowsOf,
  sheetOf,
  wide,
  tall,
  solid,
  air,
  water,
  thorn,
  climb,
  ledge,
  veil,
} from '../../tiles.js'

const R = Math.round
// How often it looks whether anything has changed, in steps.
const often = 20

const usual = {
  sky: '#3d4a78',
  wall: '#1d2547',
  rock: '#555073',
  edge: peach,
  boards: rose,
  water: '#4f8fc0',
  thorn: '#c4566a',
  rope: '#9f514b',
  her: cream,
}

// The board round the picture: how wide it is on every side, and how it is painted.
const frames = {
  none: { rim: 0, paint: () => {} },
  wood: {
    rim: 4,
    paint({ d }, x, y, w, h) {
      d(ink, x, y, w, h)
      d('#6d3945', x + 1, y + 1, w - 2, h - 2)
      d(rose, x + 1, y + 1, w - 2, 1)
      d('#4c2c40', x + 1, y + h - 2, w - 2, 1)
      for (const u of [x + 2, x + w - 3]) for (const v of [y + 2, y + h - 3]) d(peach, u, v, 1, 1)
    },
  },
  glass: {
    rim: 3,
    paint({ d }, x, y, w, h) {
      d(ink, x, y, w, h)
      d('#24476b', x + 1, y + 1, w - 2, h - 2)
      d('#a9d3d8', x + 1, y + 1, w - 2, 1)
      d('#a9d3d8', x + 1, y + 1, 1, 5)
    },
  },
  brass: {
    rim: 5,
    paint({ d }, x, y, w, h) {
      d(ink, x + 2, y, w - 4, h)
      d(ink, x, y + 2, w, h - 4)
      d('#9f514b', x + 2, y + 1, w - 4, h - 2)
      d('#9f514b', x + 1, y + 2, w - 2, h - 4)
      d('#ffb27e', x + 3, y + 1, w - 6, 1)
      d('#6d3945', x + 3, y + h - 2, w - 6, 1)
      for (const u of [x + 3, x + w - 5]) for (const v of [y + 3, y + h - 5]) d('#ffb27e', u, v, 2, 2)
    },
  },
}

// What holds it up.
const mounts = {
  post({ d }, x, y, w, foot) {
    for (const u of w > 40 ? [x + 6, x + w - 9] : [x + R(w / 2) - 1]) {
      d(ink, u - 1, y, 5, foot - y)
      d('#694459', u, y, 3, foot - y)
      d(rose, u, y, 1, foot - y)
    }
  },
  wall() {},
  cord({ d }, x, y, w, foot, long) {
    for (const u of [x + 5, x + w - 6]) {
      d(ink, u - 1, y - long, 3, long)
      d(red, u, y - long, 1, long)
    }
  },
}

/** A place written as text, for a land that is not there yet. */
const texts = new Map()
function drawn(map) {
  if (texts.has(map)) return texts.get(map)
  const rows = rowsOf(map)
  const across = Math.ceil(rows[0].length / wide) * wide
  const down = Math.ceil(rows.length / tall) * tall
  const full = Array.from({ length: down }, (_, r) => (rows[r] ?? '').padEnd(across, '#'))
  texts.set(map, sheetOf([{ at: [0, 0], map: full.join('\n') }], 'small'))
  return texts.get(map)
}

function sheetFor(it, w) {
  const land = it.of ? w.lands.get(it.of) : it.land
  if (!land?.sheet) return it.map ? drawn(it.map) : null
  if (it.page === 'now') return land.sheet
  if (it.page) return land.pages?.get(it.page) ?? land.sheet.then ?? land.sheet
  return (w.oldWorld && land.sheet.then) || land.sheet
}

/** What one square, or a few that share a pixel, look like from far away. */
function toneOf(sheet, col, row, many, inks) {
  let rock = 0
  let all = 0
  let edge = false
  for (let r = row; r < row + many; r++)
    for (let c = col; c < col + many; c++) {
      if (c < 0 || r < 0 || c >= sheet.cols || r >= sheet.rows) {
        rock++
        continue
      }
      const bits = sheet.bits[r * sheet.cols + c]
      all |= bits
      if (!(bits & solid)) continue
      rock++
      edge ||= r > 0 && !(sheet.bits[(r - 1) * sheet.cols + c] & (solid | veil))
    }
  if (rock * 2 >= many * many || all & veil) return edge ? inks.edge : inks.rock
  if (all & thorn) return inks.thorn
  if (all & water) return inks.water
  if (all & ledge) return inks.boards
  if (all & climb) return inks.rope
  return all & air ? inks.sky : inks.wall
}

function paintPlace(it, sheet) {
  const { scale } = it
  const [col, row, cols, rows] = it.part
  const many = scale < 1 ? Math.round(1 / scale) : 1
  const px = Math.max(1, scale)
  const ctx = it.image.getContext('2d')
  const inks = { ...usual, ...it.inks }
  for (let r = 0; r * many < rows; r++)
    for (let c = 0; c * many < cols; c++) {
      const [x, y] = [c * px, r * px]
      const tone = toneOf(sheet, col + c * many, row + r * many, many, inks)
      // With room for it only the upper edge of the ground is bright.
      const thin = tone === inks.edge && px > 1
      ctx.fillStyle = thin ? inks.rock : tone
      ctx.fillRect(x, y, px, px)
      if (!thin && !(px > 2 && tone === inks.boards)) continue
      if (!thin) {
        ctx.fillStyle = inks.wall
        ctx.fillRect(x, y, px, px)
      }
      ctx.fillStyle = tone
      ctx.fillRect(x, y, px, Math.max(1, px >> 2))
    }
}

// A number that is another one as soon as one square is.
function stateOf(it, sheet) {
  const [col, row, cols, rows] = it.part
  let sum = sheet.cols
  for (let r = row; r < row + rows; r++)
    for (let c = col; c < col + cols; c++) {
      const i = r * sheet.cols + c
      sum = (Math.imul(sum, 31) + (sheet.bits[i] | (sheet.stuff[i] << 8))) | 0
    }
  return sum
}

// Where somebody in the world is in the picture, or null.
function placeOf(it, w, x, y) {
  const land = it.of ? w.lands.get(it.of) : it.land
  if (!land?.sheet) return null
  const [left, top, cols, rows] = it.part
  const col = colOf(x) - land.col0 - left
  const row = rowOf(y) - land.row0 - top
  if (col < 0 || row < 0 || col >= cols || row >= rows) return null
  return { x: Math.floor(col * it.scale), y: Math.floor(row * it.scale) }
}

// She is on it only while she is on the page it shows, where a land has several.
function hers(it, w) {
  const { hero } = w
  const y = hero.y - 8
  if (it.page && w.plane.pageAt && w.plane.pageAt(hero.x, y, w.oldWorld) !== it.page) return null
  return placeOf(it, w, hero.x, y)
}

function look(it, w) {
  const sheet = sheetFor(it, w)
  const state = sheet && stateOf(it, sheet)
  it.stale ||= state !== it.seen
  it.seen = state
  const spots = (it.marks?.(w) ?? []).map(({ x, y, color }) => ({ ...placeOf(it, w, x, y), color }))
  const her = it.shows && w.hero && hers(it, w)
  if (her) spots.push({ ...her, color: it.inks?.her ?? usual.her })
  it.points = spots.filter(({ x }) => x !== undefined)
}

const kind = {
  layer: -2,
  start(it) {
    it.seen = undefined
    it.stale = true
    it.points = []
  },
  step(it, w) {
    if (it.seen === undefined || w.ticks % often === 0) look(it, w)
  },
  paint(it, b, w) {
    const { w: across, h: high } = it
    const x = R(it.x - across / 2)
    const y = R(it.y - high)
    const { rim, paint } = frames[it.frame]
    const deep = it.deep
    if (it.stale || !it.image) {
      it.image ??= canvas(across - 2 * rim, deep - 2 * rim)
      const sheet = sheetFor(it, w)
      if (sheet) paintPlace(it, sheet)
      it.stale = false
    }
    mounts[it.mount](b, x, y + (it.mount === 'post' ? deep - 1 : 0), across, R(it.y), it.cord)
    paint(b, x, y, across, deep)
    if (rim) b.d(ink, x + rim - 1, y + rim - 1, across - 2 * rim + 2, deep - 2 * rim + 2)
    b.ctx.drawImage(it.image, x + rim, y + rim)
    for (const { x: u, y: v, color } of it.points) {
      const side = it.scale >= 2 ? 3 : 2
      b.d(ink, x + rim + u - 1, y + rim + v - 1, side + 2, side + 2)
      b.d(color, x + rim + u, y + rim + v, side, side)
    }
  },
}

/**
 * A small picture of a place as it is now: opened gates, pieces that were moved and she herself are on it.
 * It is painted from the squares of the place when one of them has changed, never every frame.
 *
 *   m: small({ at: [40, 0, 80, 20], scale: 1, frame: 'wood' })
 *   n: small({ land: 'sleeper', at: [0, 0, 40, 20], map: `...`, frame: 'glass', mount: 'wall' })
 *
 * - `land` the name of another land. While it is not loaded the picture shows `map`, the same signs as in a
 *   room, or nothing but its frame
 * - `at: [column, row, columns, rows]` in squares, counted from the corner of its land
 * - `scale` pixels a square: 0.5 (one for two squares), 1, 2 or 4
 * - `page` which page of the land; left out, the one that is there for her now
 * - `frame` none, wood, glass or brass; `mount` post (stands, `lift` pixels up), wall or cord (`cord` long)
 * - `marks: (w) => [{ x, y, color }]` more points, places in the world
 * - `shows: false` leaves her out
 * - `inks: { sky, wall, rock, edge, boards, water, thorn, rope, her }` other colours
 *
 * @param {{ land?: string, at?: number[], scale?: number, frame?: string, mount?: string, lift?: number,
 *   [more: string]: any }} [options]
 */
export const small = ({
  land,
  at = [0, 0, wide, tall],
  scale = 1,
  frame = 'wood',
  mount = 'post',
  lift = 16,
  ...own
} = {}) => {
  const [, , cols, rows] = at
  const { rim } = frames[frame]
  const deep = Math.ceil(rows * scale) + 2 * rim
  return {
    kind,
    of: land,
    part: at,
    scale,
    frame,
    mount,
    deep,
    cord: 24,
    shows: true,
    points: [],
    w: Math.ceil(cols * scale) + 2 * rim,
    h: deep + (mount === 'post' ? lift : 0),
    ...own,
  }
}
