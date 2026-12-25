import { load } from '../../kit/parts/loads/load.js'

// What stands about loose in the round room: it stays upright while everything turns, falls to whatever is the
// floor then, and rings. Nothing of it has ever broken.
const ink = '#17101c'
const small = (name, w, h, paint) =>
  load({
    name,
    w,
    h,
    weight: 0.2,
    lifts: false,
    paint,
    onLand(it, world, speed) {
      if (speed < 40 || world.time - (it.rang ?? -1) < 0.15) return
      it.rang = world.time
      world.noise('porcelain', it.x, it.y, { volume: Math.min(1, speed / 260), pitch: it.pitch ?? 1 })
    },
  })

const pot = small('teapot', 14, 11, ({ d, disk }) => {
  disk(ink, 7, 6, 6, 5)
  disk('#8fb0d8', 7, 6, 5, 4)
  disk('#cfd6e0', 6, 5, 3, 2)
  d(ink, 5, 0, 4, 2)
  d('#ffcc87', 6, 0, 2, 1)
  d(ink, 12, 3, 3, 2)
  d(ink, 14, 2, 2, 2)
  d('#8fb0d8', 12, 4, 2, 1)
  d(ink, -1, 3, 3, 1)
  d(ink, -2, 4, 1, 3)
  d(ink, -1, 7, 2, 1)
  d('#9f514b', 4, 6, 6, 1)
})
const cup = small('teacup', 8, 6, ({ d }) => {
  d(ink, 0, 0, 7, 5)
  d('#e4f1ea', 1, 0, 5, 4)
  d('#a9a2c0', 5, 1, 1, 3)
  d('#9f514b', 1, 2, 5, 1)
  d(ink, 7, 1, 2, 3)
  d(ink, 1, 5, 5, 1)
})

export const teapot = (options) => ({ ...pot, ...options })
export const teacup = (options) => ({ ...cup, ...options })
