import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import portrait from './portrait.json' with { type: 'json' }
import source from './movement.json' with { type: 'json' }
import { cells, stamp, trace, K, W } from './cells.js'
import { garment } from './wardrobe.js'

// Everything here is counted in the two-pixel grid of the portrait: her head
// begins at row 0, the soles end at row 38 and column 12 is the middle of her
// feet. She looks to the left, and the scene mirrors her.
export const ground = 38
export const middle = 12
const side = 52
const left = 14
const top = 9
const bust = cells(portrait.filter((_, y) => y % 2 === 0).map((row) => row.replace(/(.)./g, '$1')))

/** @typedef {[number, number]} Point */

// One layer is drawn with black shapes only. Its white contour follows from
// them, and covers whatever lies behind it: the same line that runs around
// her portrait and separates her sleeves from her shirt.
function layer(sheet, draw) {
  const own = new Uint8Array(side * side)
  draw((x, y, value) => {
    const i = left + x
    const j = top + y
    if (i > 0 && j > 0 && i < side - 1 && j < side - 1) own[j * side + i] = value
  })
  for (let i = 0; i < own.length; i++) {
    if (own[i]) sheet[i] = own[i]
    else if ([i - 1, i + 1, i - side, i + side].some((n) => own[n] === K)) sheet[i] = W
  }
}

const boots = {
  flat: cells(['KKKK', 'KKKK']),
  toe: cells(['KKKK.', 'KKKKK', '.KKKK']),
  down: cells(['KKKK', 'KKKK', 'KKK.', '.KK.']),
  back: cells(['.KKK', 'KKKK', 'KKKK', '.KKK']),
  ahead: cells(['KKK.', 'KKKK', 'KKKK', 'KKK.']),
}
const soles = { flat: [-1, 2], toe: [-2, 1], down: [-1, 1], back: [1, -1], ahead: [-3, -1] }

function limbs(put, legs, shoe) {
  const skin = new Set()
  for (const { path } of legs) trace(path, (x, y) => skin.add(x + ',' + y))
  const spots = [...skin].map((key) => key.split(',').map(Number))
  for (const [x, y] of spots)
    for (const [u, v] of [
      [x - 1, y],
      [x + 1, y],
      [x, y - 1],
      [x, y + 1],
    ])
      put(u, v, K)
  for (const [x, y] of spots) put(x, y, W)
  for (const { path, boot } of legs) {
    const [x, y] = path.at(-1)
    if (shoe) {
      shoe(put, boot, [x, y])
      continue
    }
    const [dx, dy] = soles[boot]
    stamp(put, boots[boot], x + dx, y + dy)
  }
}

// Legs side by side share one line between them.
const paired = (a, b) =>
  a.path.every(([x, y], i) => y === b.path[i][1] && [3, 4].includes(x - b.path[i][0]))

const fist = cells(['.K.', 'KWK', 'KWK', '.K.'])
const palm = cells(['.KK.', 'KWWK', '.KK.'])

const around = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
]
function sleeve(put, { path, hand = 'fist' }, color = K) {
  if (color !== K)
    trace(path, (x, y) => {
      // A sleeve that rests on the ground has no lower edge there.
      for (const [u, v] of around) if (y + v < ground - 1) put(x + u, y + v, K)
    })
  trace(path, (x, y) => put(x, y, color))
  const [x, y] = path.at(-1)
  if (hand === 'fist') stamp(put, fist, x - 1, y - 1)
  if (hand === 'palm') stamp(put, palm, x - 1, y - 1)
}

const trunks = {
  up: {
    at: [5, 23],
    rows: cells([
      '.KKKKKKKKK.',
      '.KKWWWWWWK.',
      '..KKKKKKK..',
      '.KKKKKKKKK.',
      'KKKKKKKKKKK',
      'KWKKKKKKKKK',
    ]),
  },
  // Her skirt spread by air from below.
  full: {
    at: [3, 23],
    rows: cells([
      '...KKKKKKKKK...',
      '...KKWWWWWWK...',
      '....KKKKKKK....',
      '...KKKKKKKKK...',
      '..KKKKKKKKKKKK.',
      '.KWKKKKKKKKWKKK',
      '.KKKKKKKKKKKKK.',
    ]),
  },
  // Sitting, seen a little from the side: the skirt lies over her lap.
  seated: {
    at: [5, 19],
    rows: cells([
      '...KKKKKK...',
      '..KKKKKKKK..',
      '..KWWWWWWK..',
      '...KKKKKK...',
      '..KKKKKKKK..',
      '.KKKKKKKKKK.',
      '.KKKKKKKKKKK',
      'KKKKKKKKKKKK',
      'KKKKKKKKKWKK',
      '.KKKKKKKKKK.',
    ]),
  },
  bent: {
    at: [6, 22],
    rows: cells([
      '..KKKKKKK...',
      '.KKKWWWKKK..',
      '.KWWKKKWWK..',
      '..KKKKKKKKK.',
      '...KKKKKKKKK',
      '...KKKKKKKKK',
      '....KKKKKWKK',
      '.....KKKKKK.',
    ]),
  },
  flat: {
    at: [6, 22],
    rows: cells([
      '..KKKKKKKKK....',
      '.KKKWKKKKKKKK..',
      'KKKWKKKKKKKKKK.',
      'KKKWKKKKKKKKKKK',
      'KKKWKKKKKKKKWKK',
      '.KKKWKKKKKKKKK.',
      '..KKKKKKKKKKK..',
    ]),
  },
}

