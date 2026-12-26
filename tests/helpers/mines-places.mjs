// Where the long walks through the mine begin and what they have to come to, for the files that share them.
import def from '../../src/lands/mines/index.js'

// Columns and rows of the land, as in its plan. A row here is that of a floor.
const at = (col, row) => ({ x: def.at[0] + 16 * col + 8, y: def.at[1] + 16 * row })
const where = (h) => Math.floor((h.x - def.at[0]) / 16) + ',' + Math.round((h.y - def.at[1]) / 16)

// The places of the land by the square of her feet, and what it takes to come there.
export const openly = {
  // Off the cage as it goes by, see below.
  'Three for People': [22, 5],
  'Shift Change': [8, 16],
  'the lip over the Gap': [24, 14],
  'the adit': [14, 36],
  'the ledge': [18, 30],
  'the West Balcony': [50, 39],
  'the causeway': [80, 44],
  'the lower hall': [64, 56],
  'the gallery': [60, 68],
  'the Deaf Room': [25, 66],
  'the bed of the Old One': [16, 74],
  'the sill of the Fifth Cup': [122, 68],
  'its deep floor': [138, 74],
  'its shelf': [145, 68],
  // The search takes it that she knocks as the mouth does.
  'the nook': [6, 29],
}
export const upper = {
  'the Lamp Room': [60, 14, 'leaves, from a middle stone'],
  'the shaft, east': [103, 16, 'leaves, and the rubble'],
  'the Points': [141, 36, 'the cart, behind the rubble'],
  'the east balcony': [117, 36, 'the cart, or the heart'],
}
export const lower = {
  'the Drowned Level': [122, 46, 'the cart'],
  'the Canon': [20, 56, 'the twin stone in the hall'],
  'the bell rope': [157, 74, 'the ledger'],
}
export const guarded = { ...upper, ...lower }
// The other branch of the cart, which hangs on what is kept, a chain that is not built yet, and the last cup.
export const nobody = {
  'the Night Watch': [140, 14],
  'the shelf under the lamp': [51, 28],
  'the fifth cup': [142, 78],
}
export const been = ({ land, reached }, [col, row]) =>
  [-1, 0, 1].some((n) => [-1, 0].some((m) => reached[(row - 1 + m) * land.sheet.cols + col + n] === 1))
export const notIn = (result, places) =>
  Object.keys(places).filter((name) => !been(result, places[name]))
// The search sets her down inside the rubble now and then, as if it could be carried away. The test with the
// keys shows what happens there.
export const trapped = ({ lost }) =>
  lost.map(where).filter((one) => !['96,16', '97,16', '98,16'].includes(one))
// So long a walk may take of one processor.
const seconds = 900
/** What explore needs to begin on the floor at this column and row. */
export const from = ([col, row], setup) => ({
  seconds,
  from: [at(col, row).x, at(col, row).y - 2],
  ...setup,
})
