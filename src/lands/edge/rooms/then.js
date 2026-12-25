// The old page: the road went straight on, level, over everything that has left since, as far as a barrier.
const road = (wide) => '='.repeat(wide)
const paved = (col, wide) => ({ at: [col, 14], map: road(wide) })

// The stairs of the inn that the Horn was, from the road up to its guest room.
const stairs = {
  at: [21, 2],
  map: `
------
......
......
...---
......
......
---...
......
......
...---
......
......
`,
}
const barrier = { at: [0, 9], map: ['%', '%', '%', '%', '%'] }

/** What was different, by the place of the room. */
export const then = {
  '0,1': [paved(21, 4)],
  '1,1': [paved(1, 2), paved(7, 5), stairs],
  '2,1': [paved(17, 23)],
  '3,1': [paved(0, 40)],
  '4,1': [paved(0, 40)],
  '5,1': [paved(0, 2), barrier],
}
