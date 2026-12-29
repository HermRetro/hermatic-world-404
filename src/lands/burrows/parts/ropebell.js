import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { mood } from '../../kit/parts/creatures/being.js'
import { still } from '../../kit/paint/decor.js'

const R = Math.round
// So long the bats stay away, and so often the one that cannot sleep tries it by itself.
const away = 40
const tries = 5

const brass = still(26, 26, (b) => {
  for (let v = 0; v < 21; v++) {
    const half = v < 4 ? 3 + v : v > 16 ? 9 + (v - 16) : 7 + R(v / 8)
    b.d(ink, 13 - half - 1, 3 + v, 2 * half + 2, 1)
    b.d('#a8554c', 13 - half, 3 + v, 2 * half, 1)
    b.d('#d08a5c', 13 - half, 3 + v, R(half * 1.3), 1)
    b.d('#ffcf6d', 13 - half + 1, 3 + v, Math.max(2, R(half * 0.5)), 1)
  }
  b.d('#fff3bb', 8, 8, 1, 9)
  b.d(ink, 2, 23, 22, 2)
  b.d(ink, 10, 0, 6, 4)
  b.d('#ffcf6d', 11, 1, 4, 2)
})

const flock = (it) => it.land.things.find((one) => one.name === it.wakes)

function strike(it, w) {
  it.struck = w.time
  w.call('bell', it.x, it.y - 12, it, 420, { sound: 'handbell' })
}

/** Where the one that cannot sleep is: round and round, and every few seconds against the bell. */
function restless(it, w) {
  const u = (w.time % tries) / tries
  if (w.reduced || u > 0.86) return { x: it.x + 11, y: it.y - 12, hits: u > 0.86 }
  const a = u * 7.3
  return { x: it.x + 14 + 22 * (1 - Math.cos(a)), y: it.y - 22 - 16 * Math.sin(a), hits: false }
}

const kind = {
  reach: 14,
  touchedBy:{bobbin:true,fork:true,key:true},
  start(it) {
    it.struck = -99
    it.hit = false
  },
  prompt: () => 'Ring',
  wants: () => 'Ring',
  use(it, w) {
    strike(it, w)
    return 'operate'
  },
  step(it, w) {
    const bats = flock(it)
    const asleep = bats?.mood === 'sleep' && !bats.side
    if (bats?.side && bats.mood === 'sleep' && bats.clock - bats.moodAt > away) mood(bats, 'stir')
    const { hits } = restless(it, w)
    if (asleep && hits && !it.hit) {
      it.tapped = w.time
      w.noise('glass-tap', it.x, it.y - 10, { soft: true })
    }
    it.hit = hits
    if (w.ticks % 3 || w.time - it.struck < 0.6) return
    // Whatever is thrown at it will do.
    const thrown = w.awake.some(
      (one) => one.what && one !== w.carried && Math.abs(one.vx ?? 0) + Math.abs(one.vy ?? 0) > 60 && Math.abs(one.x - it.x) < 16 && Math.abs(one.y - one.h / 2 - it.y + 12) < 18, // prettier-ignore
    )
    if (thrown) strike(it, w)
  },
  paint(it, b, w) {
    const age = w.time - it.struck
    const sway = w.reduced || age > 2.4 ? 0 : Math.sin(age * 9) * 5 * (1 - age / 2.4)
    const small = w.time - (it.tapped ?? -9) < 0.3 && !w.reduced ? 1 : 0
    const x = R(it.x + sway) - small
    const top = R(it.y) - it.cord
    b.line(ink, it.x - 1, top, x - 1, it.y - 24, 3)
    b.line('#d08a5c', it.x, top, x, it.y - 24, 1)
    b.d(ink, it.x - 4, top - 1, 9, 4)
    b.d('#ffcf6d', it.x - 3, top, 7, 2)
    b.disk(ink, x + R(sway * 0.6), it.y + 1, 3, 3)
    b.disk('#d08a5c', x + R(sway * 0.6), it.y + 1, 2, 2)
    brass(b.ctx, x, it.y)
    // A patch of evening on the brass, from something that lies beside it.
    const near = it.land.things.find((one) => one.art === it.shows)
    if (near && Math.hypot(near.x - it.x, near.y - it.y) < 80) {
      b.d('#f39a66', x + 3, it.y - 15, 4, 9)
      b.d('#ffdc94', x + 4, it.y - 14, 2, 6)
      emit(b.ctx, x + 5, it.y - 10, 26, '#f39a66', 0.5)
    }
  },
  near(it, b, w) {
    const bats = flock(it)
    if (bats?.mood !== 'sleep' || bats.side) return
    const { x, y, hits } = restless(it, w)
    const [u, v] = [R(x), R(y)]
    const beat = w.reduced || hits ? 0 : Math.floor(w.time * 8) % 2
    b.d(ink, u - 2, v - 3, 5, 7)
    b.d('#8a6a9e', u - 1, v - 2, 3, 5)
    for (const side of [-1, 1]) {
      const from = side < 0 ? u - 8 : u + 3
      b.d(ink, from, v - 2 - 2 * beat, 6, 4)
      b.d('#6b5a8a', from + 1, v - 1 - 2 * beat, 4, 2)
    }
    b.d('#fff3bb', u - 1, v - 1, 1, 1)
    b.d('#fff3bb', u + 1, v - 1, 1, 1)
  },
}

/**
 * A bell on a cord of `cord` pixels, rung with E or with anything thrown at it. `wakes` names the bats that sleep
 * round it: they are back after forty seconds. One of them cannot sleep and keeps bumping into it. `shows` is the
 * square whose light lies on the brass.
 */
export const ropeBell = ({ wakes, shows, cord, ...more }) => ({
  kind,
  wakes,
  shows,
  cord,
  w: 24,
  h: 26,
  free: true,
  ...more,
})
