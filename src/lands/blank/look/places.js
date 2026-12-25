// Where the large things of the sheet are, in squares of the land, for whoever paints or fills them.
export { picture, wire, ruled } from '../parts/line/sheet.js'
export { sheet, opposite } from '../parts/line/strokes.js'

/** The upper left corner of the land, in world pixels. */
export const corner = [-1360, -1916]
export const across = (col) => corner[0] + 16 * col
export const down = (row) => corner[1] + 16 * row
/** The column a world pixel lies in, with its fraction. */
export const colOfX = (x) => (x - corner[0]) / 16

/** The line between the two sides of the sheet: she goes round it from column 100 to column 99. */
export const fold = across(100)

export const stamp = { left: 140, top: 37, right: 154, bottom: 42 }
export const house = { left: 114, ridge: 46, right: 122, eaves: 50, floor: 56 }
/** The window of the House: the corner of its first pane, and where in it each pane begins, in pixels. */
export const homeWindow = {
  x: across(120) - 18,
  y: down(52),
  panes: [
    [0, 0],
    [18, 0],
    [0, 18],
    [18, 18],
  ],
}
/** The lowest place of the floor in front: its first and last column, and the row of the water in it. */
export const puddle = { left: 140, right: 148, row: 56 }
export const kite = { col: 160, row: 4 }

/**
 * The eighteen windows, by the front column and the row of their upper left square. Each is five squares wide
 * and three high. In front they show through the paper, behind they hang at `opposite` of their columns.
 */
export const windows = {
  deadair: [117, 5],
  thumbnail: [101, 9],
  samehill: [101, 15],
  canopy: [112, 15],
  sleeper: [154, 15],
  unfinished: [163, 15],
  harbour: [134, 23],
  marsh: [101, 25],
  burrows: [108, 33],
  waterworks: [118, 33],
  undercroft: [130, 33],
  mines: [144, 33],
  clockwork: [155, 33],
  edge: [163, 33],
  overflow: [124, 49],
  underside: [134, 49],
  seam: [143, 49],
  still: [156, 49],
}
export const pane = { wide: 5, tall: 3 }
