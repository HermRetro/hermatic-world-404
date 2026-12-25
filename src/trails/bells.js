/** Where a hand rings the bell of a place: the mill's has a cord, the eastern one hangs low enough itself. */
export const bellRope = ({ bell, x, y }) =>
  bell === 1 ? { x: x - 27, y: y - 9 } : { x: x + 26, y: y - 38 }
