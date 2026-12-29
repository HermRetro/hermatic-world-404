import { ink } from '../../../art/brush.js'

// A place where the two pigeons put things down: a ring of straw, white all round, on boards somewhere high up.
// Whatever lies on it was put there and stays.
const kind = {
  layer: -1,
  box: (it) => ({ left: it.x - 22, right: it.x + 22, top: it.y - 2, bottom: it.y, ledge: true }),
  paint(it, b, w) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    b.d(ink, x - 23, y - 3, 46, 4)
    for (let u = -22; u < 22; u += 3) b.d(u % 2 ? '#ffcc87' : '#c57351', x + u, y - 2 - (Math.abs(u * 7) % 3 ? 0 : 1), 3, 2)
    for (const [u, v, wide] of [[-27, 1, 4], [-18, 3, 3], [-6, 2, 5], [7, 4, 3], [15, 2, 4], [24, 1, 5], [-30, 3, 2]]) b.d('#e9e2cf', x + u, y + v, wide, 2)
    // Since they brought her up a cushion lies in it, of the same cloth.
    if (!w.kept(it)) return
    b.d(ink, x - 15, y - 8, 30, 7)
    for (let u = 0; u < 28; u += 4) for (let v = 0; v < 6; v += 3) b.d((u / 4 + v / 3) % 2 ? '#e0483f' : '#fff3bb', x - 14 + u, y - 7 + v, 4, 3)
  },
} // prettier-ignore

// The red-checked thread has come out of their cloth. It hangs straight down to the needles.
function thread(b, x, y, down, w) {
  for (let v = 0; v < down; v += 4) {
    const sway = w.reduced ? 0 : Math.sin(v * 0.012 + w.time * 0.9) * 3 * (v / down)
    if (w.plane.filled(x,y+v,y+v+4)) continue
    b.d((v / 4) % 2 ? '#e0483f' : '#fff3bb', x + Math.round(sway), y + v, 1, 4)
  }
  const sway = w.reduced ? 0 : Math.round(Math.sin(down * 0.012 + w.time * 0.9) * 3)
  const end = y + down
  for (const [u, v] of [[-4, -3], [1, -3], [-3, 0], [1, 0]]) b.d('#e0483f', x + sway + u, end + v, 4, 3)
  b.d('#fff3bb', x + sway - 1, end - 1, 3, 2)
} // prettier-ignore

export const perch = (more) => ({ kind, w: 56, h: 8, ...more })

// Hang this from the lower end so both ends stay in view when the
// perch itself is two rooms away.
const loose = {
  layer: -4,
  always: true,
  paint: (it,b,w) => thread(b,it.x,it.y-it.h,it.h,w),
}
export const tail = (rows,dx) => ({kind:loose,w:10,h:rows*16,dx,free:true})
