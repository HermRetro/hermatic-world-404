// The train on its last evening, as the old page still shows it: tidy, and ten carriages all alike. Only what
// differs is written here, by the room it lies in.
const lines = (n, line) => Array(n).fill(line).join('\n')
const open = (cols) => '.'.repeat(cols)

// Boards where the bellows are today, half of them in each of two carriages.
const west = { at: [0, 8], map: '__' }
const east = { at: [38, 8], map: '__' }

const saloon = {
  // Wagon 6 had a roof like the others, over both gaps, and an upper floor.
  over: [{ at: [16, 17], map: lines(3, ':'.repeat(8)) }],
  below: [
    { at: [0, 0], map: lines(2, '+'.repeat(40)) },
    { at: [0, 2], map: lines(3, '::==' + open(32) + '==::') },
    { at: [0, 5], map: lines(3, '::..' + open(32) + '..::') },
    { at: [0, 8], map: '__==' + '-'.repeat(32) + '==__' },
    { at: [0, 9], map: '::==' + open(32) + '==::' },
    { at: [2, 10], map: lines(4, open(36)) },
    { at: [7, 3], map: lines(3, '::::::') },
    { at: [28, 3], map: lines(3, '::::::') },
    { at: [5, 10], map: lines(3, ':::::..:::::..:::::..:::::..::') },
  ],
}

export const then = {
  '0,1': [east],
  '1,1': [west, east],
  // A nursery: no shelf in it, nothing cold.
  '2,1': [west, east, { at: [22, 5], map: lines(4, open(14)) }],
  // The gallery goes on, down two steps to the upper floor of the saloon next door.
  '3,0': [{ at: [38, 19], map: '::' }],
  '3,1': [
    west,
    { at: [0, 0], map: '::' + '+'.repeat(38) },
    { at: [0, 1], map: '::' + '+'.repeat(38) },
    { at: [22, 6], map: ']' + open(13) },
    { at: [22, 7], map: '=]' + open(12) },
    { at: [22, 8], map: '==------------==__' },
    { at: [36, 5], map: lines(3, '..::') },
  ],
  '4,0': saloon.over,
  '4,1': saloon.below,
  '5,1': [{ at: [0, 0], map: lines(2, '++') }, { at: [0, 8], map: '__' }, east],
  '6,1': [
    west,
    { at: [38, 0], map: lines(9, '::') },
    { at: [38, 9], map: lines(3, '..') },
    { at: [38, 8], map: '__' },
  ],
  // No mountain: a clean van with racks.
  '7,0': [{ at: [0, 15], map: lines(5, ':'.repeat(40)) }],
  '7,1': [
    { at: [0, 0], map: lines(2, '::' + '+'.repeat(36) + '::') },
    { at: [0, 2], map: lines(8, '::==' + open(32) + '==::') },
    { at: [0, 8], map: '__==' + open(32) + '==__' },
    { at: [0, 10], map: lines(4, open(40)) },
    { at: [7, 3], map: lines(4, '::::::') },
    { at: [18, 3], map: lines(4, '::::::') },
    { at: [6, 9], map: '------------------------' },
    { at: [6, 11], map: lines(2, ':::::..:::::..:::::..:::::') },
  ],
  '8,1': [west, east],
  // An engine that is one: nobody could sleep in this boiler.
  '9,1': [west, { at: [16, 8], map: lines(4, '+'.repeat(16)) }],
}
