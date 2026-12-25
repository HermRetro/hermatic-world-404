import { still } from '../../kit/paint/decor.js'

// Mott's bowler. Once the prize wheel is gone for good and nobody is looking he hangs it on the empty pin, and under it is
// the file he has been asking Min for.
const R = Math.round
const ink = '#17101c'

const hat = still(26, 14, ({ d, disk }) => {
  disk(ink, 13, 7, 9, 7)
  disk('#4a3040', 13, 7, 8, 6)
  disk('#6d4a50', 11, 5, 5, 3)
  d(ink, 0, 8, 26, 5)
  d('#6d4a50', 1, 9, 24, 2)
  d('#4a3040', 2, 11, 22, 1)
  d('#9f514b', 5, 7, 16, 2)
})
const file = still(8, 26, ({ d }) => {
  d(ink, 1, 0, 6, 11)
  d('#d98a52', 2, 1, 4, 9)
  d('#ffcc87', 2, 1, 1, 9)
  d(ink, 2, 10, 4, 16)
  d('#a9a2c0', 3, 10, 2, 15)
  for (let y = 12; y < 24; y += 2) d('#605878', 3, y, 2, 1)
})

const far = 330
const kind = {
  layer: 1,
  reach: 14,
  start(it) {
    it.there = false
    it.tipped = -9
  },
  step(it, w) {
    it.pin ??= it.land.things.find((one) => one.name === it.on)
    it.prize ??= it.land.things.find((one) => one.hangs === it.on)
    const back = Math.hypot(it.prize.x - it.x, it.prize.y - it.y) < 60
    if (it.pin.has || back) it.there = false
    else if (!it.there && w.on(it.land, 'hour'))
      it.there = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) > far
  },
  prompt: (it, w) => (it.there && w.time - it.tipped > 3 ? 'Look' : null),
  use(it, w) {
    it.tipped = w.time
    w.noise('cloth', it.x, it.y)
    w.noise('spoon', it.x, it.y, { pitch: 1.3 })
    // What Mott says to it is for whoever has him talk.
    w.set(it.land, 'file', true, true)
    return 'operate'
  },
  paint(it, b, w) {
    if (!it.there) return
    const age = w.time - it.tipped
    const up = age > 3 ? 0 : w.reduced ? 1 : Math.min(1, age * 5, (3 - age) * 5)
    const [x, y] = [R(it.x), R(it.y - it.up)]
    if (up) file(b.ctx, x, y + 24)
    hat(b.ctx, x + R(6 * up), y + 6 - R(11 * up))
  },
}

/** `on` is the pin it hangs on, `up` how high that is over the floor. */
export const bowler = (more) => ({ kind, w: 24, h: 50, ...more })
