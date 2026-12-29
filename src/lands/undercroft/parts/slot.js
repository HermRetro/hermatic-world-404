import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { tones } from '../../kit/paint/oldpage.js'
import { brass } from '../furniture/piece.js'

const lasts = 0.7
// While she stands near without the console it lights up by itself every so many seconds.
const every = 5

// Without the console it only clicks when she touches it, and for a moment there is a light in it.
const kind = {
  layer: -1,
  reach: 6,
  start: (it) => (it.felt = -9),
  prompt: (it, w) => (w.gear.has('handheld') ? null : 'Touch'),
  use(it, w) {
    it.felt = w.time
    w.noise('switch', it.x, it.y - 12)
    return 'operate'
  },
  paint(it, b, w, t) {
    const { d } = b
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const near = Math.hypot(w.hero.x - x, w.hero.y - y) < 90
    const lit = w.time - it.felt < lasts || (near && (w.gear.has('handheld') || w.time % every < lasts))
    // A short stand keeps the brass sleeve upright.
    d(ink,x-4,y-1,8,13)
    d(brass[1],x-3,y-1,6,11)
    d(brass[3],x-2,y,1,9)
    d(ink,x-7,y+9,14,3)
    d(brass[2],x-6,y+10,12,2)
    d(ink, x - 9, y - 23, 18, 23)
    d(brass[1], x - 8, y - 22, 16, 21)
    d(brass[3], x - 8, y - 22, 16)
    d(brass[2], x - 8, y - 22, 1, 21)
    for (const u of [-7, 6]) for (const v of [-20, -3]) d(brass[4], x + u, y + v)
    // The hollow of a small console: its window, a cross and two round buttons.
    d(ink, x - 5, y - 19, 10, 16)
    d('#1c1934', x - 4, y - 18, 8, 14)
    d(lit ? tones[2] : '#2b2549', x - 3, y - 17, 6, 5)
    if (lit) d(tones[3], x - 3, y - 17 + (w.reduced ? 2 : Math.floor(t * 5) % 5), 6)
    const low = lit ? tones[1] : '#352c52'
    d(low, x - 3, y - 8, 3)
    d(low, x - 2, y - 9, 1, 3)
    d(low, x + 1, y - 7)
    d(low, x + 2, y - 8)
    if (lit) emit(b.ctx, x, y - 14, 16, 0xa8f4cb, 0.35)
  },
}

/**
 * Here something is missing: a brass plate with a hollow in the shape of a small console. It hangs wherever the
 * old page has something to say, and wakes when she comes by with the right thing in her pocket.
 */
export const slot = (options = {}) => ({
  kind,
  w: 18,
  h: 23,
  free: true,
  era: 'now',
  dy: -12,
  ...options,
})
