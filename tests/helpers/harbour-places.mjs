import { open } from './land.mjs'
import def from '../../src/lands/harbour/index.js'

// How far she comes in the harbour before its puzzles are there. Columns and rows of the land; a row is the
// lowest she fills when she stands there.
export const from = (col, row) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * (row + 1) - 2]
const near = [-1, 0, 1]
export const been = ({ land, reached }, [col, row]) =>
  near.some((v) => near.some((u) => reached[(row + v) * land.sheet.cols + col + u] === 1))
export const names = (list) => Object.keys(list)
export const comes = (result, places) => names(places).filter((name) => been(result, places[name]))
// Where only a puzzle leads, as columns and rows from and to: West End with the shaft up to it, the lantern stair,
// the far end of the gallery, the Crown and its cell, Lamp Rock, the Keel Room.
const closed = [
  [0, 26, 40, 47],
  [44, 44, 51, 47],
  [157, 28, 164, 31],
  [198, 0, 223, 18],
  [260, 18, 270, 22],
  [245, 60, 279, 79],
]
const shutOff = ({ homeX, homeY }) => {
  const [col, row] = [Math.floor((homeX - def.at[0]) / 16), Math.round((homeY - def.at[1]) / 16)]
  return closed.some(
    ([left, top, right, bottom]) => col >= left && col <= right && row >= top && row <= bottom,
  )
}
// What she has not come to although no puzzle keeps it. The planks wait up at the yards until SHE UP.
// What only gives light hangs higher than a hand reaches, and has no name of its own.
export const missed = (result) =>
  result.missed
    .filter((it) => !shutOff(it))
    .map((it) => it.name)
    .filter((name) => !name.startsWith('at/') && !name.startsWith('chair-'))

// The first thing she sees of the harbour, from the basket, the pole and the fence.
export const arrivals = { 'the jetty': [65, 55], 'the first fire': [52, 55], 'the Rope Walk': [20, 55] }
// West End, which the walk of the ropes leads up to: the planks to Blank begin there.
export const west = {
  'the fence': [2, 38],
  'the mast of West End': [24, 32],
  'before the arch': [30, 35],
}
// Everything from Puffin Row to the coach. The first string leads up there.
export const harbour = {
  'the bunks': [47, 32],
  'Puffin Row': [53, 36],
  'the loft': [84, 36],
  'the gallery': [84, 26],
  'the Lee': [91, 55],
  'the Pocket': [95, 72],
  'the chapel': [83, 72],
  'the Drawer': [101, 26],
  "Ada's stand": [101, 17],
  "Ada's upper floor": [92, 11],
  'the western doorstep': [103, 41],
  'the eastern doorstep': [156, 41],
  'Bell Rock': [131, 55],
  'the room in Bell Rock': [132, 64],
  "Bram's stand": [160, 21],
  'the glass house': [172, 21],
  'the second fire': [167, 39],
  'the Bilge': [178, 55],
  'the valve': [196, 39],
  'the Kite Field': [228, 33],
  'the platform': [272, 32],
  'the Quay': [222, 51],
  'the pit of the dock': [245, 58],
}
// Under the ship, and open as soon as she has risen.
export const keel = { 'the Keel Room': [256, 66] }
// What a puzzle keeps, and which.
export const guarded = {
  'the lantern stair': [47, 46], // the lantern stair
  'the biscuit floor': [170, 30], // the biscuit floor
  'the landing of the tin': [161, 30], // the biscuit floor
  'the Crown': [214, 11], // the chair on its line
  'the cell under the lid': [208, 17], // the line of the great kite; her way out of it is in harbour.test.mjs
  'the Lamp Rock': [264, 21], // the kite's tail
}

// The first way out of these that anybody would try: these keys, until she stands somewhere below.
export const out = {
  'the lantern stair': 'right+down',
  'the biscuit floor': 'left',
  'the landing of the tin': 'right',
  'the Crown': 'left',
  'the Lamp Rock': 'right',
  'the hold': 'left',
}
export function leaves(name) {
  const [col, row] = { ...guarded, 'the hold': [256, 55] }[name]
  const { h, run } = open('harbour', { x: from(col, row)[0], y: from(col, row)[1] + 2 })
  run(out[name], 1200, () => !!h.ground && h.y > from(col, row)[1] + 40)
  return [Math.floor((h.x - def.at[0]) / 16), Math.round((h.y - def.at[1]) / 16) - 1]
}

// Where nothing leads on from. Where she stood on something that has gone away since she only falls.
export const shutIn = ({ lost }) =>
  lost
    .filter(({ x, y }) => {
      const { h, run } = open('harbour', { x, y })
      run('', 60)
      return h.y < y + 8
    })
    .map(({ x, y }) => [Math.floor((x - def.at[0]) / 16), Math.floor((y - 1 - def.at[1]) / 16)])

// Whoever has the console has the tune of the lantern stair in it from the beginning.
export const openTo = (gear) => (gear.includes('handheld') ? ['the lantern stair'] : [])
export const all = ['umbrella', 'cable', 'handheld']
export const called = (gear) => gear.join(', ') || 'nothing'
