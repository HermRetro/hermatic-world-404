import { earth, plate } from '../../kit/paint/matter.js'
import { drift, speck, tint } from '../../kit/paint/raster.js'
import { colAt, lime, py } from './places.js'

// Wet rock, bottle green tiles, brass, folded towels, sand from under a sea, and the pale stone of the great
// rooms. Inside they are all the same dark.
export const deep = '#0c1526'
const mod = (a, n) => ((a % n) + n) % n
const inks = (list) => list.map((one) => tint(one))

const rock = earth({
  floor: ['#a9e6d2', '#5fb7a2', '#2b6067', '#1f3f50', '#182c42', '#121f36'],
  floorDepths: [2, 5, 10, 18, 28, 40],
  roof: ['#2b5560', '#1f3a4d', '#162a40', '#111d33'],
  roofDepths: [2, 7, 16, 28],
  side: ['#2b5560', '#1f3a4d', '#162a40', '#111d33'],
  sideDepths: [2, 7, 15, 26],
  deep,
  joint: '#1f3a4d',
  fleck: '#eafff6',
  stones: ['#0a1222', '#14233a', '#1a3046', '#23435a'],
})

const sand = earth({
  floor: ['#e9efcf', '#b3c9ae', '#6f9a93', '#3d6a74', '#23465a', '#152a42'],
  floorDepths: [2, 5, 10, 18, 28, 40],
  roof: ['#2b5560', '#1f3a4d', '#162a40'],
  side: ['#6f9a93', '#3d6a74', '#23465a'],
  deep,
  joint: '#4d7a80',
  fleck: '#fff3bb',
  stones: ['#0a1222', '#23465a', '#3d6a74', '#6f9a93'],
})

// Fired tiles, one square each, laid in a straight grid. The upper edge of everything is glazed.
const [joint, mortar, dark] = inks(['#0a1a26', '#12303c', deep])
/** `tones` from the glazed edge inwards; with `other` every second tile has the tones of that. */
function tiles(tones, other = tones) {
  const [one, two] = [inks(tones), inks(other)]
  return {
    soft: false,
    deep,
    tone(x, y, up, down, across) {
      const [col, row] = [Math.floor(x / 16), Math.floor((y - 4) / 16)]
      const glaze = (col + row) & 1 ? two : one
      if (up < 3) return glaze[up === 0 ? 0 : 1]
      const [u, v] = [mod(x, 16), mod(y - 4, 16)]
      if (u === 15 || v === 15) return joint
      const inside = Math.min(up, down, across)
      const which = speck(col, row, 7)
      if (inside > 22 + 14 * which) return dark
      // One in forty has come off.
      if (which < 0.03) return u === 0 || v === 0 ? joint : mortar
      const far = inside > 17 ? 2 : 0
      if (v === 0) return glaze[2 + far]
      if (u === 0 || (v < 3 && u < 7 && which > 0.5)) return glaze[2 + far]
      if (v > 12 || u > 13) return glaze[4 + far]
      return glaze[(which > 0.75 ? 4 : 3) + far]
    },
  }
}
const tile = tiles(['#cfeadb', '#5fb7a2', '#2f7f7a', '#1f5c5f', '#1a4d53', '#16414a', '#0f2a33'])
/** For rooms that were laid by somebody else, or for somebody else: `materials` beside their map. */
export const floors = {
  // Night blue and plum, for the quiet room of the model.
  night: tiles(
    ['#e3e0f4', '#a09bd0', '#565a93', '#3c4274', '#333867', '#2b2f58', '#1d2142'],
    ['#e3e0f4', '#a58cc0', '#6b4f7f', '#50396a', '#45315d', '#382a50', '#231c3a'],
  ),
  // Where one arrives from the undercroft and is meant to wipe her feet.
  lilac: tiles(
    ['#efe4f2', '#b59cc4', '#7d6691', '#5a4a72', '#4f4166', '#443859', '#2c2542'],
    ['#efe4f2', '#9fb6c9', '#5f7f94', '#456277', '#3b5569', '#33475c', '#222f44'],
  ),
  // Scrubbed every day for years.
  mint: tiles(
    ['#f3fbe9', '#a9d8c0', '#6fa99a', '#4f877f', '#467a73', '#396762', '#1f423f'],
    ['#f3fbe9', '#c4dccb', '#8fb8a8', '#6d968b', '#608880', '#4e736c', '#294a49'],
  ),
}

