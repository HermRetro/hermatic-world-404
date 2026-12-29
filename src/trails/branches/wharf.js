import { ink, cream, rose, peach } from '../../art/brush.js'
import { beam, pool, upright } from './builders.js'

const S = Math.sin,
  C = Math.cos,
  R = Math.round
const tar = '#332034',
  stave = '#764052',
  rope = '#b56354'

export function wharf(b) {
  const { d, disk, line, floor, left, site, live } = b
  const water = pool(b)
  // A cracked keel and the stump of a mast lie in the shallows.
  const wreck = left + 263
  for (let j = -48; j <= 48; j++) {
    const h = R(8 + (j / 15) ** 2 + j * 0.12)
    d(tar, wreck + j, water - h, 1, h + 2)
    d(stave, wreck + j, water - h + 2, 1, 3)
    if (j % 9 < 2) d(rope, wreck + j, water - h, 1, 2)
  }
  line(ink, wreck + 12, water - 6, wreck + 30, water - 39, 4)
  line(stave, wreck + 12, water - 6, wreck + 30, water - 39, 2)

  const x = site.x,
    y = floor(x)
  upright(b, x, y - 86, 6, rose, stave)
  beam(b, x - 11, y - 85, 75)
  line(ink, x, y - 47, x + 42, y - 82, 5)
  line(rope, x, y - 47, x + 42, y - 82, 2)
  disk(ink, x, y - 34, 17)
  disk(rose, x, y - 34, 15)
  disk(tar, x, y - 34, 12)
  const u = x + 52
  // From the fast way out the trail of drops carries on under the net.
  // Draw after the deck. The wet edges stay there in still water as well.
  for (const board of [1220,1155,u]) {
    const level = floor(board)
    live(board,level,22,({d},t)=>{
      for(let i=-9;i<=9;i++){
        const v=floor(board+i)
        d('#467d90',board+i,v+1,1,3)
        if(i<4) d('#9ae2d2',board+i,v+1)
      }
      const drip = (t*14+board)%13
      d('#83d6cf',board-5,level+6+drip,2,3)
    })
  }
  live(x + 40, y - 4, 125, ({ d, line, disk }, t, elapsed) => {
    const lift = Math.min(1, elapsed / 0.85)
    const v = water - 10 - R(lift * (water - y + 48))
    for (let i = 0; i < 6; i++) {
      const a = lift * 2.6 + (Math.PI * i) / 3
      line(peach, x, y - 34, x + 17 * S(a), y - 34 + 17 * C(a), 2)
    }
    disk(cream, x, y - 34, 4)
    d(peach, u, y - 82, 1, v - y + 83)
    for (let j = -12; j <= 12; j += 6) {
      line(rope, u, v, u + j, v + 12)
      line(rose, u + j, v + 12, u + j * lift, v + 22)
    }
    d(peach, u - 12, v + 12, 25)
    // The bottom of the net opens as it lifts. Fish disperse under the pier.
    for (let i = 0; i < 5; i++) {
      const phase = t + i * 0.42
      const escape = Math.min(1, Math.max(0, elapsed - 0.08 * i))
      const a = u + R((3 + escape * 65) * S(phase))
      const h = water + 4 + R(escape * (21 + 7 * S(i * 7 + t * 3)))
      const s = C(phase) > 0 ? 1 : -1
      disk('#54bebe', a, h, 6, 3)
      d('#f09368', a - 8 * s - 1, h - 2, 3, 5)
      d(cream, a + 3 * s, h - 1, 2, 2)
    }
  })
}
