import def from '../../src/lands/overflow/index.js'

// Where she gets to, found out by explore.mjs. Every search takes a minute or more, so there are
// few of them. Squares are above their floor.
export const guarded = {
  'the hanging step': [78, 25, 'the Arrow, or the address'],
  'the Site Map': [30, 25, 'the address'],
  // The house takes up the whole of it, so this is its roof.
  'the shelf of the Window': [155, 23, 'the Arrow, or the umbrella'],
  'the ledge of the second field': [196, 30, 'a word'],
  'the bar beside the hillside': [233, 55, 'a word'],
  'the Reading Room': [203, 40, 'the hillside'],
  "Nobody's Room": [33, 75, 'the counter at nought'],
}
export const openly = {
  'the Heap': [98, 53],
  'shelf a': [85, 16],
  'shelf b': [115, 12],
  'the dip': [120, 57],
  'the pocket under the hundred': [77, 56],
  'the cliff top': [45, 35],
  'the Margin': [20, 35],
  'the counter': [75, 66],
  'the cellar': [55, 75],
  'the ledge beside the sea': [106, 61],
  'the sea': [98, 70],
  'the high ledge': [155, 35],
  'the hall of the boxes': [165, 55],
  'the second fire': [197, 55],
  'the foot of the hillside': [209, 55],
  // Whoever rides the piece of lake comes past the end of its rope.
  'the First Six': [130, 13],
}
export const from = ([col, row]) => [def.at[0] + 16 * col + 8, def.at[1] + 16 * (row + 1) - 2]
export const been = ({ land, reached }, [col, row]) => reached[row * land.sheet.cols + col] === 1

export const button = [104, 54]
