import { falseBoards, hiddenBoards } from '../parts/fogboards.js'

// The crossing of the Long Water. In clear weather it is a walk with one jump in it. In fog the boards go on
// over the gap, a stair goes up, and where the way really leads there seems to be nothing.

// The lamp on the pier shines on them once its missing square is back.
const lamp = 'home:marsh-2'

/** The two stretches she can only find by looking down. */
const hidden = [
  hiddenBoards({ id: 'boards-west', from: 163, to: 168, piles: [2], lamp }),
  hiddenBoards({ id: 'boards-east', from: 181, to: 187, piles: [3], lamp }),
]

const overTheGap = falseBoards({ id: 'boards-of-fog', from: 196, to: 203, piles: [1, 6] })

// A fine stair up into nothing: five treads on two rows of posts that go down into the fog, and a landing that
// lies on it. Every post is as long as it needs to be to stand somewhere: `[from the left end, pixels]`.
const treads = [
  { from: 182, to: 184, row: 25, posts: [[4, 86]] },
  { from: 185, to: 187, row: 22, posts: [[40, 134]] },
  { from: 182, to: 184, row: 19, posts: [[4, 90]] },
  { from: 185, to: 187, row: 16, posts: [[40, 90]] },
  { from: 188, to: 190, row: 13, posts: [[40, 236]] },
].map((one, n) => falseBoards({ id: 'tread-' + (n + 1), deep: 12, ...one }))
const landing = falseBoards({
  id: 'top-of-the-fog',
  from: 186,
  to: 196,
  row: 10,
  deep: 12,
  posts: [
    [24, 90],
    [140, 284],
  ],
})

export const boards = [hidden, overTheGap, treads, landing].flat()
