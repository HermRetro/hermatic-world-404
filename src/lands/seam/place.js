// Where the land lies in the world. The paint has to know it too: a wall changes with the columns of the land.
export const [left, top] = [3760, 2884]
export const colOf = (x) => Math.floor((x - left) / 16)
export const rowOf = (y) => Math.floor((y - top) / 16)
