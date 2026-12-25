export const drops = ['#a5f3ee', '#5fb7c6', '#eafff6']
export const wrap = (x, n) => ((x % n) + n) % n
export const inside = (it, x, y) =>
  x > it.x - it.w / 2 && x < it.x + it.w / 2 && y > it.y - it.h && y <= it.y + 4
