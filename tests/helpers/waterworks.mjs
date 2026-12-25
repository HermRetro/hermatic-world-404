import def from '../../src/lands/waterworks/index.js'
import { fresh } from '../../src/lands/waterworks/waters.js'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
export const from = ([col, row]) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * row - 2]
const where = (h) => Math.floor((h.x - def.at[0]) / 16) + ',' + Math.round((h.y - def.at[1]) / 16)
/** The land as somebody left it who has moved the marks. */
export const left = (b, n, w, t = 3, newt = 't') => ({ ...def, fresh: { ...fresh, b, n, w, t, newt } })

// Always, with nothing in her hands and however the first eight states stand.
export const always = {
  'the way in from the burrows': [1, 16],
  "the toad's tubs": [20, 16],
  'the alcove of the chute': [6, 36],
  'the Plug': [70, 12],
  'the Landing': [112, 16],
  'the Table': [140, 14],
  'the glass bell': [172, 15],
  'the mouth of the flume': [165, 5],
  'the Screw': [50, 36],
  'the west ledge': [85, 36],
  'the hanging platform': [104, 24],
  'the loft of the organ': [119, 36],
  'the east ledge': [154, 36],
  'the way out to the undercroft': [198, 36],
  'the Pump': [172, 56],
  "the eel's pot": [163, 52],
  'the floor of the Well': [180, 74],
  "Ren's bell": [148, 67],
  'the rim of the Eye': [134, 74],
  'the seabed': [126, 75],
}
// Behind a puzzle, a ride or a tool.
export const guarded = {
  "the toad's shelf": [28, 8, 'the toad'],
  'the Half Floor': [84, 22, 'the lift'],
  'the Listening Room': [130, 22, 'the organ'],
  'the niche of the gallery': [43, 6, 'the handheld'],
  'the Swallow Shelf': [98, 31, 'the umbrella or the newt'],
}
export const low = {
  'the towels': [21, 69],
  'the crack': [2, 72],
  'the Tap': [56, 72],
  "the moles' stop": [74, 74],
  'the Crypt': [97, 74],
}
export const been = ({ land, reached }, [col, row]) => {
  const n = (row - 1) * land.sheet.cols + col
  // Under water she is in the square above her feet or in one of the next.
  return [n, n - land.sheet.cols, n - 2 * land.sheet.cols].some((i) => reached[i] === 1)
}
export const missing = (result, places) =>
  Object.keys(places).filter((name) => !been(result, places[name]))
// The Eye pushes whoever is in it out again, which explore.mjs does not know. waterworks.test.mjs shows it.
export const caught = ({ lost }) =>
  lost.map(where).filter((square) => !/^(13[6-9]|14[01]),7[4-9]$/.test(square))
export const names = ({ missed }) => missed.map((it) => it.name).filter((name) => !name.includes('/'))
export const start = always['the way in from the burrows']