// The white band over her crown and the cup on her ear.
const band = [
  [2, 12, 12],
  [3, 12, 14],
  [4, 14, 15],
  [5, 15, 16],
  [6, 15, 16],
  [7, 16, 17],
  [8, 16, 17],
  [9, 17, 18],
  [10, 16, 19],
  [11, 20, 20],
  [12, 20, 20],
  [13, 16, 19],
  [14, 17, 18],
]
const slipped = cells(['.KK......KK.', 'KKKK....KKKK', 'KKKK....KKKK', '.KKKKKKKKKK.'])
const shine = [
  [13, 3],
  [14, 3],
  [15, 4],
  [16, 5],
  [18, 9],
  [18, 10],
]
// Rows she does without when her head is pressed low to the ground.
const crown = { 0: [], 1: [5], 2: [3, 5], 3: [3, 5, 9], 4: [3, 5, 9, 18] }

const faces = {
  open: [
    [12, 6, 7],
    [13, 6, 7],
    [14, 6, 7],
    [12, 10, 12],
    [13, 10, 11],
    [14, 10, 11],
  ],
  shut: [
    [14, 6, 7],
    [14, 10, 11],
  ],
  up: [
    [11, 6, 7],
    [12, 6, 7],
    [13, 6, 7],
    [11, 10, 11],
    [12, 10, 12],
    [13, 10, 11],
  ],
  down: [
    [13, 6, 7],
    [14, 6, 7],
    [15, 6, 7],
    [13, 10, 11],
    [14, 10, 11],
    [15, 10, 11],
  ],
  ahead: [
    [12, 5, 6],
    [13, 5, 6],
    [14, 5, 6],
    [12, 9, 11],
    [13, 9, 10],
    [14, 9, 10],
  ],
  back: [
    [12, 7, 8],
    [13, 7, 8],
    [14, 7, 8],
    [12, 11, 12],
    [13, 11, 12],
    [14, 11, 12],
  ],
  wide: [
    [11, 6, 7],
    [12, 6, 7],
    [13, 6, 7],
    [14, 6, 7],
    [11, 10, 11],
    [12, 10, 11],
    [13, 10, 11],
    [14, 10, 11],
    [16, 8, 9],
    [17, 8, 9],
  ],
}

const pad = 8
const room = Array(pad).fill(0)
const heads = new Map()

// The ends of her hair: a lock before the cheek and the fall behind the ear.
// `sway` carries them back or, below zero, forward. `rise` lifts them.
function flow(rows, sway, rise) {
  if (!sway && !rise) return rows
  const from = rows.map((row) => row.slice())
  const at = (x, y) => from[y]?.[x] ?? 0
  for (let y = 11; y < 22; y++) {
    const far = (y - 10) / 11
    const down = Math.round(rise * far)
    const back = Math.round((sway + rise * 0.7) * far)
    for (let x = 15; x < 32; x++) {
      const value = at(pad + x - back, y + down)
      rows[y][pad + x] = x - back < 16 && y + down < 21 ? K : value
    }
    if (y < 17) continue
    const lock = Math.round((sway * 0.6 - rise * 0.5) * far)
    for (let x = -4; x < 4; x++) {
      const value = at(pad + x - lock, y + down)
      rows[y][pad + x] = x - lock > 3 && y + down < 21 ? K : value
    }
  }
  // Nothing of it stays behind on her shoulder.
  if (rise > 3) rows[22].fill(0, pad + 15)
  return rows
}

/** Her head from the portrait with another face, or with its hair moved. */
function head({ face = 'open', slip = 0, tilt = 0, sway = 0, rise = 0, low = 0 }) {
  const key = [face, slip, tilt, sway, rise, low].join()
  if (heads.has(key)) return heads.get(key)
  let rows = bust.slice(0, 23).map((row) => row.slice())
  for (let y = 12; y <= 14; y++) for (let x = 6; x <= 12; x++) rows[y][x] = W
  for (const [y, a, b] of faces[face]) for (let x = a; x <= b; x++) rows[y][x] = K
  if (face !== 'wide') rows[16][8] = K
  if (slip) {
    for (const [y, a, b] of band) for (let x = a; x <= b; x++) rows[y][x] = K
    rows[0][12] = 0
    rows[1][12] = W
    // Without the band the light falls on her hair instead.
    for (const [x, y] of shine) rows[y][x] = W
  }
  // Between the sleeves her shirt shows, and that belongs to the trunk.
  rows[22].fill(0, 5, 18)
  rows = flow(
    rows.map((row) => [...room, ...row, ...room]),
    sway,
    rise,
  )
  const lost = crown[low]
  rows = [...lost.map(() => []), ...rows.filter((_, y) => !lost.includes(y))]
  if (tilt)
    rows = rows.map((row, y) => {
      const shift = Math.round(tilt * (1 - y / 22))
      return row.map((_, x) => row[x - shift] ?? 0)
    })
  heads.set(key, rows)
  return rows
}

