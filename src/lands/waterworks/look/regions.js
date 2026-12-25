// What the solid ground between the rooms is made of. Everywhere there are pipes in it, but not only pipes.
const kinds = [
  // An older one of its kind, and older than the house: `parts/bones.js` lies there.
  ['bones', 0, 72, 47, 79],
  // The bottom of a lake.
  ['shells', 154, 74, 199, 79],
  // Another bath house, on whose rubble this one was built.
  ['rubble', 120, 14, 186, 24],
  ['rubble', 168, 37, 184, 46],
  // The burrows' last roots.
  ['roots', 0, 0, 18, 30],
]
/** `bones`, `shells`, `rubble`, `roots` or `pipes`. */
export const groundAt = (col, row) =>
  kinds.find(([, c0, r0, c1, r1]) => col >= c0 && col <= c1 && row >= r0 && row <= r1)?.[0] ?? 'pipes'