// Brass, and the floor of glass that lies in brass ribs over the Tank.
const metal = plate({
  face: '#7a4348',
  light: '#a85c50',
  rim: '#ffcc87',
  seam: '#2a1a28',
  dark: '#5e3440',
  deep,
  across: 32,
  fade: 26,
})
const pane = inks(['#d8f4ff', '#7fd0cf', '#3a8f96', '#23646f', '#1a4c59'])
const rib = inks(['#ffcc87', '#ed965b', '#a85c50', '#3a2530'])
const glassTop = py(36)
const brass = {
  soft: false,
  deep,
  tone(x, y, up, down, across) {
    const v = y - glassTop
    if (v < 0 || v > 15 || colAt(x) > 59) return metal.tone(x, y, up, down, across)
    const u = mod(x, 64)
    if (u < 5) return rib[u === 0 ? 0 : u < 3 ? 1 : u < 4 ? 2 : 3]
    if (v > 11) return rib[v === 12 ? 1 : v < 15 ? 2 : 3]
    if (v === 0) return pane[0]
    if (v < 3) return pane[1]
    const slant = mod(x + v, 64)
    return pane[
      (slant > 14 && slant < 20) || slant === 23 ? 1 : slant > 40 && slant < 44 ? 2 : v < 7 ? 3 : 4
    ]
  },
}

// Towels, folded and thrown on a heap: the only soft thing in the house.
const cloth = [
  ['#fff3bb', '#e8c59a', '#b98474'],
  ['#e79a7c', '#c57351', '#8a4d4c'],
  ['#8b5a7d', '#5d3560', '#41234b'],
].map(inks)
const fold = tint('#2b1833')
const towels = {
  soft: true,
  deep,
  tone(x, y, up) {
    const lean = 3 * Math.sin(x * 0.045) + 2 * Math.sin(x * 0.11 + 1)
    const row = Math.floor((y + lean) / 9)
    const v = mod(y + lean, 9)
    const shift = Math.floor(speck(row, 2, 3) * 46)
    const n = Math.floor((x + shift) / 46)
    const which = cloth[Math.floor(speck(n, row, 4) * 2.99)]
    if (v < 1 || mod(x + shift, 46) < 1) return fold
    if (up < 2) return cloth[0][0]
    return which[v < 3 ? 0 : v < 7 ? 1 : 2]
  },
}

// Cut stone, pale where it has been dry for as long as anybody knows and green below the line of lime.
const stone = {
  dry: inks(['#e6eee6', '#9db4b8', '#6f8894', '#4f6677', '#435769', '#34475a']),
  wet: inks(['#cfeadb', '#79b8a8', '#4a8583', '#2f6167', '#29545c', '#1f424d']),
}
const crust = inks(['#f3f7e2', '#c9d9cc', '#93b3ab'])
/** Whether a place lies under water most of the time. */
const drowned = (x, y) => {
  const col = colAt(x)
  if (y > lime.well) return true
  return y > lime.nave && y < py(63) && col > 59
}
const ashlar = {
  soft: false,
  deep,
  tone(x, y, up, down, across) {
    const inside = Math.min(up, down, across)
    const col = colAt(x)
    const high = y - lime.nave
    if (inside < 30 && col > 59 && col < 160 && high > -5 && high < 5 && up > 2) {
      const thick = 3 + 2 * drift(x * 0.09, 1, 6)
      if (Math.abs(high) < thick) return crust[high < -1 ? 0 : high < 2 ? 1 : 2]
    }
    const c = drowned(x, y) ? stone.wet : stone.dry
    if (up < 3) return c[up === 0 ? 0 : 1]
    const row = Math.floor((y - 4) / 16)
    const v = mod(y - 4, 16)
    const shift = row % 2 ? 24 : 0
    const u = mod(x + shift, 48)
    if (v === 15 || u === 47) return joint
    const which = speck(Math.floor((x + shift) / 48), row, 11)
    // What stands free is stone all through; only where rock begins behind it there is nothing to see.
    const ledge = y > py(34) && y < py(57) && ((col > 81 && col < 88) || (col > 149 && col < 158))
    const floor = y > py(54) && y < py(62) && col > 88 && col < 122
    const free = ledge || floor || (col > 91 && col < 104 && y < py(33))
    if (!free && inside > 34 + 12 * which) return dark
    if (!free && inside > 24) return c[5]
    if (v === 0 || (u < 2 && which > 0.4)) return c[2]
    // Old faces are pitted, and the wet ones have barnacles on them.
    if (speck(x >> 1, y >> 1, 13) < (c === stone.wet ? 0.035 : 0.015)) return c[c === stone.wet ? 1 : 5]
    return c[drift(x * 0.05, y * 0.06, 12) > 0.6 ? 4 : 3]
  },
}

export const materials = { 1: rock, 2: tile, 3: brass, 4: towels, 5: sand, 6: ashlar }