// A sheet of paper, seen from behind her hands.
const paper = cells(['KKKKKKKK', 'KWWWWWWK', 'KWKKKWWK', 'KWWWWWWK', 'KWKKKKWK', 'KWWWWWWK', 'KKKKKKKK'])

/**
 * Draws one pose from its parts, the farthest first, and returns its cells.
 * @param {any} pose see stances.js
 */
export function figure(pose) {
  const sheet = new Uint8Array(side * side)
  const crown = () => layer(sheet, (put) => stamp(put, head(pose), crownAt[0] - pad, crownAt[1]))
  const { arms, legs, trunk = 'up', chest = [0, 0], crownAt = [0, 0], stride, sheetAt } = pose
  const worn = garment(pose.wears)
  for (const arm of arms) if (arm.behind) layer(sheet, (put) => sleeve(put, arm, worn.sleeve))
  if (stride) {
    lay(sheet, strides[stride[0]][stride[1]].sheet)
    if (worn.body) layer(sheet, (put) => worn.body(put, pose))
    // Running and jumping she has the head of the drawing, unless something hides or moves it.
    if (pose.rise) loose(sheet, crownAt)
    if (worn.body || pose.rise) crown()
  } else {
    const body = trunks[trunk]
    const [back, front] = [false, true].map((before) => legs.filter((leg) => !!leg.before === before))
    if (back.length === 2 && !worn.boot && paired(...back)) layer(sheet, (put) => limbs(put, back))
    else for (const leg of back) layer(sheet, (put) => limbs(put, [leg], worn.boot))
    layer(sheet, (put) => stamp(put, body.rows, body.at[0] + chest[0], body.at[1] + chest[1]))
    for (const leg of front) layer(sheet, (put) => limbs(put, [leg], worn.boot))
    if (worn.body) layer(sheet, (put) => worn.body(put, pose))
    crown()
    if (pose.slip)
      layer(sheet, (put) =>
        stamp(put, slipped, crownAt[0] + 2, crownAt[1] + 18 + 2 * pose.slip - (pose.low ?? 0)),
      )
  }
  if (worn.crown) layer(sheet, (put) => worn.crown(put, { ...pose, crownAt }))
  if (sheetAt) layer(sheet, (put) => stamp(put, paper, ...sheetAt))
  for (const arm of arms) if (!arm.behind) layer(sheet, (put) => sleeve(put, arm, worn.sleeve))
  return sheet
}

// Takes the ends of her hair out of a drawing, so that they can be somewhere else.
function loose(sheet, [x, y]) {
  for (let j = 17; j < 23; j++)
    sheet.fill(0, (top + y + j) * side + left + x + 16, (top + y + j) * side + left + x + 28)
}

function lay(sheet, over) {
  for (let i = 0; i < over.length; i++) if (over[i]) sheet[i] = over[i]
}

// Running and jumping keep their own drawings. This lays one out in the same
// cells, as girl.js does in pixels, so her arms can pass behind her head.
function stride(rows) {
  const sheet = new Uint8Array(side * side)
  const mirrored = rows.map((row) => [...row].reverse())
  const x = 9 - left
  const y = 7 - top
  layer(sheet, (put) => stamp(put, cells(mirrored), x, y))
  const high = mirrored.findIndex((row) => row.includes('K'))
  const shift = [mirrored[high].indexOf('K') - 10 + 9 - left, high + 6 - top]
  for (let j = 0; j < 17; j++)
    for (let i = 0; i < 24; i++) sheet[(top + shift[1] + j) * side + left + shift[0] + i] = 0
  const face = head({}).map((row) => row.slice(pad))
  const put = (x, y, value) => (sheet[(top + y) * side + left + x] = value)
  stamp(put, face.slice(0, 17), ...shift)
  const chin = face.slice(17, 20).map((row) => row.slice(5, 14))
  stamp(put, chin, shift[0] + 5, shift[1] + 17)
  return { sheet, crownAt: shift }
}
const strides = {
  run: source.run.map(stride),
  up: [stride(source.jumpUp)],
  top: [stride(source.jumpTop)],
  fall: source.fall.map(stride),
  land: [stride(source.land)],
}
/** Where her head is in one of the running and jumping drawings. */
export const crownOf = (kind, n) => strides[kind][n].crownAt

export function picture(sheet) {
  const image = canvas(side * 2, side * 2)
  const ctx = image.getContext('2d')
  for (let y = 0; y < side; y++)
    for (let x = 0; x < side;) {
      const value = sheet[y * side + x]
      const from = x++
      while (x < side && sheet[y * side + x] === value) x++
      if (!value) continue
      ctx.fillStyle = value === K ? '#000' : '#fff'
      ctx.fillRect(from * 2, y * 2, (x - from) * 2, 2)
    }
  return image
}
